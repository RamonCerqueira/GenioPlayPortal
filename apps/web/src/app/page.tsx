'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Lock,
  Search,
  X,
  Layers,
  Shield,
  Cpu,
  Database,
  Globe,
  Activity,
  ChevronRight
} from 'lucide-react';
import {
  PRODUCT_CATEGORY_LABELS,
  type ProductCategory,
  type PublicProjectDto,
  type PublicShowcaseDto
} from '@genioplay/shared-types';

type ShowcaseFilter = 'ALL' | 'FEATURED' | ProductCategory;

const FILTERS: Array<{ key: ShowcaseFilter; label: string }> = [
  { key: 'ALL', label: 'Todos' },
  { key: 'FEATURED', label: 'Destaques' },
  { key: 'SAAS_APPS', label: 'SaaS & Apps' },
  { key: 'GASTRONOMIA_SOCIAL', label: 'Gastronomia & Social' },
  { key: 'EDUCACAO_GOV', label: 'Educação & Gov' }
];

const ACCENTS: Record<ProductCategory, { glow: string; bar: string; chip: string; dot: string }> = {
  SAAS_APPS: {
    glow: 'from-indigo-500/25 via-violet-500/10 to-transparent',
    bar: 'bg-indigo-500/80',
    chip: 'border-indigo-500/25 bg-indigo-500/10 text-indigo-200',
    dot: 'bg-indigo-400'
  },
  GASTRONOMIA_SOCIAL: {
    glow: 'from-amber-500/25 via-orange-500/10 to-transparent',
    bar: 'bg-amber-500/80',
    chip: 'border-amber-500/25 bg-amber-500/10 text-amber-200',
    dot: 'bg-amber-400'
  },
  EDUCACAO_GOV: {
    glow: 'from-emerald-500/25 via-teal-500/10 to-transparent',
    bar: 'bg-emerald-500/80',
    chip: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-200',
    dot: 'bg-emerald-400'
  },
  INFRA_AUTOMACAO: {
    glow: 'from-sky-500/25 via-cyan-500/10 to-transparent',
    bar: 'bg-sky-500/80',
    chip: 'border-sky-500/25 bg-sky-500/10 text-sky-200',
    dot: 'bg-sky-400'
  }
};

function BrowserPreview({ project }: { project: PublicProjectDto }) {
  const accent = ACCENTS[project.category];
  const host = project.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return (
    <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0c0c10] shadow-inner">
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accent.glow}`} />
      {/* Window bar */}
      <div className="relative flex items-center justify-between border-b border-white/10 bg-black/40 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-zinc-600/80" />
          <span className="h-2 w-2 rounded-full bg-zinc-600/80" />
          <span className="h-2 w-2 rounded-full bg-zinc-600/80" />
        </div>
        <div className="mx-3 flex max-w-[210px] flex-1 items-center justify-center truncate rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-zinc-400">
          {host}
        </div>
        <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.85)]" />
      </div>
      {/* Abstract UI preview */}
      <div className="relative grid grid-cols-12 gap-2.5 p-4">
        <div className="col-span-4 space-y-2">
          <div className={`h-2 w-12 rounded-full ${accent.bar}`} />
          <div className="h-1.5 w-full rounded bg-white/10" />
          <div className="h-1.5 w-4/5 rounded bg-white/10" />
          <div className="mt-3 h-10 rounded-lg border border-white/10 bg-white/[0.03]" />
        </div>
        <div className="col-span-8 space-y-2">
          <div className="flex items-end gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] p-3 h-[76px]">
            <div className="h-4 flex-1 rounded-sm bg-white/10" />
            <div className="h-7 flex-1 rounded-sm bg-white/15" />
            <div className="h-5 flex-1 rounded-sm bg-white/10" />
            <div className={`h-11 flex-1 rounded-sm ${accent.bar}`} />
            <div className="h-9 flex-1 rounded-sm bg-white/20" />
            <div className={`h-12 flex-1 rounded-sm ${accent.bar} opacity-75`} />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <div className="h-4 rounded bg-white/[0.06]" />
            <div className="h-4 rounded bg-white/[0.06]" />
            <div className="h-4 rounded bg-white/[0.06]" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PublicPortfolioPage() {
  const [data, setData] = useState<PublicShowcaseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<ShowcaseFilter>('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<PublicProjectDto | null>(null);

  useEffect(() => {
    fetch('/api/v1/public/showcase', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json: PublicShowcaseDto) => setData(json))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const featured = useMemo(
    () => (data?.projects ?? []).filter((p) => p.isFeatured).slice(0, 6),
    [data]
  );

  const filtered = useMemo(() => {
    const list = data?.projects ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((p) => {
      if (filter === 'FEATURED' && !p.isFeatured) return false;
      if (filter !== 'ALL' && filter !== 'FEATURED' && p.category !== filter) return false;
      if (!q) return true;
      return [p.name, p.tagline, p.summary, ...p.tags].join(' ').toLowerCase().includes(q);
    });
  }, [data, filter, search]);

  return (
    <div className="min-h-screen bg-[#060608] text-zinc-100 selection:bg-indigo-500/40">
      {/* Subtle architectural grid background */}
      <div className="pointer-events-none fixed inset-0 bg-[linear-gradient(to_right,rgba(255,255,255,0.028)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.028)_1px,transparent_1px)] bg-[size:48px_48px]" />
      <div className="pointer-events-none fixed inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_60%_50%_at_50%_-10%,rgba(99,102,241,0.22),transparent)]" />

      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#060608]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
              <Layers className="h-4 w-4" />
            </div>
            <span className="text-sm font-semibold tracking-tight text-white">GenioPlay</span>
            <span className="hidden rounded-full border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-zinc-400 sm:inline">
              Product Studio
            </span>
          </div>

          <nav className="flex items-center gap-5 text-xs text-zinc-400">
            <a href="#destaques" className="hidden transition hover:text-white sm:inline">Destaques</a>
            <a href="#catalogo" className="hidden transition hover:text-white sm:inline">Catálogo</a>
            <a href="#engenharia" className="hidden transition hover:text-white sm:inline">Engenharia</a>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 font-medium text-zinc-100 transition hover:border-white/30 hover:bg-white/10"
            >
              <Lock className="h-3 w-3 text-indigo-400" />
              Área Restrita
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative">
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-5 pb-16 pt-20 sm:pt-28">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/[0.07] px-3.5 py-1 text-xs font-medium text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
              {data?.stats.activeProjects ?? '18'} sistemas operando em produção
            </div>

            <h1 className="text-4xl font-semibold tracking-tight text-white sm:text-6xl sm:leading-[1.08]">
              Engenharia de produto que{' '}
              <span className="bg-gradient-to-b from-white via-zinc-200 to-zinc-500 bg-clip-text text-transparent">
                escala em produção
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-400">
              SaaS multi-tenant, marketplaces em tempo real, plataformas educacionais e aplicativos — projetados, construídos e operados de ponta a ponta sob o ecossistema GenioPlay.
            </p>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#destaques"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
              >
                Ver plataformas
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="#engenharia"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.03] px-6 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-white/25 hover:bg-white/[0.07]"
              >
                Stack & Arquitetura
                <ChevronRight className="h-4 w-4 text-zinc-400" />
              </a>
            </div>
          </div>

          {/* Metrics Strip */}
          <div className="mx-auto mt-16 grid max-w-4xl grid-cols-2 divide-y divide-white/[0.07] overflow-hidden rounded-2xl border border-white/10 bg-[#0b0b0f]/80 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
            {[
              { label: 'Plataformas ativas', value: `${data?.stats.activeProjects ?? '18'}` },
              { label: 'Produtos em destaque', value: `${data?.stats.featuredProjects ?? '7'}` },
              { label: 'Verticais atendidos', value: `${data?.stats.categoriesCount ?? '3'}` },
              { label: 'Tecnologias em prod', value: `${data?.stats.technologiesCount ?? '12'}+` }
            ].map((m) => (
              <div key={m.label} className="px-6 py-5 text-center">
                <div className="text-2xl font-semibold tracking-tight text-white">{m.value}</div>
                <div className="mt-1 text-xs text-zinc-500">{m.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Bento Grid */}
        {!loading && featured.length > 0 && (
          <section id="destaques" className="mx-auto max-w-6xl px-5 py-14">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-widest text-indigo-400">
                  Casos em destaque
                </p>
                <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                  Principais produtos no ar
                </h2>
              </div>
              <a href="#catalogo" className="hidden text-xs font-medium text-zinc-400 hover:text-white sm:inline-flex sm:items-center sm:gap-1">
                Ver catálogo completo <ChevronRight className="h-3.5 w-3.5" />
              </a>
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((p, idx) => {
                const accent = ACCENTS[p.category];
                const isHeroCard = idx === 0;
                return (
                  <article
                    key={p.slug}
                    onClick={() => setSelected(p)}
                    className={`group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/10 bg-[#0b0b0f] p-5 transition duration-200 hover:border-white/25 hover:bg-[#101016] ${
                      isHeroCard ? 'md:col-span-2' : ''
                    }`}
                  >
                    <BrowserPreview project={p} />

                    <div className="mt-5 flex flex-1 flex-col">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${accent.chip}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} />
                          {PRODUCT_CATEGORY_LABELS[p.category]}
                        </span>
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 text-xs font-medium text-zinc-400 transition group-hover:text-white"
                        >
                          Acessar <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>

                      <h3 className="mt-3 text-xl font-semibold tracking-tight text-white">
                        {p.name}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                        {p.tagline}
                      </p>

                      <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                        {p.tags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-0.5 text-[10px] font-medium text-zinc-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Full Catalog */}
        <section id="catalogo" className="mx-auto max-w-6xl px-5 py-14">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                Catálogo vivo
              </p>
              <h2 className="mt-1 text-2xl font-semibold tracking-tight text-white">
                Todas as plataformas ativas
              </h2>
            </div>

            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar projeto ou stack..."
                className="w-full rounded-full border border-white/10 bg-[#0b0b0f] py-2 pl-9 pr-4 text-xs text-zinc-100 outline-none transition focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="mb-6 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  filter === f.key
                    ? 'border-white bg-white text-zinc-950'
                    : 'border-white/10 bg-[#0b0b0f] text-zinc-400 hover:border-white/25 hover:text-zinc-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-32 animate-pulse rounded-xl border border-white/5 bg-[#0b0b0f]" />
              ))}
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((p) => (
                <div
                  key={p.slug}
                  onClick={() => setSelected(p)}
                  className="group flex cursor-pointer flex-col justify-between rounded-xl border border-white/[0.08] bg-[#0b0b0f] p-4 transition hover:border-white/20 hover:bg-[#101016]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-white group-hover:text-indigo-300">
                        {p.name}
                      </h3>
                      <span className="h-2 w-2 rounded-full bg-emerald-400" title="Online" />
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{p.tagline}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="font-mono text-[10px] text-zinc-500">
                      {p.url.replace(/^https?:\/\//, '')}
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-zinc-500 transition group-hover:text-white" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Engineering Stack */}
        <section id="engenharia" className="border-t border-white/[0.07] bg-[#09090d]">
          <div className="mx-auto max-w-6xl px-5 py-16">
            <div className="mb-10 max-w-2xl">
              <p className="text-xs font-medium uppercase tracking-widest text-indigo-400">
                Padrão de Engenharia
              </p>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Arquitetura modular, segura e observável
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  icon: Globe,
                  title: 'Interface & Web',
                  desc: 'Next.js 15 App Router, React 19, TypeScript strict e Design Systems responsivos.'
                },
                {
                  icon: Cpu,
                  title: 'APIs & Domínio',
                  desc: 'NestJS modular (DDD), Node.js, Django/Python, Java e comunicação em tempo real.'
                },
                {
                  icon: Database,
                  title: 'Dados & Integridade',
                  desc: 'PostgreSQL isolado por produto, Prisma ORM, Redis e contabilidade em partidas dobradas.'
                },
                {
                  icon: Shield,
                  title: 'Segurança & Cloud',
                  desc: 'TLS automático, cookies HttpOnly, cofre AES-256-GCM e auditoria imutável hash-chain.'
                }
              ].map((card) => (
                <div key={card.title} className="rounded-2xl border border-white/10 bg-[#0b0b0f] p-5">
                  <div className="mb-4 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-indigo-300">
                    <card.icon className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold text-white">{card.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">{card.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/[0.07] py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 text-xs text-zinc-500">
          <span>© {new Date().getFullYear()} GenioPlay · Todos os direitos reservados</span>
          <span className="inline-flex items-center gap-1.5 text-zinc-400">
            <Activity className="h-3.5 w-3.5 text-emerald-400" />
            Monitoramento contínuo ativo
          </span>
        </div>
      </footer>

      {/* Case Study Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-[#0e0e13] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="mb-5 flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wider text-indigo-300">
                    {PRODUCT_CATEGORY_LABELS[selected.category]}
                  </span>
                  <h3 className="mt-1 text-2xl font-semibold tracking-tight text-white">
                    {selected.name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <BrowserPreview project={selected} />

              <p className="mt-5 text-sm leading-relaxed text-zinc-300">{selected.summary}</p>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {selected.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-zinc-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 bg-black/30 px-6 py-4">
              <span className="font-mono text-[11px] text-zinc-500">
                {selected.url.replace(/^https?:\/\//, '')}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-full border border-white/10 px-4 py-1.5 text-xs text-zinc-300 hover:bg-white/5"
                >
                  Fechar
                </button>
                <a
                  href={selected.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                >
                  Visitar plataforma <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
