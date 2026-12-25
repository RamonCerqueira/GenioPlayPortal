import http from 'node:http';
import https from 'node:https';
import { Injectable } from '@nestjs/common';
import type { ServiceStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

interface ProbeResult {
  status: ServiceStatus;
  httpCode: number | null;
  latencyMs: number;
  errorMessage: string | null;
}

@Injectable()
export class ObservabilityService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  private probeUrl(targetUrl: string, timeoutMs = 4500): Promise<ProbeResult> {
    return new Promise((resolve) => {
      const start = Date.now();
      let parsed: URL;
      try {
        parsed = new URL(targetUrl);
      } catch {
        return resolve({ status: 'OFFLINE', httpCode: null, latencyMs: 0, errorMessage: 'invalid_url' });
      }
      const client = parsed.protocol === 'https:' ? https : http;
      const req = client.request(
        {
          hostname: parsed.hostname,
          port: parsed.port || (parsed.protocol === 'https:' ? 443 : 80),
          path: parsed.pathname + parsed.search,
          method: 'GET',
          timeout: timeoutMs,
          rejectUnauthorized: false,
          headers: { 'User-Agent': 'GenioPlay-Control-Plane/1.0' }
        },
        (res) => {
          res.resume();
          const code = res.statusCode ?? 0;
          const latencyMs = Date.now() - start;
          const status: ServiceStatus = code >= 200 && code < 400 ? 'ONLINE' : code >= 400 && code < 500 ? 'WARNING' : 'OFFLINE';
          resolve({ status, httpCode: code, latencyMs, errorMessage: null });
        }
      );
      req.on('timeout', () => {
        req.destroy();
        resolve({ status: 'OFFLINE', httpCode: 0, latencyMs: Date.now() - start, errorMessage: 'timeout' });
      });
      req.on('error', (err) => {
        resolve({ status: 'OFFLINE', httpCode: 0, latencyMs: Date.now() - start, errorMessage: err.message });
      });
      req.end();
    });
  }

  async checkAll(actor: { id: string; email: string }, ip?: string) {
    const envs = await this.prisma.projectEnvironment.findMany({
      where: { isPrimary: true },
      include: { product: true, services: true }
    });

    const results = await Promise.all(
      envs.map(async (env) => {
        if (!env.baseUrl || !env.baseUrl.startsWith('http')) {
          return { slug: env.product.slug, status: env.product.status, httpCode: null, latencyMs: null };
        }
        const probe = await this.probeUrl(env.baseUrl);
        const now = new Date();

        await this.prisma.$transaction([
          this.prisma.healthCheckLog.create({
            data: {
              environmentId: env.id,
              url: env.baseUrl,
              status: probe.status,
              httpCode: probe.httpCode,
              latencyMs: probe.latencyMs,
              errorMessage: probe.errorMessage,
              checkedAt: now
            }
          }),
          this.prisma.product.update({
            where: { id: env.productId },
            data: {
              status: probe.status,
              lastHttpCode: probe.httpCode,
              lastLatencyMs: probe.latencyMs,
              lastCheckedAt: now
            }
          }),
          ...env.services.map((svc) =>
            this.prisma.projectService.update({
              where: { id: svc.id },
              data: {
                status: probe.status,
                lastHttpCode: probe.httpCode,
                lastLatencyMs: probe.latencyMs,
                lastCheckedAt: now
              }
            })
          )
        ]);

        return {
          slug: env.product.slug,
          status: probe.status,
          httpCode: probe.httpCode,
          latencyMs: probe.latencyMs
        };
      })
    );

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'OBSERVABILITY_CHECK_ALL',
      entityType: 'System',
      ipAddress: ip,
      metadata: { totalChecked: results.length }
    });

    return { checkedAt: new Date().toISOString(), results };
  }
}
