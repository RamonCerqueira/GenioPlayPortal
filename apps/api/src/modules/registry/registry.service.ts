import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import type { ProductCategory, ServiceStatus } from '@prisma/client';
import { computeProductRisk, type ProductDto } from '@genioplay/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

export interface CreateProductInput {
  slug?: string;
  name: string;
  category?: ProductCategory;
  description?: string;
  notes?: string;
  baseUrl?: string;
  adminUrl?: string;
  stack?: string;
  runtime?: string;
  port?: string;
  vpsPath?: string;
  databaseName?: string;
  isPublic?: boolean;
  isFeatured?: boolean;
  publicTagline?: string;
  publicSummary?: string;
  publicTags?: string[];
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

@Injectable()
export class RegistryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  private mapProduct(row: any): ProductDto {
    const prodEnv = row.environments.find((e: any) => e.isPrimary) ?? row.environments[0] ?? null;
    const primarySvc = prodEnv?.services?.[0] ?? null;
    const credentials = row.credentials.map((c: any) => ({
      id: c.id,
      roleLabel: c.roleLabel,
      loginIdentifier: c.loginIdentifier,
      hasPassword: Boolean(c.secretCiphertext),
      source: c.source,
      riskLevel: c.riskLevel,
      note: c.note,
      keyVersion: c.keyVersion,
      lastRotatedAt: c.lastRotatedAt?.toISOString() ?? null,
      updatedAt: c.updatedAt.toISOString()
    }));

    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      category: row.category,
      description: row.description,
      notes: row.notes,
      status: row.status,
      lastHttpCode: row.lastHttpCode,
      lastLatencyMs: row.lastLatencyMs,
      lastCheckedAt: row.lastCheckedAt?.toISOString() ?? null,
      isPublic: Boolean(row.isPublic),
      isFeatured: Boolean(row.isFeatured),
      autoDiscovered: Boolean(row.autoDiscovered),
      publicTagline: row.publicTagline ?? null,
      publicSummary: row.publicSummary ?? null,
      publicTags: Array.isArray(row.publicTags) ? row.publicTags : [],
      sslExpiresAt: row.sslExpiresAt?.toISOString() ?? null,
      restartCount: row.restartCount ?? null,
      memoryMb: row.memoryMb ?? null,
      primaryUrl: prodEnv?.baseUrl ?? null,
      primaryAdminUrl: prodEnv?.adminUrl ?? null,
      primaryPort: primarySvc?.port ?? null,
      primaryRuntime: primarySvc?.runtime ?? null,
      primaryStack: primarySvc?.stack ?? null,
      primaryDatabase: primarySvc?.databaseName ?? null,
      primaryVpsPath: primarySvc?.vpsPath ?? null,
      riskScore: computeProductRisk(credentials),
      environments: row.environments.map((e: any) => ({
        id: e.id,
        type: e.type,
        baseUrl: e.baseUrl,
        adminUrl: e.adminUrl,
        isPrimary: e.isPrimary,
        services: e.services.map((s: any) => ({
          id: s.id,
          name: s.name,
          runtime: s.runtime,
          port: s.port,
          stack: s.stack,
          vpsPath: s.vpsPath,
          databaseName: s.databaseName,
          status: s.status,
          lastHttpCode: s.lastHttpCode,
          lastLatencyMs: s.lastLatencyMs,
          lastCheckedAt: s.lastCheckedAt?.toISOString() ?? null
        }))
      })),
      credentials,
      updatedAt: row.updatedAt.toISOString()
    };
  }

  async getOverview() {
    const rows = await this.prisma.product.findMany({
      include: {
        environments: { include: { services: true } },
        credentials: { orderBy: { createdAt: 'asc' } }
      },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
    });

    const products = rows.map((r) => this.mapProduct(r));
    return {
      vpsHost: '153.75.244.238',
      vpsHostname: 'vps3369571.trouble-free.net',
      stats: {
        totalProducts: products.length,
        onlineCount: products.filter((p) => p.status === 'ONLINE').length,
        offlineCount: products.filter((p) => p.status === 'OFFLINE' || p.status === 'WARNING').length,
        internalCount: products.filter((p) => p.status === 'INTERNAL').length,
        withCredentialsCount: products.filter((p) => p.credentials.length > 0).length,
        criticalRiskCount: products.filter((p) => p.riskScore === 'CRITICAL').length
      },
      products
    };
  }

  async getBySlug(slug: string) {
    const row = await this.prisma.product.findUnique({
      where: { slug },
      include: {
        environments: {
          include: {
            services: true,
            healthChecks: { orderBy: { checkedAt: 'desc' }, take: 20 }
          }
        },
        credentials: { orderBy: { createdAt: 'asc' } }
      }
    });
    if (!row) throw new NotFoundException('Projeto não encontrado.');
    const primaryEnv = row.environments.find((e) => e.isPrimary) ?? row.environments[0];
    return {
      product: this.mapProduct(row),
      recentChecks: (primaryEnv?.healthChecks ?? []).map((h) => ({
        id: h.id,
        url: h.url,
        status: h.status,
        httpCode: h.httpCode,
        latencyMs: h.latencyMs,
        errorMessage: h.errorMessage,
        checkedAt: h.checkedAt.toISOString()
      }))
    };
  }

  async create(input: CreateProductInput, actor: { id: string; email: string }, ip?: string) {
    const slug = slugify(input.slug || input.name);
    const exists = await this.prisma.product.findUnique({ where: { slug } });
    if (exists) throw new ConflictException(`Já existe um projeto com o slug "${slug}".`);

    const status: ServiceStatus = input.baseUrl ? 'UNKNOWN' : 'INTERNAL';
    const created = await this.prisma.product.create({
      data: {
        slug,
        name: input.name.trim(),
        category: input.category ?? 'SAAS_APPS',
        description: input.description?.trim() || null,
        notes: input.notes?.trim() || null,
        status,
        environments: {
          create: {
            type: 'PRODUCTION',
            baseUrl: input.baseUrl?.trim() || null,
            adminUrl: input.adminUrl?.trim() || null,
            isPrimary: true,
            services: {
              create: {
                name: `${slug}-primary`,
                stack: input.stack?.trim() || null,
                runtime: input.runtime?.trim() || null,
                port: input.port?.trim() || null,
                vpsPath: input.vpsPath?.trim() || null,
                databaseName: input.databaseName?.trim() || null,
                status
              }
            }
          }
        }
      },
      include: {
        environments: { include: { services: true } },
        credentials: true
      }
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'REGISTRY_PRODUCT_CREATED',
      entityType: 'Product',
      entityId: created.id,
      ipAddress: ip,
      metadata: { slug: created.slug, name: created.name }
    });

    return this.mapProduct(created);
  }

  async update(
    id: string,
    input: Partial<CreateProductInput>,
    actor: { id: string; email: string },
    ip?: string
  ) {
    const existing = await this.prisma.product.findUnique({
      where: { id },
      include: { environments: { include: { services: true } } }
    });
    if (!existing) throw new NotFoundException('Projeto não encontrado.');

    await this.prisma.product.update({
      where: { id },
      data: {
        name: input.name?.trim() ?? existing.name,
        category: input.category ?? existing.category,
        description: input.description !== undefined ? (input.description.trim() || null) : existing.description,
        notes: input.notes !== undefined ? (input.notes.trim() || null) : existing.notes,
        ...(input.isPublic !== undefined ? { isPublic: input.isPublic } : {}),
        ...(input.isFeatured !== undefined ? { isFeatured: input.isFeatured } : {}),
        ...(input.publicTagline !== undefined ? { publicTagline: input.publicTagline.trim() || null } : {}),
        ...(input.publicSummary !== undefined ? { publicSummary: input.publicSummary.trim() || null } : {}),
        ...(input.publicTags !== undefined ? { publicTags: input.publicTags } : {})
      }
    });

    const primaryEnv = existing.environments.find((e) => e.isPrimary) ?? existing.environments[0];
    if (primaryEnv) {
      if (input.baseUrl !== undefined || input.adminUrl !== undefined) {
        await this.prisma.projectEnvironment.update({
          where: { id: primaryEnv.id },
          data: {
            baseUrl: input.baseUrl !== undefined ? (input.baseUrl.trim() || null) : primaryEnv.baseUrl,
            adminUrl: input.adminUrl !== undefined ? (input.adminUrl.trim() || null) : primaryEnv.adminUrl
          }
        });
      }
      const primarySvc = primaryEnv.services[0];
      if (primarySvc && (input.stack !== undefined || input.runtime !== undefined || input.port !== undefined || input.vpsPath !== undefined || input.databaseName !== undefined)) {
        await this.prisma.projectService.update({
          where: { id: primarySvc.id },
          data: {
            stack: input.stack !== undefined ? (input.stack.trim() || null) : primarySvc.stack,
            runtime: input.runtime !== undefined ? (input.runtime.trim() || null) : primarySvc.runtime,
            port: input.port !== undefined ? (input.port.trim() || null) : primarySvc.port,
            vpsPath: input.vpsPath !== undefined ? (input.vpsPath.trim() || null) : primarySvc.vpsPath,
            databaseName: input.databaseName !== undefined ? (input.databaseName.trim() || null) : primarySvc.databaseName
          }
        });
      }
    }

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'REGISTRY_PRODUCT_UPDATED',
      entityType: 'Product',
      entityId: id,
      ipAddress: ip
    });

    const refreshed = await this.prisma.product.findUnique({
      where: { id },
      include: { environments: { include: { services: true } }, credentials: true }
    });
    return this.mapProduct(refreshed!);
  }

  async remove(id: string, actor: { id: string; email: string }, ip?: string) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Projeto não encontrado.');
    await this.prisma.product.delete({ where: { id } });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'REGISTRY_PRODUCT_DELETED',
      entityType: 'Product',
      entityId: id,
      ipAddress: ip,
      metadata: { slug: existing.slug }
    });
    return { ok: true };
  }
}
