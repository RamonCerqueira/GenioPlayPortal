'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ShieldCheck,
  RefreshCw,
  LogOut,
  Search,
  ExternalLink,
  Copy,
  Eye,
  EyeOff,
  Lock,
  Command,
  Plus,
  LayoutGrid,
  List,
  ShieldAlert,
  Server,
  Globe,
  Wallet,
  Terminal
} from 'lucide-react';
import {
  PRODUCT_CATEGORY_LABELS,
  type AuthUserDto,
  type PortalOverviewDto,
  type ProductCategory,
  type ProductDto
} from '@genioplay/shared-types';
import { apiFetch, ApiError } from '@/lib/api';
import { StatusBadge, RiskBadge } from '@/components/Badges';
import { CommandPalette } from '@/components/CommandPalette';

type FilterValue = 'ALL' | 'ONLINE' | 'OFFLINE' | 'CRITICAL' | 'PUBLIC' | ProductCategory;

const FILTERS: Array<{ key: FilterValue; label: string }> = [
  { key: 'ALL', label: 'Todos' },
  { key: 'PUBLIC', label: 'Na Vitrine' },
  { key: 'ONLINE', label: 'Online' },
  { key: 'OFFLINE', label: 'Offline / Alerta' },
  { key: 'CRITICAL', label: 'Risco Crítico' },
  { key: 'SAAS_APPS', label: 'SaaS / Apps' },
  { key: 'GASTRONOMIA_SOCIAL', label: 'Gastronomia & Social' },
  { key: 'EDUCACAO_GOV', label: 'Educação & Gov' },
  { key: 'INFRA_AUTOMACAO', label: 'Infra & Automação' }
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUserDto | null>(null);
  const [overview, setOverview] = useState<PortalOverviewDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterValue>('ALL');
  const [view, setView] = useState<'grid' | 'table'>('grid');
  const [privacyMode, setPrivacyMode] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);
  const [showNewModal, setShowNewModal] = useState(false);
  const [newProject, setNewProject] = useState({
    name: '',
    category: 'SAAS_APPS' as ProductCategory,
    baseUrl: '',
    adminUrl: '',
    port: '',
    runtime: '',
    stack: ''
  });

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2400);
  }

  async function loadAll() {
    try {
      const meRes = await apiFetch<{ user: AuthUserDto }>('/auth/me');
      if (meRes.user.mustChangePassword) {
        router.replace('/primeiro-acesso');
        return;
      }
      const ovRes = await apiFetch<PortalOverviewDto>('/registry/overview');
      setUser(meRes.user);
      setOverview(ovRes);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        router.replace('/login');
        return;
      }
      showToast(err instanceof Error ? err.message : 'Erro ao carregar portal.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleHealthCheck() {
    setChecking(true);
    try {
      await apiFetch('/observability/check-all', { method: 'POST' });
      const ov = await apiFetch<PortalOverviewDto>('/registry/overview');
      setOverview(ov);
      showToast('Status de todos os projetos atualizado.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao verificar status.');
    } finally {
      setChecking(false);
    }
  }

  async function handleTogglePublic(p: ProductDto) {
    try {
      await apiFetch(`/registry/products/${p.id}`, {
        method: 'PUT',
        body: JSON.stringify({ isPublic: !p.isPublic })
      });
      const ov = await apiFetch<PortalOverviewDto>('/registry/overview');
      setOverview(ov);
      showToast(`${p.name}: ${!p.isPublic ? 'publicado na vitrine!' : 'removido da vitrine.'}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao atualizar visibilidade.');
    }
  }

  async function handleReveal(credId: string) {
    if (revealed[credId] !== undefined) {
      setRevealed((prev) => {
        const next = { ...prev };
        delete next[credId];
        return next;
      });
      return;
    }
    try {
      const res = await apiFetch<{ secret: string }>(`/vault/${credId}/reveal`, { method: 'POST' });
      setRevealed((prev) => ({ ...prev, [credId]: res.secret }));
      showToast('Segredo descriptografado (ação auditada).');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Falha ao revelar segredo.');
    }
  }

  async function handleCopy(text: string, label: string) {
    await navigator.clipboard.writeText(text);
    showToast(`${label} copiado!`);
  }

  async function handleLogout() {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    router.replace('/login');
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    try {
      await apiFetch('/registry/products', {
        method: 'POST',
        body: JSON.stringify(newProject)
      });
      setShowNewModal(false);
      setNewProject({ name: '', category: 'SAAS_APPS', baseUrl: '', adminUrl: '', port: '', runtime: '', stack: '' });
      const ov = await apiFetch<PortalOverviewDto>('/registry/overview');
      setOverview(ov);
      showToast('Projeto cadastrado com sucesso.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Erro ao cadastrar projeto.');
    }
  }

  const filteredProducts = useMemo(() => {
    const list = overview?.products ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((p) => {
      if (filter === 'PUBLIC' && !p.isPublic) return false;
      if (filter === 'ONLINE' && p.status !== 'ONLINE') return false;
      if (filter === 'OFFLINE' && p.status !== 'OFFLINE' && p.status !== 'WARNING') return false;
      if (filter === 'CRITICAL' && p.riskScore !== 'CRITICAL') return false;
      if (
        filter !== 'ALL' &&
        filter !== 'PUBLIC' &&
        filter !== 'ONLINE' &&
        filter !== 'OFFLINE' &&
        filter !== 'CRITICAL' &&
        p.category !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return [
        p.name, p.slug, p.description, p.primaryUrl, p.primaryDatabase,
        p.primaryRuntime, p.primaryPort, p.primaryStack,
        ...p.credentials.map((c) => c.loginIdentifier)
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [overview, filter, search]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-obsidian text-sm text-zinc-400">
        Verificando sessão administrativa...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-obsidian">
      <header className="sticky top-0 z-30 border-b border-white/10 bg-obsidian/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-indigo-700 text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold text-white">GenioPlay Control Plane</div>
              <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 font-mono text-indigo-300">
                  {overview?.vpsHost ?? '153.75.244.238'}
                </span>
                <span>{user?.name || user?.email}</span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/10"
            >
              <Globe className="h-3.5 w-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Vitrine</span>
            </Link>
            <button
              onClick={() => setPaletteOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/10"
            >
              <Command className="h-3.5 w-3.5" />
              <kbd className="rounded bg-zinc-800 px-1 text-[10px] text-zinc-400">Ctrl K</kbd>
            </button>
            <button
              onClick={() => setPrivacyMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition ${
                privacyMode
                  ? 'border-amber-500/40 bg-amber-500/15 text-amber-200'
                  : 'border-white/10 bg-white/5 text-zinc-300 hover:bg-white/10'
              }`}
            >
              <Lock className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Privacidade</span>
            </button>
            <Link
              href="/admin/finance"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/10"
            >
              <Wallet className="h-3.5 w-3.5 text-emerald-400" />
              <span>Financeiro</span>
            </Link>
            <Link
              href="/admin/logs"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/10"
            >
              <Terminal className="h-3.5 w-3.5 text-red-400" />
              <span>Logs</span>
            </Link>
            <Link
              href="/admin/infra"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/10"
            >
              <Server className="h-3.5 w-3.5 text-sky-400" />
              <span>Infra VPS</span>
            </Link>
            <Link
              href="/security"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-zinc-300 hover:bg-white/10"
            >
              <ShieldAlert className="h-3.5 w-3.5 text-amber-400" />
              <span>Segurança</span>
            </Link>
            <button
              onClick={handleHealthCheck}
              disabled={checking}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs text-zinc-200 hover:bg-white/10 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
              <span>Verificar</span>
            </button>
            <button
              onClick={() => setShowNewModal(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Novo</span>
            </button>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 px-2.5 py-1.5 text-xs text-red-300 hover:bg-red-500/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-6">
        {/* KPIs */}
        <section className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
          <div className="rounded-xl border border-white/10 bg-panel p-4">
            <div className="text-xs text-zinc-400">Total de Projetos</div>
            <div className="mt-1 text-2xl font-bold text-indigo-300">{overview?.stats.totalProducts ?? 0}</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-panel p-4">
            <div className="text-xs text-zinc-400">Online</div>
            <div className="mt-1 text-2xl font-bold text-emerald-400">{overview?.stats.onlineCount ?? 0}</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-panel p-4">
            <div className="text-xs text-zinc-400">Offline / Alerta</div>
            <div className="mt-1 text-2xl font-bold text-red-400">{overview?.stats.offlineCount ?? 0}</div>
          </div>
          <div className="rounded-xl border border-white/10 bg-panel p-4">
            <div className="text-xs text-zinc-400">Na Vitrine Pública</div>
            <div className="mt-1 text-2xl font-bold text-sky-400">
              {overview?.products.filter((p) => p.isPublic).length ?? 0}
            </div>
          </div>
          <div className="rounded-xl border border-white/10 bg-panel p-4">
            <div className="text-xs text-zinc-400">Risco Crítico</div>
            <div className="mt-1 text-2xl font-bold text-amber-400">{overview?.stats.criticalRiskCount ?? 0}</div>
          </div>
        </section>

        {/* Toolbar */}
        <section className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div className="relative min-w-[260px] flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar projeto, domínio, porta, banco ou login..."
              className="w-full rounded-lg border border-white/10 bg-panel py-2 pl-9 pr-3 text-sm text-zinc-100 outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-panel p-0.5">
            <button
              onClick={() => setView('grid')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs ${
                view === 'grid' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Grade
            </button>
            <button
              onClick={() => setView('table')}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs ${
                view === 'table' ? 'bg-white/10 text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <List className="h-3.5 w-3.5" /> Tabela
            </button>
          </div>
        </section>

        {/* Filters */}
        <section className="mb-5 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                filter === f.key
                  ? 'border-indigo-500/60 bg-indigo-500/20 text-indigo-200'
                  : 'border-white/10 bg-panel text-zinc-400 hover:border-white/20 hover:text-zinc-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </section>

        {view === 'grid' ? (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filteredProducts.map((p) => (
              <article key={p.id} className="flex flex-col gap-3 rounded-xl border border-white/10 bg-panel p-4 transition hover:border-white/20">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Link href={`/projects/${p.slug}`} className="text-base font-semibold text-white hover:text-indigo-300">
                        {p.name}
                      </Link>
                      {p.autoDiscovered && (
                        <span className="rounded bg-sky-500/20 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-sky-300">
                          Auto
                        </span>
                      )}
                    </div>
                    {p.description && <p className="mt-0.5 text-xs text-zinc-400">{p.description}</p>}
                  </div>
                  <StatusBadge status={p.status} httpCode={p.lastHttpCode} />
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-zinc-300">
                    {PRODUCT_CATEGORY_LABELS[p.category]}
                  </span>
                  {p.primaryPort && (
                    <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] text-zinc-400">
                      :{p.primaryPort}
                    </span>
                  )}
                  <button
                    onClick={() => handleTogglePublic(p)}
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-medium transition ${
                      p.isPublic
                        ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                        : 'border-white/10 text-zinc-500 hover:text-zinc-300'
                    }`}
                    title="Alternar visibilidade na vitrine pública"
                  >
                    {p.isPublic ? 'Vitrine: ON' : 'Vitrine: OFF'}
                  </button>
                  {p.credentials.length > 0 && <RiskBadge risk={p.riskScore} />}
                </div>

                {(p.primaryUrl || p.primaryAdminUrl) && (
                  <div className="flex gap-2">
                    {p.primaryUrl && (
                      <a
                        href={p.primaryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10"
                      >
                        Site <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                    {p.primaryAdminUrl && p.primaryAdminUrl !== p.primaryUrl && (
                      <a
                        href={p.primaryAdminUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600/90 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
                      >
                        Admin <ExternalLink className="h-3 w-3" />
                      </a>
                    )}
                  </div>
                )}

                <div className="space-y-2 rounded-lg border border-white/5 bg-zinc-950/70 p-2.5">
                  {p.credentials.length === 0 ? (
                    <p className="text-[11px] italic text-zinc-500">
                      Sem credencial cadastrada.{' '}
                      <Link href={`/projects/${p.slug}`} className="text-indigo-400 underline">Adicionar</Link>
                    </p>
                  ) : (
                    p.credentials.slice(0, 2).map((c) => {
                      const sec = revealed[c.id];
                      return (
                        <div key={c.id} className="space-y-1 border-b border-white/5 pb-2 last:border-0 last:pb-0">
                          <div className="flex items-center justify-between text-[11px]">
                            <span className="font-medium text-zinc-200">{c.roleLabel}</span>
                            <span className="rounded bg-indigo-500/15 px-1.5 py-0.5 text-[9px] font-semibold uppercase text-indigo-300">
                              {c.source}
                            </span>
                          </div>
                          {c.loginIdentifier && (
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className={`truncate font-mono text-zinc-300 ${privacyMode ? 'privacy-blur' : ''}`}>
                                {c.loginIdentifier}
                              </span>
                              <button onClick={() => handleCopy(c.loginIdentifier!, 'Login')} className="rounded p-1 text-zinc-500 hover:bg-white/5 hover:text-zinc-200">
                                <Copy className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          )}
                          {c.hasPassword && (
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className={`truncate font-mono text-zinc-400 ${privacyMode ? 'privacy-blur' : ''}`}>
                                {sec !== undefined ? sec : '••••••••••••'}
                              </span>
                              <div className="flex items-center gap-0.5">
                                <button onClick={() => handleReveal(c.id)} className="rounded p-1 text-zinc-500 hover:bg-white/5 hover:text-zinc-200">
                                  {sec !== undefined ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                </button>
                                {sec !== undefined && (
                                  <button onClick={() => handleCopy(sec, 'Senha')} className="rounded p-1 text-zinc-500 hover:bg-white/5 hover:text-zinc-200">
                                    <Copy className="h-3.5 w-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-white/5 pt-2 text-[11px] text-zinc-500">
                  <span className="truncate font-mono">
                    {p.primaryRuntime || '-'}
                    {p.restartCount != null && p.restartCount > 50 ? ` · ⚠ ${p.restartCount}↻` : ''}
                  </span>
                  <Link href={`/projects/${p.slug}`} className="font-medium text-indigo-400 hover:text-indigo-300">
                    Gerenciar →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-white/10 bg-panel">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-white/10 bg-white/[0.02] text-[10px] uppercase tracking-wider text-zinc-400">
                <tr>
                  <th className="px-4 py-3">Projeto</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Vitrine</th>
                  <th className="px-4 py-3">Domínio</th>
                  <th className="px-4 py-3">Risco</th>
                  <th className="px-4 py-3 text-right">Detalhes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-white/[0.02]">
                    <td className="px-4 py-3 font-medium text-zinc-100">{p.name}</td>
                    <td className="px-4 py-3"><StatusBadge status={p.status} httpCode={p.lastHttpCode} /></td>
                    <td className="px-4 py-3">
                      <button onClick={() => handleTogglePublic(p)} className={`text-[11px] font-medium ${p.isPublic ? 'text-emerald-400' : 'text-zinc-500'}`}>
                        {p.isPublic ? 'Público' : 'Oculto'}
                      </button>
                    </td>
                    <td className="px-4 py-3 font-mono text-indigo-300">
                      {p.primaryUrl ? (
                        <a href={p.primaryUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">
                          {p.primaryUrl.replace(/^https?:\/\//, '')}
                        </a>
                      ) : '-'}
                    </td>
                    <td className="px-4 py-3"><RiskBadge risk={p.riskScore} /></td>
                    <td className="px-4 py-3 text-right">
                      <Link href={`/projects/${p.slug}`} className="text-indigo-400 hover:underline">Abrir</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} products={overview?.products ?? []} />

      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-panel p-6">
            <h2 className="mb-4 text-base font-semibold text-white">Novo Projeto</h2>
            <form onSubmit={handleCreateProduct} className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input required placeholder="Nome do projeto *" value={newProject.name} onChange={(e) => setNewProject({ ...newProject, name: e.target.value })} className="rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
                <select value={newProject.category} onChange={(e) => setNewProject({ ...newProject, category: e.target.value as ProductCategory })} className="rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500">
                  {Object.entries(PRODUCT_CATEGORY_LABELS).map(([k, v]) => (<option key={k} value={k}>{v}</option>))}
                </select>
              </div>
              <input placeholder="URL do site (https://...)" value={newProject.baseUrl} onChange={(e) => setNewProject({ ...newProject, baseUrl: e.target.value })} className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
              <input placeholder="URL do admin (https://.../admin)" value={newProject.adminUrl} onChange={(e) => setNewProject({ ...newProject, adminUrl: e.target.value })} className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
              <div className="grid gap-3 sm:grid-cols-3">
                <input placeholder="Porta" value={newProject.port} onChange={(e) => setNewProject({ ...newProject, port: e.target.value })} className="rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
                <input placeholder="Runtime" value={newProject.runtime} onChange={(e) => setNewProject({ ...newProject, runtime: e.target.value })} className="rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
                <input placeholder="Stack" value={newProject.stack} onChange={(e) => setNewProject({ ...newProject, stack: e.target.value })} className="rounded-lg border border-white/15 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setShowNewModal(false)} className="rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 hover:bg-white/5">Cancelar</button>
                <button type="submit" className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500">Salvar</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-lg border border-emerald-500/40 bg-zinc-900 px-4 py-2.5 text-xs font-medium text-emerald-200 shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}
