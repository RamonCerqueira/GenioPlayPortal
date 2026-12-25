import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  SetMetadata,
  UnauthorizedException,
  createParamDecorator
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { AdminRole } from '@genioplay/shared-types';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: AdminRole[]) => SetMetadata(ROLES_KEY, roles);

export interface AuthenticatedRequestUser {
  id: string;
  email: string;
  role: AdminRole;
  name: string;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthenticatedRequestUser => {
    const req = ctx.switchToHttp().getRequest<Request & { user?: AuthenticatedRequestUser }>();
    if (!req.user) throw new UnauthorizedException();
    return req.user;
  }
);

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwt: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request & { user?: AuthenticatedRequestUser }>();
    const cookieToken = req.cookies?.gp_access as string | undefined;
    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
    const token = cookieToken || bearerToken;

    if (!token) {
      throw new UnauthorizedException('Acesso restrito. Faça login para continuar.');
    }
    try {
      const payload = await this.jwt.verifyAsync<{
        sub: string;
        email: string;
        role: AdminRole;
        name: string;
      }>(token, {
        secret: process.env.JWT_ACCESS_SECRET || 'dev-only-access-secret-change-in-production'
      });
      req.user = {
        id: payload.sub,
        email: payload.email,
        role: payload.role,
        name: payload.name
      };
      return true;
    } catch {
      throw new UnauthorizedException('Sessão inválida ou expirada.');
    }
  }
}

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<AdminRole[] | undefined>(ROLES_KEY, [
      context.getHandler(),
      context.getClass()
    ]);
    if (!required || required.length === 0) return true;
    const req = context.switchToHttp().getRequest<Request & { user?: AuthenticatedRequestUser }>();
    if (!req.user) throw new UnauthorizedException();
    if (!required.includes(req.user.role)) {
      throw new ForbiddenException('Permissão insuficiente para esta ação.');
    }
    return true;
  }
}
