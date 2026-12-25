import crypto from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export interface RecordAuditInput {
  actorId?: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  ipAddress?: string | null;
  metadata?: Record<string, unknown> | null;
}

@Injectable()
export class AuditService {
  constructor(private readonly prisma: PrismaService) {}

  async record(input: RecordAuditInput) {
    const last = await this.prisma.auditLog.findFirst({
      orderBy: { createdAt: 'desc' },
      select: { entryHash: true }
    });
    const prevHash = last?.entryHash ?? 'GENESIS';
    const createdAt = new Date();
    const canonical = JSON.stringify({
      prevHash,
      actorId: input.actorId ?? null,
      actorEmail: input.actorEmail ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId ?? null,
      ipAddress: input.ipAddress ?? null,
      metadata: input.metadata ?? null,
      createdAt: createdAt.toISOString()
    });
    const entryHash = crypto.createHash('sha256').update(canonical).digest('hex');

    return this.prisma.auditLog.create({
      data: {
        actorId: input.actorId ?? null,
        actorEmail: input.actorEmail ?? null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId ?? null,
        ipAddress: input.ipAddress ?? null,
        metadata: input.metadata ? (input.metadata as Prisma.InputJsonValue) : Prisma.JsonNull,
        prevHash,
        entryHash,
        createdAt
      }
    });
  }

  async listRecent(limit = 50) {
    const safeLimit = Math.min(Math.max(limit, 1), 200);
    const logs = await this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: safeLimit
    });
    return logs.map((l) => ({
      id: l.id,
      action: l.action,
      entityType: l.entityType,
      entityId: l.entityId,
      actorEmail: l.actorEmail,
      ipAddress: l.ipAddress,
      metadata: (l.metadata as Record<string, unknown> | null) ?? null,
      entryHash: l.entryHash,
      prevHash: l.prevHash,
      createdAt: l.createdAt.toISOString()
    }));
  }
}
