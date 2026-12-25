import { Injectable, NotFoundException } from '@nestjs/common';
import type { CredentialSource } from '@prisma/client';
import { evaluateCredentialRisk } from '@genioplay/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { VaultCryptoService } from './vault-crypto.service';

export interface SaveCredentialInput {
  productId: string;
  roleLabel: string;
  loginIdentifier?: string | null;
  password?: string | null;
  source?: CredentialSource;
  note?: string | null;
}

@Injectable()
export class VaultService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly crypto: VaultCryptoService,
    private readonly audit: AuditService
  ) {}

  async reveal(credentialId: string, actor: { id: string; email: string }, ip?: string) {
    const cred = await this.prisma.projectCredential.findUnique({
      where: { id: credentialId },
      include: { product: { select: { slug: true, name: true } } }
    });
    if (!cred) throw new NotFoundException('Credencial não encontrada.');

    let secret = '';
    if (
      cred.secretCiphertext &&
      cred.secretIv &&
      cred.secretTag &&
      cred.encryptedDek &&
      cred.dekIv &&
      cred.dekTag
    ) {
      secret = this.crypto.decrypt({
        secretCiphertext: cred.secretCiphertext,
        secretIv: cred.secretIv,
        secretTag: cred.secretTag,
        encryptedDek: cred.encryptedDek,
        dekIv: cred.dekIv,
        dekTag: cred.dekTag,
        keyVersion: cred.keyVersion
      });
    }

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'VAULT_SECRET_REVEALED',
      entityType: 'ProjectCredential',
      entityId: cred.id,
      ipAddress: ip,
      metadata: {
        productSlug: cred.product.slug,
        roleLabel: cred.roleLabel
      }
    });

    return {
      id: cred.id,
      loginIdentifier: cred.loginIdentifier,
      secret
    };
  }

  async create(input: SaveCredentialInput, actor: { id: string; email: string }, ip?: string) {
    const product = await this.prisma.product.findUnique({ where: { id: input.productId } });
    if (!product) throw new NotFoundException('Projeto não encontrado.');

    const source = input.source ?? 'MANUAL';
    const hasPw = Boolean(input.password && input.password.trim());
    const enc = hasPw ? this.crypto.encrypt(input.password!) : null;

    const created = await this.prisma.projectCredential.create({
      data: {
        productId: input.productId,
        roleLabel: input.roleLabel.trim(),
        loginIdentifier: input.loginIdentifier?.trim() || null,
        secretCiphertext: enc?.secretCiphertext ?? null,
        secretIv: enc?.secretIv ?? null,
        secretTag: enc?.secretTag ?? null,
        encryptedDek: enc?.encryptedDek ?? null,
        dekIv: enc?.dekIv ?? null,
        dekTag: enc?.dekTag ?? null,
        keyVersion: enc?.keyVersion ?? 1,
        source,
        riskLevel: evaluateCredentialRisk(input.password, source),
        note: input.note?.trim() || null,
        lastRotatedAt: hasPw ? new Date() : null
      }
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'VAULT_CREDENTIAL_CREATED',
      entityType: 'ProjectCredential',
      entityId: created.id,
      ipAddress: ip,
      metadata: { productSlug: product.slug, roleLabel: created.roleLabel }
    });

    return {
      id: created.id,
      roleLabel: created.roleLabel,
      loginIdentifier: created.loginIdentifier,
      hasPassword: Boolean(created.secretCiphertext),
      source: created.source,
      riskLevel: created.riskLevel,
      note: created.note,
      keyVersion: created.keyVersion,
      lastRotatedAt: created.lastRotatedAt?.toISOString() ?? null,
      updatedAt: created.updatedAt.toISOString()
    };
  }

  async update(
    credentialId: string,
    input: Partial<Omit<SaveCredentialInput, 'productId'>>,
    actor: { id: string; email: string },
    ip?: string
  ) {
    const existing = await this.prisma.projectCredential.findUnique({ where: { id: credentialId } });
    if (!existing) throw new NotFoundException('Credencial não encontrada.');

    const source = input.source ?? existing.source;
    const updatingPassword = typeof input.password === 'string' && input.password.trim().length > 0;
    const enc = updatingPassword ? this.crypto.encrypt(input.password!.trim()) : null;

    const updated = await this.prisma.projectCredential.update({
      where: { id: credentialId },
      data: {
        roleLabel: input.roleLabel?.trim() ?? existing.roleLabel,
        loginIdentifier: input.loginIdentifier !== undefined ? (input.loginIdentifier?.trim() || null) : existing.loginIdentifier,
        source,
        note: input.note !== undefined ? (input.note?.trim() || null) : existing.note,
        ...(enc
          ? {
              secretCiphertext: enc.secretCiphertext,
              secretIv: enc.secretIv,
              secretTag: enc.secretTag,
              encryptedDek: enc.encryptedDek,
              dekIv: enc.dekIv,
              dekTag: enc.dekTag,
              keyVersion: enc.keyVersion,
              riskLevel: evaluateCredentialRisk(input.password, source),
              lastRotatedAt: new Date()
            }
          : {})
      }
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'VAULT_CREDENTIAL_UPDATED',
      entityType: 'ProjectCredential',
      entityId: updated.id,
      ipAddress: ip,
      metadata: { rotatedPassword: updatingPassword }
    });

    return {
      id: updated.id,
      roleLabel: updated.roleLabel,
      loginIdentifier: updated.loginIdentifier,
      hasPassword: Boolean(updated.secretCiphertext),
      source: updated.source,
      riskLevel: updated.riskLevel,
      note: updated.note,
      keyVersion: updated.keyVersion,
      lastRotatedAt: updated.lastRotatedAt?.toISOString() ?? null,
      updatedAt: updated.updatedAt.toISOString()
    };
  }

  async remove(credentialId: string, actor: { id: string; email: string }, ip?: string) {
    const existing = await this.prisma.projectCredential.findUnique({ where: { id: credentialId } });
    if (!existing) throw new NotFoundException('Credencial não encontrada.');

    await this.prisma.projectCredential.delete({ where: { id: credentialId } });
    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'VAULT_CREDENTIAL_DELETED',
      entityType: 'ProjectCredential',
      entityId: credentialId,
      ipAddress: ip
    });

    return { ok: true };
  }

  async getHygieneReport() {
    const rows = await this.prisma.projectCredential.findMany({
      where: { riskLevel: { in: ['CRITICAL', 'MEDIUM'] } },
      include: { product: { select: { slug: true, name: true } } },
      orderBy: [{ riskLevel: 'asc' }, { updatedAt: 'asc' }]
    });

    return rows.map((r) => ({
      id: r.id,
      productSlug: r.product.slug,
      productName: r.product.name,
      roleLabel: r.roleLabel,
      loginIdentifier: r.loginIdentifier,
      source: r.source,
      riskLevel: r.riskLevel,
      note: r.note,
      lastRotatedAt: r.lastRotatedAt?.toISOString() ?? null
    }));
  }
}
