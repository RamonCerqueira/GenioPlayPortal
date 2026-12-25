'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Layers,
  Lock,
  Search,
  Sparkles,
  X,
  Code2,
  Globe,
  CheckCircle2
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
  { key: 'SAAS_APPS', label: 'SaaS / Apps' },
  { key: 'GASTRONOMIA_SOCIAL', label: 'Gastronomia & Social' },
  { key: 'EDUCACAO_GOV', label: 'Educação & Gov' }
];

const CATEGORY_GRADIENT: Record<ProductCategory, string> = {
  SAAS_APPS: 'from-indigo-500/20 via-violet-500/10 to-transparent',
  GASTRONOMIA_SOCIAL: 'from-amber-500/20 via-orange-500/10 to-transparent',
  EDUCACAO_GOV: 'from-emerald-500/20 via-teal-500/10 to-transparent',
  INFRA_AUTOMACAO: 'from-sky-500/20 via-cyan-500/10 to-transparent'
};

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

  const filtered = useMemo(() => {
    const list = data?.projects ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((p) => {
      if (filter === 'FEATURED' && !p.isFeatured) return false;
      if (filter !== 'ALL' && filter !== 'FEATURED' && p.category !== filter) return false;
      if (!q) return true;
      return [p.name, p.tagline, p.summary, ...p.tags]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [data, filter, search]);

  return (
    <div className="min-h-screen bg-obsidian text-zinc-100">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-obsidian/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 to-violet-600 text-white">
              <Layers className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-white">GenioPlay</span>
              <span className="ml-2 hidden text-xs text-zinc-400 sm:inline">
                Ecossistema & Portfólio
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-3">
            <a href="#projetos" className="hidden text-xs text-zinc-400 hover:text-white sm:inline">
              Projetos
            </a>
            <a href="#stacks" className="hidden text-xs text-zinc-400 hover:text-white sm:inline">
              Arquitetura
            </a>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 transition hover:bg-white/10"
            >
              <Lock className="h-3.5 w-3.5 text-indigo-400" />
              Área Restrita
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-white/5">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.18),transparent_65%)]" />
        <div className="relative mx-auto max-w-6xl px-5 py-20 text-center sm:py-24">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 text-xs font-medium text-indigo-200">
            <Sparkles className="h-3.5 w-3.5" />
            Produtos digitais reais em produção
          </div>
          <h1 className="mx-auto max-w-3xl text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Construindo plataformas{' '}
            <span className="bg-gradient-to-r from-indigo-400 to-violet-400 bg-clip-text text-transparent">
              SaaS, Marketplaces & Apps
            </span>{' '}
            de ponta a ponta
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            Portfólio vivo com todos os projetos ativos do ecossistema GenioPlay — do produto e design à arquitetura em nuvem, APIs escaláveis e operação contínua em produção.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#projetos"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:bg-indigo-500"
            >
              Explorar Projetos
              <ArrowUpRight className="h-4 w-4" />
            </a>
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-medium text-zinc-200 transition hover:bg-white/10"
            >
              <Lock className="h-4 w-4" />
              Acesso Administrativo
            </Link>
          </div>

          {/* Live Stats */}
          <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-xl border border-white/10 bg-panel/80 p-4">
              <div className="text-2xl font-bold text-white">{data?.stats.activeProjects ?? '—'}</div>
              <div className="mt-0.5 text-xs text-zinc-400">Projetos ativos</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-panel/80 p-4">
              <div className="text-2xl font-bold text-indigo-300">{data?.stats.featuredProjects ?? '—'}</div>
              <div className="mt-0.5 text-xs text-zinc-400">Destaques</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-panel/80 p-4">
              <div className="text-2xl font-bold text-emerald-400">{data?.stats.categoriesCount ?? '—'}</div>
              <div className="mt-0.5 text-xs text-zinc-400">Verticais</div>
            </div>
            <div className="rounded-xl border border-white/10 bg-panel/80 p-4">
              <div className="text-2xl font-bold text-amber-300">{data?.stats.technologiesCount ?? '—'}+</div>
              <div className="mt-0.5 text-xs text-zinc-400">Tecnologias</div>
            </div>
          </div>
        </div>
      </section>

      {/* Projects */}
      <section id="projetos" className="mx-auto max-w-6xl px-5 py-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white">Projetos em Produção</h2>
            <p className="mt-1 text-sm text-zinc-400">
              Vitrine atualizada automaticamente conforme novos produtos entram no ar.
            </p>
          </div>
          <div className="relative w-full max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome ou tecnologia..."
              className="w-full rounded-lg border border-white/10 bg-panel py-2 pl-9 pr-3 text-sm text-zinc-100 outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="mb-7 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                filter === f.key
                  ? 'border-indigo-500/60 bg-indigo-500/20 text-indigo-200'
                  : 'border-white/10 bg-panel text-zinc-400 hover:border-white/20 hover:text-zinc-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-52 animate-pulse rounded-2xl border border-white/5 bg-panel" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 bg-panel p-12 text-center text-sm text-zinc-400">
            Nenhum projeto encontrado para este filtro.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => (
              <article
                key={p.slug}
                onClick={() => setSelected(p)}
                className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-panel p-5 transition hover:-translate-y-0.5 hover:border-white/20 ${
                  p.isFeatured ? 'border-indigo-500/30' : 'border-white/10'
                }`}
              >
                <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${CATEGORY_GRADIENT[p.category]} opacity-80`} />
                <div className="relative flex flex-1 flex-col">
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-medium text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Ativo
                    </span>
                    {p.isFeatured && (
                      <span className="rounded-full bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-300">
                        Destaque
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-semibold text-white group-hover:text-indigo-200">
                    {p.name}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                    {p.tagline}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {p.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-white/10 bg-zinc-950/60 px-2 py-0.5 text-[10px] text-zinc-300"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto flex items-center justify-between pt-5">
                    <span className="text-[11px] text-zinc-500">
                      {PRODUCT_CATEGORY_LABELS[p.category]}
                    </span>
                    <a
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-600"
                    >
                      Visitar <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Architecture Section */}
      <section id="stacks" className="border-t border-white/5 bg-panel/40">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <div className="mb-8 flex items-center gap-2.5">
            <Code2 className="h-5 w-5 text-indigo-400" />
            <h2 className="text-xl font-bold text-white">Arquitetura & Tecnologias em Produção</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { title: 'Frontend', items: ['Next.js 15', 'React 19', 'TypeScript', 'Tailwind CSS'] },
              { title: 'Backend & APIs', items: ['NestJS', 'Node.js', 'Django / Python', 'Java Spring'] },
              { title: 'Dados & Filas', items: ['PostgreSQL', 'Prisma ORM', 'Redis', 'Socket.IO'] },
              { title: 'Infra & DevOps', items: ['Linux VPS', 'Docker', 'Nginx + SSL', 'PM2 / systemd'] }
            ].map((group) => (
              <div key={group.title} className="rounded-xl border border-white/10 bg-panel p-4">
                <h3 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-indigo-300">
                  {group.title}
                </h3>
                <ul className="space-y-1.5 text-sm text-zinc-300">
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 text-center text-xs text-zinc-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5">
          <span>© {new Date().getFullYear()} GenioPlay · Todos os direitos reservados</span>
          <span className="inline-flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5" /> Ecossistema monitorado em tempo real
          </span>
        </div>
      </footer>

      {/* Case Study Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-white/15 bg-panel p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-medium uppercase tracking-wider text-indigo-300">
                  {PRODUCT_CATEGORY_LABELS[selected.category]}
                </span>
                <h3 className="mt-1 text-2xl font-bold text-white">{selected.name}</h3>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-zinc-300">{selected.summary}</p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {selected.tags.map((t) => (
                <span key={t} className="rounded-md border border-white/10 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-300">
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-6 flex items-center justify-end gap-2 border-t border-white/10 pt-4">
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:bg-white/5"
              >
                Fechar
              </button>
              <a
                href={selected.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500"
              >
                Acessar Plataforma <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
