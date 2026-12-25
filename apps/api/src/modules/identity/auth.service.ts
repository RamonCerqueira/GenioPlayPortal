import crypto from 'node:crypto';
import { BadRequestException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly audit: AuditService
  ) {}

  private hashPassword(password: string): string {
    const salt = crypto.randomBytes(16).toString('hex');
    const derived = crypto.scryptSync(password, salt, 64).toString('hex');
    return `scrypt:${salt}:${derived}`;
  }

  private verifyPassword(password: string, stored: string): boolean {
    const parts = stored.split(':');
    if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
    const salt = parts[1];
    const hashHex = parts[2];
    if (!salt || !hashHex) return false;
    const derived = crypto.scryptSync(password, salt, 64);
    const keyBuf = Buffer.from(hashHex, 'hex');
    if (derived.length !== keyBuf.length) return false;
    return crypto.timingSafeEqual(derived, keyBuf);
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private async issueTokens(user: {
    id: string;
    email: string;
    name: string;
    role: string;
  }, meta: { ip?: string; userAgent?: string; family?: string }) {
    const accessSecret = process.env.JWT_ACCESS_SECRET || 'dev-only-access-secret-change-in-production';
    const accessTtl = process.env.JWT_ACCESS_TTL || '15m';
    const refreshDays = Number(process.env.JWT_REFRESH_TTL_DAYS || 7);

    const accessToken = await this.jwt.signAsync(
      { sub: user.id, email: user.email, role: user.role, name: user.name },
      { secret: accessSecret, expiresIn: accessTtl }
    );

    const rawRefresh = crypto.randomBytes(48).toString('base64url');
    const tokenFamily = meta.family || crypto.randomUUID();
    const expiresAt = new Date(Date.now() + refreshDays * 24 * 60 * 60 * 1000);

    await this.prisma.refreshSession.create({
      data: {
        userId: user.id,
        tokenFamily,
        tokenHash: this.hashToken(rawRefresh),
        ipAddress: meta.ip ?? null,
        userAgent: meta.userAgent ?? null,
        expiresAt
      }
    });

    return { accessToken, refreshToken: rawRefresh, refreshExpiresAt: expiresAt };
  }

  async login(email: string, password: string, meta: { ip?: string; userAgent?: string }) {
    const normalized = email.trim().toLowerCase();
    const user = await this.prisma.adminUser.findUnique({ where: { email: normalized } });

    if (!user || !user.isActive || !this.verifyPassword(password, user.passwordHash)) {
      await this.audit.record({
        actorEmail: normalized,
        action: 'AUTH_LOGIN_FAILED',
        entityType: 'AdminUser',
        ipAddress: meta.ip
      });
      throw new UnauthorizedException('Credenciais inválidas.');
    }

    await this.prisma.adminUser.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() }
    });

    const tokens = await this.issueTokens(user, meta);

    await this.audit.record({
      actorId: user.id,
      actorEmail: user.email,
      action: 'AUTH_LOGIN_SUCCESS',
      entityType: 'AdminUser',
      entityId: user.id,
      ipAddress: meta.ip
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        totpEnabled: user.totpEnabled,
        mustChangePassword: user.mustChangePassword,
        lastLoginAt: new Date().toISOString()
      },
      ...tokens
    };
  }

  async refresh(rawRefresh: string | undefined, meta: { ip?: string; userAgent?: string }) {
    if (!rawRefresh) throw new UnauthorizedException('Refresh token ausente.');
    const tokenHash = this.hashToken(rawRefresh);
    const session = await this.prisma.refreshSession.findUnique({
      where: { tokenHash },
      include: { user: true }
    });

    if (!session || !session.user.isActive) {
      throw new UnauthorizedException('Sessão inválida.');
    }

    // Reuse detection: if token was already revoked, revoke entire family
    if (session.revokedAt) {
      await this.prisma.refreshSession.updateMany({
        where: { tokenFamily: session.tokenFamily, revokedAt: null },
        data: { revokedAt: new Date() }
      });
      await this.audit.record({
        actorId: session.userId,
        actorEmail: session.user.email,
        action: 'AUTH_REFRESH_REUSE_DETECTED',
        entityType: 'RefreshSession',
        entityId: session.id,
        ipAddress: meta.ip
      });
      throw new UnauthorizedException('Reuso de token detectado. Faça login novamente.');
    }

    if (session.expiresAt.getTime() < Date.now()) {
      throw new UnauthorizedException('Sessão expirada.');
    }

    await this.prisma.refreshSession.update({
      where: { id: session.id },
      data: { revokedAt: new Date() }
    });

    const tokens = await this.issueTokens(session.user, {
      ...meta,
      family: session.tokenFamily
    });

    return {
      user: {
        id: session.user.id,
        email: session.user.email,
        name: session.user.name,
        role: session.user.role,
        totpEnabled: session.user.totpEnabled,
        mustChangePassword: session.user.mustChangePassword,
        lastLoginAt: session.user.lastLoginAt?.toISOString() ?? null
      },
      ...tokens
    };
  }

  async logout(rawRefresh: string | undefined, userId?: string, ip?: string) {
    if (rawRefresh) {
      const tokenHash = this.hashToken(rawRefresh);
      await this.prisma.refreshSession.updateMany({
        where: { tokenHash, revokedAt: null },
        data: { revokedAt: new Date() }
      });
    }
    if (userId) {
      await this.audit.record({
        actorId: userId,
        action: 'AUTH_LOGOUT',
        entityType: 'AdminUser',
        entityId: userId,
        ipAddress: ip
      });
    }
  }

  async getProfile(userId: string) {
    const user = await this.prisma.adminUser.findUnique({ where: { id: userId } });
    if (!user || !user.isActive) throw new UnauthorizedException();
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      totpEnabled: user.totpEnabled,
      mustChangePassword: user.mustChangePassword,
      lastLoginAt: user.lastLoginAt?.toISOString() ?? null
    };
  }

  async changePassword(userId: string, currentPassword: string, newPassword: string, ip?: string) {
    const user = await this.prisma.adminUser.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    if (!this.verifyPassword(currentPassword, user.passwordHash)) {
      throw new BadRequestException('Senha atual incorreta.');
    }
    if (newPassword.length < 10) {
      throw new BadRequestException('A nova senha deve ter pelo menos 10 caracteres.');
    }

    await this.prisma.$transaction([
      this.prisma.adminUser.update({
        where: { id: userId },
        data: { passwordHash: this.hashPassword(newPassword), mustChangePassword: false }
      }),
      this.prisma.refreshSession.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() }
      })
    ]);

    await this.audit.record({
      actorId: userId,
      actorEmail: user.email,
      action: 'AUTH_PASSWORD_CHANGED',
      entityType: 'AdminUser',
      entityId: userId,
      ipAddress: ip
    });

    return { ok: true };
  }

  async completeFirstAccess(userId: string, newPassword: string, meta: { ip?: string; userAgent?: string }) {
    const user = await this.prisma.adminUser.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException();
    if (newPassword.length < 10) {
      throw new BadRequestException('A nova senha deve ter pelo menos 10 caracteres.');
    }
    if (this.verifyPassword(newPassword, user.passwordHash)) {
      throw new BadRequestException('Escolha uma senha diferente da senha temporária.');
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      await tx.refreshSession.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() }
      });
      return tx.adminUser.update({
        where: { id: userId },
        data: { passwordHash: this.hashPassword(newPassword), mustChangePassword: false }
      });
    });

    await this.audit.record({
      actorId: userId,
      actorEmail: updated.email,
      action: 'AUTH_FIRST_ACCESS_PASSWORD_SET',
      entityType: 'AdminUser',
      entityId: userId,
      ipAddress: meta.ip
    });

    const tokens = await this.issueTokens(updated, meta);
    return {
      user: {
        id: updated.id,
        email: updated.email,
        name: updated.name,
        role: updated.role,
        totpEnabled: updated.totpEnabled,
        mustChangePassword: updated.mustChangePassword,
        lastLoginAt: updated.lastLoginAt?.toISOString() ?? null
      },
      ...tokens
    };
  }
}
