import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';

export interface QuickEntryInput {
  type: 'REVENUE' | 'EXPENSE';
  source: 'STRIPE' | 'PIX' | 'MANUAL';
  description: string;
  amountCents: number;
  gatewayFeeCents?: number;
  productId?: string | null;
  reference?: string | null;
  competenceDate?: string;
}

@Injectable()
export class LedgerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService
  ) {}

  async listAccounts() {
    return this.prisma.ledgerAccount.findMany({ orderBy: { code: 'asc' } });
  }

  async createQuickEntry(input: QuickEntryInput, actor: { id: string; email: string }, ip?: string) {
    const amount = BigInt(Math.round(input.amountCents));
    const fee = BigInt(Math.round(input.gatewayFeeCents || 0));

    if (amount <= 0n) {
      throw new BadRequestException('O valor deve ser maior que zero.');
    }
    if (fee < 0n || fee >= amount) {
      throw new BadRequestException('Taxa de gateway inválida.');
    }

    const accounts = await this.prisma.ledgerAccount.findMany({
      where: { code: { in: ['1.1.01', '1.1.02', '4.1.01', '4.1.02', '5.1.01', '5.1.02'] } }
    });
    const byCode = new Map(accounts.map((a) => [a.code, a]));

    const cash = byCode.get('1.1.01');
    const receivable = byCode.get('1.1.02');
    const revSub = byCode.get('4.1.01');
    const revOne = byCode.get('4.1.02');
    const expInfra = byCode.get('5.1.01');
    const expFee = byCode.get('5.1.02');

    if (!cash || !receivable || !revSub || !revOne || !expInfra || !expFee) {
      throw new BadRequestException('Plano de contas padrão incompleto. Execute o seed.');
    }

    const competenceDate = input.competenceDate ? new Date(input.competenceDate) : new Date();
    const lines: Array<{
      accountId: string;
      productId: string | null;
      debitCents: bigint;
      creditCents: bigint;
      memo: string;
    }> = [];

    if (input.type === 'REVENUE') {
      const targetAsset = input.source === 'STRIPE' ? receivable : cash;
      const targetRev = input.source === 'STRIPE' ? revSub : revOne;
      const net = amount - fee;

      lines.push({
        accountId: targetAsset.id,
        productId: input.productId ?? null,
        debitCents: net,
        creditCents: 0n,
        memo: `Recebimento líquido (${input.source})`
      });
      if (fee > 0n) {
        lines.push({
          accountId: expFee.id,
          productId: input.productId ?? null,
          debitCents: fee,
          creditCents: 0n,
          memo: `Taxa gateway (${input.source})`
        });
      }
      lines.push({
        accountId: targetRev.id,
        productId: input.productId ?? null,
        debitCents: 0n,
        creditCents: amount,
        memo: input.description
      });
    } else {
      lines.push({
        accountId: expInfra.id,
        productId: input.productId ?? null,
        debitCents: amount,
        creditCents: 0n,
        memo: input.description
      });
      lines.push({
        accountId: cash.id,
        productId: input.productId ?? null,
        debitCents: 0n,
        creditCents: amount,
        memo: `Saída de caixa (${input.source})`
      });
    }

    // Strict double-entry invariant check
    const totalDebit = lines.reduce((acc, l) => acc + l.debitCents, 0n);
    const totalCredit = lines.reduce((acc, l) => acc + l.creditCents, 0n);
    if (totalDebit !== totalCredit) {
      throw new BadRequestException('Lançamento desbalanceado (débito != crédito).');
    }

    const entry = await this.prisma.journalEntry.create({
      data: {
        description: input.description.trim(),
        reference: input.reference?.trim() || null,
        source: input.source,
        competenceDate,
        settledAt: input.source === 'PIX' ? competenceDate : null,
        lines: { create: lines }
      },
      include: {
        lines: { include: { account: true, product: { select: { slug: true, name: true } } } }
      }
    });

    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'LEDGER_ENTRY_CREATED',
      entityType: 'JournalEntry',
      entityId: entry.id,
      ipAddress: ip,
      metadata: { type: input.type, source: input.source, amountCents: input.amountCents }
    });

    return this.serializeEntry(entry);
  }

  private serializeEntry(entry: any) {
    return {
      id: entry.id,
      description: entry.description,
      reference: entry.reference,
      source: entry.source,
      competenceDate: entry.competenceDate.toISOString(),
      settledAt: entry.settledAt?.toISOString() ?? null,
      createdAt: entry.createdAt.toISOString(),
      lines: entry.lines.map((l: any) => ({
        id: l.id,
        accountCode: l.account.code,
        accountName: l.account.name,
        accountType: l.account.type,
        productSlug: l.product?.slug ?? null,
        productName: l.product?.name ?? null,
        debitCents: Number(l.debitCents),
        creditCents: Number(l.creditCents),
        memo: l.memo
      }))
    };
  }

  async listEntries(limit = 50, productId?: string, source?: string) {
    const entries = await this.prisma.journalEntry.findMany({
      where: {
        ...(source ? { source } : {}),
        ...(productId ? { lines: { some: { productId } } } : {})
      },
      include: {
        lines: { include: { account: true, product: { select: { slug: true, name: true } } } }
      },
      orderBy: [{ competenceDate: 'desc' }, { createdAt: 'desc' }],
      take: Math.min(Math.max(limit, 1), 200)
    });
    return entries.map((e) => this.serializeEntry(e));
  }

  async getSummary(month?: string) {
    let start: Date | undefined;
    let end: Date | undefined;
    if (month && /^\d{4}-\d{2}$/.test(month)) {
      const [y, m] = month.split('-').map(Number);
      if (y && m) {
        start = new Date(Date.UTC(y, m - 1, 1));
        end = new Date(Date.UTC(y, m, 1));
      }
    }

    const lines = await this.prisma.journalLine.findMany({
      where: start && end ? { entry: { competenceDate: { gte: start, lt: end } } } : undefined,
      include: {
        account: true,
        entry: { select: { source: true } },
        product: { select: { id: true, slug: true, name: true } }
      }
    });

    let revenueCents = 0n;
    let expenseCents = 0n;
    let gatewayFeesCents = 0n;

    const bySource: Record<string, { revenueCents: bigint; expenseCents: bigint }> = {
      STRIPE: { revenueCents: 0n, expenseCents: 0n },
      PIX: { revenueCents: 0n, expenseCents: 0n },
      MANUAL: { revenueCents: 0n, expenseCents: 0n }
    };

    const byProduct = new Map<string, { slug: string; name: string; revenueCents: bigint; expenseCents: bigint }>();

    for (const l of lines) {
      const src = bySource[l.entry.source] ?? { revenueCents: 0n, expenseCents: 0n };
      bySource[l.entry.source] = src;

      const prodKey = l.product?.id ?? 'holding';
      const prodRow = byProduct.get(prodKey) ?? {
        slug: l.product?.slug ?? 'holding',
        name: l.product?.name ?? 'Holding / Global',
        revenueCents: 0n,
        expenseCents: 0n
      };

      if (l.account.type === 'REVENUE') {
        const net = l.creditCents - l.debitCents;
        revenueCents += net;
        src.revenueCents += net;
        prodRow.revenueCents += net;
      } else if (l.account.type === 'EXPENSE') {
        const net = l.debitCents - l.creditCents;
        expenseCents += net;
        src.expenseCents += net;
        prodRow.expenseCents += net;
        if (l.account.code === '5.1.02') gatewayFeesCents += net;
      }
      byProduct.set(prodKey, prodRow);
    }

    return {
      month: month || 'ALL',
      revenueCents: Number(revenueCents),
      expenseCents: Number(expenseCents),
      gatewayFeesCents: Number(gatewayFeesCents),
      netProfitCents: Number(revenueCents - expenseCents),
      bySource: Object.fromEntries(
        Object.entries(bySource).map(([k, v]) => [
          k,
          { revenueCents: Number(v.revenueCents), expenseCents: Number(v.expenseCents) }
        ])
      ),
      byProduct: Array.from(byProduct.values())
        .map((p) => ({
          slug: p.slug,
          name: p.name,
          revenueCents: Number(p.revenueCents),
          expenseCents: Number(p.expenseCents),
          netProfitCents: Number(p.revenueCents - p.expenseCents)
        }))
        .sort((a, b) => b.netProfitCents - a.netProfitCents)
    };
  }

  async removeEntry(id: string, actor: { id: string; email: string }, ip?: string) {
    const exists = await this.prisma.journalEntry.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Lançamento não encontrado.');
    if (exists.idempotencyKey?.startsWith('subscription:')) throw new BadRequestException('Recebimento vinculado a uma assinatura.');
    await this.prisma.journalEntry.delete({ where: { id } });
    await this.audit.record({
      actorId: actor.id,
      actorEmail: actor.email,
      action: 'LEDGER_ENTRY_DELETED',
      entityType: 'JournalEntry',
      entityId: id,
      ipAddress: ip
    });
    return { ok: true };
  }
}
