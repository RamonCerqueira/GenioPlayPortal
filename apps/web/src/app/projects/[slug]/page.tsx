'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Copy, Eye, EyeOff, ExternalLink, Plus, Trash2 } from 'lucide-react';
import {
  PRODUCT_CATEGORY_LABELS,
  type CredentialSource,
  type ProductDto,
  type ServiceStatus
} from '@genioplay/shared-types';
import { apiFetch, ApiError } from '@/lib/api';
import { RiskBadge, StatusBadge } from '@/components/Badges';

interface HealthCheckRow {
  id: string;
  url: string;
  status: ServiceStatus;
  httpCode: number | null;
  latencyMs: number | null;
  errorMessage: string | null;
  checkedAt: string;
}

export default function ProjectDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const router = useRouter();
  const [product, setProduct] = useState<ProductDto | null>(null);
  const [checks, setChecks] = useState<HealthCheckRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [revealed, setRevealed] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [form, setForm] = useState({
    roleLabel: 'Admin',
    loginIdentifier: '',
    password: '',
    source: 'MANUAL' as CredentialSource,
    note: ''
  });

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }

  async function load() {
    try {
      const data = await apiFetch<{ product: ProductDto; recentChecks: HealthCheckRow[] }>(
        `/registry/products/${encodeURIComponent(slug)}`
      );
      setProduct(data.product);
      setChecks(data.recentChecks);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login');
        return;
      }
      showToast(err instanceof Error ? err.message : 'Erro ao carregar projeto.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  async function handleReveal(id: string) {
    if (revealed[id] !== undefined) {
      setRevealed((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      return;
    }
    const res = await apiFetch<{ secret: string }>(`/vault/${id}/reveal`, { method: 'POST' });
    setRevealed((prev) => ({ ...prev, [id]: res.secret }));
    showToast('Segredo revelado (auditado).');
  }

  async function handleAddCredential(e: FormEvent) {
    e.preventDefault();
    if (!product) return;
    try {
      await apiFetch('/vault/credentials', {
        method: 'POST',
        body: JSON.stringify({ productId: product.id, ...form })
      });
      setForm({ roleLabel: 'Admin', loginIdentifier: '', password: '', source: 'MANUAL', note: '' });
      showToast('Credencial salva e cifrada com AES-256-GCM.');
      load();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao salvar credencial.');
    }
  }

  async function handleDeleteCredential(id: string) {
    if (!confirm('Remover esta credencial do cofre?')) return;
    await apiFetch(`/vault/${id}`, { method: 'DELETE' });
    showToast('Credencial removida.');
    load();
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian text-sm text-zinc-400">
        Carregando projeto...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-obsidian text-zinc-300">
        <p>Projeto não encontrado.</p>
        <Link href="/" className="text-sm text-indigo-400 hover:underline">Voltar ao portal</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian px-5 py-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-panel text-zinc-300 hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl font-bold text-white">{product.name}</h1>
                <StatusBadge status={product.status} httpCode={product.lastHttpCode} />
                <RiskBadge risk={product.riskScore} />
              </div>
              <p className="text-xs text-zinc-400">
                {PRODUCT_CATEGORY_LABELS[product.category]} · {product.description || product.slug}
              </p>
            </div>
          </div>

          <div className="flex gap-2">
            {product.primaryUrl && (
              <a
                href={product.primaryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-panel px-3 py-2 text-xs text-zinc-200 hover:bg-white/10"
              >
                Abrir Site <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
            {product.primaryAdminUrl && (
              <a
                href={product.primaryAdminUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-500"
              >
                Abrir Admin <ExternalLink className="h-3.5 w-3.5" />
              </a>
            )}
          </div>
        </div>

        {/* Infraestrutura */}
        <section className="rounded-xl border border-white/10 bg-panel p-5">
          <h2 className="mb-3 text-sm font-semibold text-white">Infraestrutura na VPS</h2>
          <dl className="grid gap-3 text-xs sm:grid-cols-2 lg:grid-cols-3">
            <div><dt className="text-zinc-500">Stack</dt><dd className="mt-0.5 font-mono text-zinc-200">{product.primaryStack || '-'}</dd></div>
            <div><dt className="text-zinc-500">Runtime</dt><dd className="mt-0.5 font-mono text-zinc-200">{product.primaryRuntime || '-'}</dd></div>
            <div><dt className="text-zinc-500">Porta(s)</dt><dd className="mt-0.5 font-mono text-zinc-200">{product.primaryPort || '-'}</dd></div>
            <div><dt className="text-zinc-500">Banco</dt><dd className="mt-0.5 font-mono text-zinc-200">{product.primaryDatabase || '-'}</dd></div>
            <div className="sm:col-span-2"><dt className="text-zinc-500">Caminho na VPS</dt><dd className="mt-0.5 font-mono text-zinc-200">{product.primaryVpsPath || '-'}</dd></div>
            {product.notes && (
              <div className="sm:col-span-2 lg:col-span-3">
                <dt className="text-zinc-500">Notas</dt>
                <dd className="mt-0.5 text-zinc-300">{product.notes}</dd>
              </div>
            )}
          </dl>
        </section>

        {/* Cofre de Credenciais */}
        <section className="rounded-xl border border-white/10 bg-panel p-5">
          <h2 className="mb-3 text-sm font-semibold text-white">
            Cofre de Credenciais (Envelope AES-256-GCM)
          </h2>

          <div className="mb-5 space-y-2.5">
            {product.credentials.length === 0 ? (
              <p className="text-xs italic text-zinc-500">Nenhuma credencial cadastrada ainda.</p>
            ) : (
              product.credentials.map((c) => {
                const sec = revealed[c.id];
                return (
                  <div key={c.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-white/10 bg-zinc-950/70 p-3">
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-white">{c.roleLabel}</span>
                        <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-indigo-300">
                          {c.source}
                        </span>
                        <RiskBadge risk={c.riskLevel} />
                      </div>
                      <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-zinc-300">
                        <span>Login: {c.loginIdentifier || '-'}</span>
                        <span>Senha: {c.hasPassword ? (sec !== undefined ? sec : '••••••••••••') : 'não salva'}</span>
                      </div>
                      {c.note && <p className="text-[11px] text-zinc-500">{c.note}</p>}
                    </div>
                    <div className="flex items-center gap-1">
                      {c.loginIdentifier && (
                        <button
                          onClick={async () => {
                            await navigator.clipboard.writeText(c.loginIdentifier!);
                            showToast('Login copiado!');
                          }}
                          className="rounded p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white"
                          title="Copiar login"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                      )}
                      {c.hasPassword && (
                        <>
                          <button
                            onClick={() => handleReveal(c.id)}
                            className="rounded p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white"
                            title="Revelar senha (auditado)"
                          >
                            {sec !== undefined ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                          {sec !== undefined && (
                            <button
                              onClick={async () => {
                                await navigator.clipboard.writeText(sec);
                                showToast('Senha copiada!');
                              }}
                              className="rounded p-1.5 text-zinc-400 hover:bg-white/5 hover:text-white"
                              title="Copiar senha"
                            >
                              <Copy className="h-4 w-4" />
                            </button>
                          )}
                        </>
                      )}
                      <button
                        onClick={() => handleDeleteCredential(c.id)}
                        className="rounded p-1.5 text-red-400 hover:bg-red-500/10"
                        title="Excluir credencial"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handleAddCredential} className="grid gap-2.5 border-t border-white/10 pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <input
              required
              placeholder="Perfil (ex: Superadmin)"
              value={form.roleLabel}
              onChange={(e) => setForm({ ...form, roleLabel: e.target.value })}
              className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            />
            <input
              placeholder="E-mail / Login"
              value={form.loginIdentifier}
              onChange={(e) => setForm({ ...form, loginIdentifier: e.target.value })}
              className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            />
            <input
              type="password"
              placeholder="Senha"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            />
            <select
              value={form.source}
              onChange={(e) => setForm({ ...form, source: e.target.value as CredentialSource })}
              className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            >
              {['MANUAL', 'SEED', 'DOCS', 'ENV', 'FILE', 'DB'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <input
              placeholder="Observação opcional"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              className="rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500 sm:col-span-2 lg:col-span-3"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-500"
            >
              <Plus className="h-3.5 w-3.5" /> Adicionar
            </button>
          </form>
        </section>

        {/* Histórico de Health Checks */}
        <section className="rounded-xl border border-white/10 bg-panel p-5">
          <h2 className="mb-3 text-sm font-semibold text-white">Últimas Verificações HTTP</h2>
          {checks.length === 0 ? (
            <p className="text-xs italic text-zinc-500">Nenhuma verificação registrada ainda.</p>
          ) : (
            <div className="space-y-1.5 text-xs">
              {checks.map((h) => (
                <div key={h.id} className="flex flex-wrap items-center justify-between gap-2 rounded border border-white/5 bg-zinc-950/60 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <StatusBadge status={h.status} httpCode={h.httpCode} />
                    <span className="font-mono text-zinc-400">{h.latencyMs ?? 0}ms</span>
                  </div>
                  <span className="text-zinc-500">{new Date(h.checkedAt).toLocaleString('pt-BR')}</span>
                </div>
              ))}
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
