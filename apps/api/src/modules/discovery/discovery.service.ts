import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { promisify } from 'node:util';
import { Injectable } from '@nestjs/common';
import type { VpsProcessDto, VpsSslDto, VpsTelemetryDto } from '@genioplay/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

const execFileAsync = promisify(execFile);

function safeSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/\.genioplay\.com\.br$/i, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'projeto';
}

function titleFromSlug(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(' ');
}

@Injectable()
export class DiscoveryService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  private async runCmd(cmd: string, args: string[], timeout = 6000): Promise<string> {
    try {
      const { stdout } = await execFileAsync(cmd, args, { timeout });
      return stdout || '';
    } catch {
      return '';
    }
  }

  async getSettings() {
    return this.prisma.portalSettings.upsert({
      where: { id: 'default' },
      update: {},
      create: {
        id: 'default',
        autoPublishDiscovered: false,
        ignoredDomains: ['portal.genioplay.com.br', 'localhost']
      }
    });
  }

  async updateSettings(
    input: { autoPublishDiscovered?: boolean; ignoredDomains?: string[] },
    actor: { id: string; email: string },
    ip?: string
  ) {
    const current = await this.getSettings();
    const updated = await this.prisma.portalSettings.update({
      where: { id: 'default' },
      data: {
        autoPublishDiscovered: input.autoPublishDiscovered ?? current.autoPublishDiscovered,
        ignoredDomains: input.ignoredDomains ?? current.ignoredDomains
      }
    });
    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'DISCOVERY_SETTINGS_UPDATED',
      entityType: 'PortalSettings',
      entityId: 'default',
      ipAddress: ip,
      metadata: {
        autoPublishDiscovered: updated.autoPublishDiscovered,
        ignoredCount: updated.ignoredDomains.length
      }
    });
    return updated;
  }

  private async collectSslCerts(): Promise<VpsSslDto[]> {
    const liveDir = '/etc/letsencrypt/live';
    if (!fs.existsSync(liveDir)) return [];
    const entries = fs.readdirSync(liveDir, { withFileTypes: true }).filter((d) => d.isDirectory());
    const certs: VpsSslDto[] = [];

    for (const d of entries) {
      const pem = path.join(liveDir, d.name, 'fullchain.pem');
      if (!fs.existsSync(pem)) continue;
      const out = await this.runCmd('openssl', ['x509', '-enddate', '-noout', '-in', pem], 3000);
      const match = out.match(/notAfter=(.+)/);
      if (!match?.[1]) continue;
      const exp = new Date(match[1].trim());
      if (Number.isNaN(exp.getTime())) continue;
      const daysLeft = Math.ceil((exp.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      certs.push({ domain: d.name, expiresAt: exp.toISOString(), daysLeft });
    }
    return certs.sort((a, b) => a.daysLeft - b.daysLeft);
  }

  private async collectProcesses(): Promise<VpsProcessDto[]> {
    const processes: VpsProcessDto[] = [];

    const pm2Raw = await this.runCmd('pm2', ['jlist'], 5000);
    if (pm2Raw.trim().startsWith('[')) {
      try {
        const list = JSON.parse(pm2Raw) as Array<any>;
        for (const p of list) {
          if (p.name === 'pm2-logrotate') continue;
          processes.push({
            name: String(p.name),
            manager: 'PM2',
            status: String(p.pm2_env?.status || 'unknown'),
            memoryMb: p.monit?.memory ? Math.round(p.monit.memory / (1024 * 1024)) : null,
            restarts: typeof p.pm2_env?.restart_time === 'number' ? p.pm2_env.restart_time : null,
            cpuPercent: typeof p.monit?.cpu === 'number' ? p.monit.cpu : null
          });
        }
      } catch {
        // ignore parse failure
      }
    }

    const dockerRaw = await this.runCmd('docker', ['ps', '-a', '--format', '{{.Names}}|{{.Status}}'], 5000);
    for (const line of dockerRaw.split('\n').map((s) => s.trim()).filter(Boolean)) {
      const [name, status] = line.split('|');
      if (!name) continue;
      processes.push({
        name,
        manager: 'DOCKER',
        status: status || 'unknown',
        memoryMb: null,
        restarts: null,
        cpuPercent: null
      });
    }

    return processes;
  }

  async getTelemetry(): Promise<VpsTelemetryDto> {
    const totalMem = Math.round(os.totalmem() / (1024 * 1024));
    const freeMem = Math.round(os.freemem() / (1024 * 1024));
    let usedMem = totalMem - freeMem;
    let swapTotal = 0;
    let swapUsed = 0;
    let diskTotal = 0;
    let diskUsed = 0;
    let diskAvail = 0;
    let diskPercent = 0;
    let databases: string[] = [];

    if (process.platform === 'linux') {
      const freeOut = await this.runCmd('free', ['-m']);
      for (const line of freeOut.split('\n')) {
        if (line.startsWith('Mem:')) {
          const cols = line.trim().split(/\s+/);
          if (cols[2]) usedMem = Number(cols[2]) || usedMem;
        } else if (line.startsWith('Swap:')) {
          const cols = line.trim().split(/\s+/);
          swapTotal = Number(cols[1]) || 0;
          swapUsed = Number(cols[2]) || 0;
        }
      }

      const dfOut = await this.runCmd('df', ['-BG', '/']);
      const dfLine = dfOut.split('\n')[1];
      if (dfLine) {
        const cols = dfLine.trim().split(/\s+/);
        diskTotal = parseInt(cols[1] || '0', 10) || 0;
        diskUsed = parseInt(cols[2] || '0', 10) || 0;
        diskAvail = parseInt(cols[3] || '0', 10) || 0;
        diskPercent = parseInt((cols[4] || '0').replace('%', ''), 10) || 0;
      }

      const dbOut = await this.runCmd('sudo', ['-u', 'postgres', 'psql', '-l', '-t', '-A']);
      databases = dbOut
        .split('\n')
        .map((l) => l.split('|')[0]?.trim() || '')
        .filter((d) => d && !d.startsWith('template') && d !== 'postgres' && !d.includes('='));
    }

    const [processes, sslCerts] = await Promise.all([
      this.collectProcesses(),
      this.collectSslCerts()
    ]);

    const uptimeSec = os.uptime();
    const days = Math.floor(uptimeSec / 86400);
    const hours = Math.floor((uptimeSec % 86400) / 3600);
    const load = os.loadavg().map((n) => n.toFixed(2)).join(' / ');

    return {
      hostname: os.hostname(),
      collectedAt: new Date().toISOString(),
      uptimeText: `${days}d ${hours}h`,
      loadAvg: load,
      memory: {
        totalMb: totalMem,
        usedMb: usedMem,
        percent: totalMem > 0 ? Math.round((usedMem / totalMem) * 100) : 0
      },
      swap: {
        totalMb: swapTotal,
        usedMb: swapUsed,
        percent: swapTotal > 0 ? Math.round((swapUsed / swapTotal) * 100) : 0
      },
      disk: {
        totalGb: diskTotal,
        usedGb: diskUsed,
        availGb: diskAvail,
        percent: diskPercent
      },
      processes,
      sslCerts,
      databases
    };
  }

  async scanVps(actor: { id: string; email: string }, ip?: string) {
    const sitesDir = '/etc/nginx/sites-enabled';
    const settings = await this.getSettings();
    const ignored = new Set(settings.ignoredDomains.map((d) => d.toLowerCase()));
    const sslCerts = await this.collectSslCerts();
    const sslMap = new Map(sslCerts.map((c) => [c.domain.toLowerCase(), new Date(c.expiresAt)]));

    const existingEnvs = await this.prisma.projectEnvironment.findMany({
      include: { product: true }
    });
    const knownHosts = new Set<string>();
    for (const env of existingEnvs) {
      if (env.baseUrl) {
        try {
          knownHosts.add(new URL(env.baseUrl).hostname.toLowerCase());
        } catch {
          // ignore
        }
      }
    }

    const discovered: Array<{ domain: string; slug: string; port: string | null }> = [];
    let updatedSslCount = 0;

    if (fs.existsSync(sitesDir)) {
      const files = fs.readdirSync(sitesDir);
      for (const file of files) {
        const full = path.join(sitesDir, file);
        let content = '';
        try {
          content = fs.readFileSync(full, 'utf8');
        } catch {
          continue;
        }
        const serverMatches = Array.from(content.matchAll(/server_name\s+([^;]+);/g));
        const domains = serverMatches
          .flatMap((m) => (m[1] || '').split(/\s+/))
          .map((d) => d.trim().toLowerCase())
          .filter((d) => d && !d.startsWith('www.') && !/^\d+\.\d+\.\d+\.\d+$/.test(d) && d.includes('.'));

        const domain = domains[0];
        if (!domain) continue;
        if (ignored.has(domain) || ignored.has(domain.replace(/^\*\./, ''))) continue;

        const hasSsl = content.includes('ssl_certificate');
        const portMatch = content.match(/proxy_pass\s+https?:\/\/(?:127\.0\.0\.1|localhost):(\d+)/);
        const port = portMatch?.[1] ?? null;
        const sslDate = sslMap.get(domain) ?? null;

        // Update SSL expiry for already-known domains
        if (knownHosts.has(domain)) {
          if (sslDate) {
            const envMatch = existingEnvs.find((e) => e.baseUrl?.toLowerCase().includes(domain));
            if (envMatch) {
              await this.prisma.product.update({
                where: { id: envMatch.productId },
                data: { sslExpiresAt: sslDate }
              });
              updatedSslCount++;
            }
          }
          continue;
        }

        const slug = safeSlug(domain);
        const slugExists = await this.prisma.product.findUnique({ where: { slug } });
        if (slugExists) continue;

        const url = `${hasSsl ? 'https' : 'http'}://${domain}`;
        const autoPublic = Boolean(settings.autoPublishDiscovered && hasSsl);

        await this.prisma.product.create({
          data: {
            slug,
            name: titleFromSlug(slug),
            category: 'SAAS_APPS',
            description: `Projeto descoberto automaticamente no Nginx (${domain}).`,
            status: 'UNKNOWN',
            isPublic: autoPublic,
            isFeatured: false,
            autoDiscovered: true,
            publicTagline: `Plataforma ${titleFromSlug(slug)} hospedada no ecossistema GenioPlay.`,
            publicSummary: `Aplicação web em operação na infraestrutura GenioPlay (${domain}).`,
            publicTags: ['Web App', 'Produção'],
            sslExpiresAt: sslDate,
            environments: {
              create: {
                type: 'PRODUCTION',
                baseUrl: url,
                adminUrl: url,
                isPrimary: true,
                services: {
                  create: {
                    name: `${slug}-discovered`,
                    port,
                    runtime: `Nginx: ${file}`,
                    stack: 'Auto-descoberto',
                    status: 'UNKNOWN'
                  }
                }
              }
            }
          }
        });
        knownHosts.add(domain);
        discovered.push({ domain, slug, port });
      }
    }

    // Update PM2 RAM & restarts for matching services
    const procs = await this.collectProcesses();
    const pm2Procs = procs.filter((p) => p.manager === 'PM2');
    const allProducts = await this.prisma.product.findMany({
      include: { environments: { include: { services: true } } }
    });
    for (const prod of allProducts) {
      const runtime = prod.environments[0]?.services[0]?.runtime?.toLowerCase() || '';
      const matched = pm2Procs.find(
        (p) => runtime.includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(prod.slug.toLowerCase())
      );
      if (matched) {
        await this.prisma.product.update({
          where: { id: prod.id },
          data: {
            restartCount: matched.restarts,
            memoryMb: matched.memoryMb
          }
        });
      }
    }

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'VPS_DISCOVERY_SCAN',
      entityType: 'System',
      ipAddress: ip,
      metadata: {
        discoveredCount: discovered.length,
        discoveredDomains: discovered.map((d) => d.domain),
        updatedSslCount
      }
    });

    return {
      scannedAt: new Date().toISOString(),
      discovered,
      updatedSslCount
    };
  }
}
