'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Plus, Trash2, TrendingUp, TrendingDown, Wallet } from 'lucide-react';
import type { PortalOverviewDto, ProductDto } from '@genioplay/shared-types';
import { apiFetch, ApiError } from '@/lib/api';

interface SummaryDto {
  month: string;
  revenueCents: number;
  expenseCents: number;
  gatewayFeesCents: number;
  netProfitCents: number;
  bySource: Record<string, { revenueCents: number; expenseCents: number }>;
  byProduct: Array<{
    slug: string;
    name: string;
    revenueCents: number;
    expenseCents: number;
    netProfitCents: number;
  }>;
}

interface EntryDto {
  id: string;
  description: string;
  source: string;
  competenceDate: string;
  lines: Array<{
    id: string;
    accountCode: string;
    accountName: string;
    accountType: string;
    productName: string | null;
    debitCents: number;
    creditCents: number;
  }>;
}

function formatBRL(cents: number): string {
  return (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

export default function FinancePage() {
  const router = useRouter();
  const [summary, setSummary] = useState<SummaryDto | null>(null);
  const [entries, setEntries] = useState<EntryDto[]>([]);
  const [products, setProducts] = useState<ProductDto[]>([]);
  const [month, setMonth] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const [form, setForm] = useState({
    type: 'REVENUE' as 'REVENUE' | 'EXPENSE',
    source: 'PIX' as 'STRIPE' | 'PIX' | 'MANUAL',
    description: '',
    amountReais: '',
    feeReais: '',
    productId: ''
  });

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  }

  async function load() {
    try {
      const q = month ? `?month=${encodeURIComponent(month)}` : '';
      const [s, e, ov] = await Promise.all([
        apiFetch<SummaryDto>(`/ledger/summary${q}`),
        apiFetch<EntryDto[]>('/ledger/entries?limit=60'),
        apiFetch<PortalOverviewDto>('/registry/overview')
      ]);
      setSummary(s);
      setEntries(e);
      setProducts(ov.products);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace('/login');
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [month]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const amountCents = Math.round(Number(form.amountReais.replace(',', '.')) * 100);
    const gatewayFeeCents = form.feeReais
      ? Math.round(Number(form.feeReais.replace(',', '.')) * 100)
      : 0;

    if (!Number.isFinite(amountCents) || amountCents <= 0) {
      showToast('Informe um valor válido.');
      return;
    }

    try {
      await apiFetch('/ledger/entries', {
        method: 'POST',
        body: JSON.stringify({
          type: form.type,
          source: form.source,
          description: form.description,
          amountCents,
          gatewayFeeCents: form.type === 'REVENUE' ? gatewayFeeCents : 0,
          productId: form.productId || undefined
        })
      });
      setForm({ type: 'REVENUE', source: 'PIX', description: '', amountReais: '', feeReais: '', productId: '' });
      showToast('Lançamento registrado em partidas dobradas!');
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao registrar lançamento.');
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Remover este lançamento contábil?')) return;
    await apiFetch(`/ledger/entries/${id}`, { method: 'DELETE' });
    showToast('Lançamento removido.');
    load();
  }

  return (
    <div className="min-h-screen bg-obsidian px-5 py-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-panel text-zinc-300 hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white">Financeiro Consolidado (Ledger)</h1>
              <p className="text-xs text-zinc-400">
                Partidas dobradas · Stripe, Pix próprio e Manual · DRE por produto
              </p>
            </div>
          </div>

          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
            className="rounded-lg border border-white/10 bg-panel px-3 py-1.5 text-xs text-zinc-200 outline-none focus:border-indigo-500"
          />
        </div>

        {/* KPIs */}
        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-panel p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Receita Bruta</span>
              <TrendingUp className="h-4 w-4 text-emerald-400" />
            </div>
            <div className="mt-1.5 text-2xl font-bold text-emerald-400">
              {formatBRL(summary?.revenueCents ?? 0)}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-panel p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Despesas & Custos</span>
              <TrendingDown className="h-4 w-4 text-red-400" />
            </div>
            <div className="mt-1.5 text-2xl font-bold text-red-400">
              {formatBRL(summary?.expenseCents ?? 0)}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-panel p-4">
            <div className="text-xs text-zinc-400">Taxas de Gateway</div>
            <div className="mt-1.5 text-2xl font-bold text-amber-400">
              {formatBRL(summary?.gatewayFeesCents ?? 0)}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-panel p-4">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span>Resultado Líquido</span>
              <Wallet className="h-4 w-4 text-indigo-400" />
            </div>
            <div className={`mt-1.5 text-2xl font-bold ${(summary?.netProfitCents ?? 0) >= 0 ? 'text-indigo-300' : 'text-red-400'}`}>
              {formatBRL(summary?.netProfitCents ?? 0)}
            </div>
          </div>
        </section>

        {/* Origem (Stripe / Pix / Manual) */}
        {summary && (
          <section className="grid gap-3 sm:grid-cols-3">
            {(['STRIPE', 'PIX', 'MANUAL'] as const).map((src) => {
              const row = summary.bySource[src] ?? { revenueCents: 0, expenseCents: 0 };
              return (
                <div key={src} className="rounded-xl border border-white/10 bg-panel p-4">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-indigo-300">
                    {src}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-zinc-400">Entradas:</span>
                    <span className="font-mono text-emerald-400">{formatBRL(row.revenueCents)}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-xs">
                    <span className="text-zinc-400">Saídas:</span>
                    <span className="font-mono text-red-400">{formatBRL(row.expenseCents)}</span>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* Novo Lançamento */}
        <section className="rounded-xl border border-white/10 bg-panel p-5">
          <h2 className="mb-3 text-sm font-semibold text-white">Novo Lançamento Contábil</h2>
          <form onSubmit={handleSubmit} className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-6">
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value as 'REVENUE' | 'EXPENSE' })}
              className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            >
              <option value="REVENUE">Receita (+)</option>
              <option value="EXPENSE">Despesa (-)</option>
            </select>
            <select
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value as 'STRIPE' | 'PIX' | 'MANUAL' })}
              className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            >
              <option value="PIX">Pix próprio</option>
              <option value="STRIPE">Stripe</option>
              <option value="MANUAL">Manual</option>
            </select>
            <select
              value={form.productId}
              onChange={(e) => setForm({ ...form, productId: e.target.value })}
              className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            >
              <option value="">Holding / Global</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <input
              required
              placeholder="Descrição"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500 lg:col-span-2"
            />
            <input
              required
              placeholder="Valor (R$)"
              value={form.amountReais}
              onChange={(e) => setForm({ ...form, amountReais: e.target.value })}
              className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            />
            {form.type === 'REVENUE' && (
              <input
                placeholder="Taxa gateway (R$, opc.)"
                value={form.feeReais}
                onChange={(e) => setForm({ ...form, feeReais: e.target.value })}
                className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500 lg:col-span-2"
              />
            )}
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 lg:col-span-2"
            >
              <Plus className="h-3.5 w-3.5" /> Registrar no Ledger
            </button>
          </form>
        </section>

        {/* DRE por Produto */}
        {summary && summary.byProduct.length > 0 && (
          <section className="rounded-xl border border-white/10 bg-panel p-5">
            <h2 className="mb-3 text-sm font-semibold text-white">DRE por Produto</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-[10px] uppercase text-zinc-400">
                  <tr>
                    <th className="py-2 pr-3">Produto</th>
                    <th className="py-2 pr-3">Receita</th>
                    <th className="py-2 pr-3">Despesa / Taxa</th>
                    <th className="py-2 text-right">Resultado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {summary.byProduct.map((p) => (
                    <tr key={p.slug}>
                      <td className="py-2 pr-3 font-medium text-white">{p.name}</td>
                      <td className="py-2 pr-3 font-mono text-emerald-400">{formatBRL(p.revenueCents)}</td>
                      <td className="py-2 pr-3 font-mono text-red-400">{formatBRL(p.expenseCents)}</td>
                      <td className={`py-2 text-right font-mono font-semibold ${p.netProfitCents >= 0 ? 'text-indigo-300' : 'text-red-400'}`}>
                        {formatBRL(p.netProfitCents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Lançamentos Recentes */}
        <section className="rounded-xl border border-white/10 bg-panel p-5">
          <h2 className="mb-3 text-sm font-semibold text-white">Lançamentos Recentes ({entries.length})</h2>
          {entries.length === 0 ? (
            <p className="text-xs italic text-zinc-500">Nenhum lançamento registrado ainda.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {entries.map((entry) => {
                const total = entry.lines.reduce((acc, l) => acc + l.debitCents, 0);
                return (
                  <div key={entry.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-white/5 bg-zinc-950/60 px-3.5 py-2.5">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-indigo-300">
                          {entry.source}
                        </span>
                        <span className="font-medium text-zinc-200">{entry.description}</span>
                      </div>
                      <div className="mt-0.5 text-[11px] text-zinc-500">
                        {new Date(entry.competenceDate).toLocaleDateString('pt-BR')} · {entry.lines.length} partidas balanceadas
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-semibold text-zinc-200">{formatBRL(total)}</span>
                      <button onClick={() => handleDelete(entry.id)} className="rounded p-1 text-red-400 hover:bg-red-500/10">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg border border-emerald-500/40 bg-zinc-900 px-4 py-2.5 text-xs text-emerald-200 shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
