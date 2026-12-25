import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

export interface NotificationResult {
  channel: 'evolution' | 'telegram';
  sent: boolean;
  reason?: string;
}

@Injectable()
export class NotificationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  getStatus() {
    return {
      evolution: {
        configured: Boolean(
          process.env.EVOLUTION_API_KEY &&
            process.env.EVOLUTION_INSTANCE &&
            process.env.ALERT_WHATSAPP_TO
        ),
        url: process.env.EVOLUTION_API_URL || 'http://127.0.0.1:8088',
        instance: process.env.EVOLUTION_INSTANCE || null
      },
      telegram: {
        configured: Boolean(process.env.TELEGRAM_BOT_TOKEN && process.env.TELEGRAM_CHAT_ID)
      }
    };
  }

  async sendEvolution(text: string): Promise<NotificationResult> {
    const apiUrl = (process.env.EVOLUTION_API_URL || 'http://127.0.0.1:8088').replace(/\/$/, '');
    const apiKey = process.env.EVOLUTION_API_KEY;
    const instance = process.env.EVOLUTION_INSTANCE;
    const to = process.env.ALERT_WHATSAPP_TO;

    if (!apiKey || !instance || !to) {
      return { channel: 'evolution', sent: false, reason: 'EVOLUTION_INSTANCE ou ALERT_WHATSAPP_TO não configurado no .env.' };
    }

    try {
      const res = await fetch(`${apiUrl}/message/sendText/${encodeURIComponent(instance)}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: apiKey
        },
        body: JSON.stringify({ number: to, text })
      });
      if (!res.ok) {
        return { channel: 'evolution', sent: false, reason: `HTTP ${res.status}` };
      }
      return { channel: 'evolution', sent: true };
    } catch (err) {
      return { channel: 'evolution', sent: false, reason: err instanceof Error ? err.message : 'erro_rede' };
    }
  }

  async sendTelegram(text: string): Promise<NotificationResult> {
    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!token || !chatId) {
      return { channel: 'telegram', sent: false, reason: 'TELEGRAM_BOT_TOKEN ou TELEGRAM_CHAT_ID não configurado no .env.' };
    }

    try {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' })
      });
      if (!res.ok) {
        return { channel: 'telegram', sent: false, reason: `HTTP ${res.status}` };
      }
      return { channel: 'telegram', sent: true };
    } catch (err) {
      return { channel: 'telegram', sent: false, reason: err instanceof Error ? err.message : 'erro_rede' };
    }
  }

  async broadcast(text: string): Promise<NotificationResult[]> {
    return Promise.all([this.sendEvolution(text), this.sendTelegram(text)]);
  }

  async sendTest(actor: { id: string; email: string }, ip?: string) {
    const msg = `🔔 GenioPlay Control Plane — Teste de alerta\nDisparado por: ${actor.email}\nData: ${new Date().toLocaleString('pt-BR')}`;
    const results = await this.broadcast(msg);
    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'NOTIFICATION_TEST_SENT',
      entityType: 'System',
      ipAddress: ip,
      metadata: { results }
    });
    return { results };
  }

  async sendDigest(actor: { id: string; email: string }, ip?: string) {
    const products = await this.prisma.product.findMany({
      select: { name: true, status: true, isPublic: true }
    });
    const online = products.filter((p) => p.status === 'ONLINE').length;
    const offline = products.filter((p) => p.status === 'OFFLINE' || p.status === 'WARNING');
    const pub = products.filter((p) => p.isPublic).length;

    const lines = [
      `📊 GenioPlay — Digest Executivo`,
      `Projetos: ${products.length} total | ${online} online | ${pub} na vitrine`,
      offline.length > 0
        ? `⚠️ Atenção (${offline.length}): ${offline.map((p) => p.name).join(', ')}`
        : `✅ Todos os serviços públicos online.`
    ];

    const results = await this.broadcast(lines.join('\n'));
    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'NOTIFICATION_DIGEST_SENT',
      entityType: 'System',
      ipAddress: ip,
      metadata: { results }
    });
    return { results };
  }

  async sendErrorAlert(
    appName: string,
    snippet: string,
    actor: { id: string; email: string },
    ip?: string
  ) {
    const cleanSnippet = snippet.slice(0, 600);
    const msg = [
      `🚨 ERRO DETECTADO — ${appName}`,
      `Reportado por: ${actor.email}`,
      `Trecho:`,
      cleanSnippet
    ].join('\n');
    const results = await this.broadcast(msg);
    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'NOTIFICATION_ERROR_ALERT_SENT',
      entityType: 'Pm2Process',
      entityId: appName,
      ipAddress: ip,
      metadata: { results }
    });
    return { results };
  }
}
