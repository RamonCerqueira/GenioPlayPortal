'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Lock, Search, X } from 'lucide-react';
import {
  PRODUCT_CATEGORY_LABELS,
  type ProductCategory,
  type PublicProjectDto,
  type PublicShowcaseDto
} from '@genioplay/shared-types';
import { ThemeToggleButton, usePortalTheme } from '@/components/ThemeToggle';

type ShowcaseFilter = 'ALL' | 'FEATURED' | ProductCategory;

const FILTERS: Array<{ key: ShowcaseFilter; label: string; dot?: string }> = [
  { key: 'ALL', label: 'Todos' },
  { key: 'FEATURED', label: 'Destaques' },
  { key: 'SAAS_APPS', label: 'SaaS & Apps', dot: 'bg-emerald-500' },
  { key: 'GASTRONOMIA_SOCIAL', label: 'Gastronomia & Social', dot: 'bg-orange-500' },
  { key: 'EDUCACAO_GOV', label: 'Educação & Gov', dot: 'bg-violet-500' }
];

const CAT_STYLE: Record<ProductCategory, { dot: string; text: string; border: string; hoverBar: string }> = {
  SAAS_APPS: {
    dot: 'bg-emerald-500',
    text: 'text-emerald-600 dark:text-emerald-400',
    border: 'hover:border-emerald-500/40',
    hoverBar: 'group-hover:border-l-emerald-500'
  },
  GASTRONOMIA_SOCIAL: {
    dot: 'bg-orange-500',
    text: 'text-orange-600 dark:text-orange-400',
    border: 'hover:border-orange-500/40',
    hoverBar: 'group-hover:border-l-orange-500'
  },
  EDUCACAO_GOV: {
    dot: 'bg-violet-500',
    text: 'text-violet-600 dark:text-violet-400',
    border: 'hover:border-violet-500/40',
    hoverBar: 'group-hover:border-l-violet-500'
  },
  INFRA_AUTOMACAO: {
    dot: 'bg-sky-500',
    text: 'text-sky-600 dark:text-sky-400',
    border: 'hover:border-sky-500/40',
    hoverBar: 'group-hover:border-l-sky-500'
  }
};

const CURATED_COPY: Record<string, string> = {
  genioplay: 'Hub central de aprendizado, cursos e gestão administrativa do ecossistema GenioPlay.',
  barberpro: 'Agenda, controle de clientes, comissões e automação via WhatsApp para barbearias.',
  pretobar: 'Aplicativo de experiências, cardápio digital e painel de gestão do Grupo Preto Bar.',
  pirambeira: 'Plataforma social de eventos, promoções, cupons e gestão de público do Pirambeira.',
  meifacil: 'Organização financeira, obrigações e painel simplificado para microempreendedores.',
  trampos: 'Marketplace para conexão entre clientes, prestadores e missões com gestão completa.',
  techfix: 'Buscador e plataforma de conexão com técnicos especializados e gestão de chamados.',
  deliveryguardian: 'Roteirização, acompanhamento de frotas e operação logística de entregas.',
  rag: 'Ambiente operacional de conhecimento e workflows assistidos por IA.',
  richards: 'Área de membros, trilhas de conteúdo e gestão financeira de alunos.',
  kandidatu: 'Sistema web e API de recrutamento e gestão de candidaturas.',
  mgbp: 'Portal institucional com gestão de membros, secretaria e diretoria.',
  celebrate: 'Experiência digital para gestão de convidados, RSVPs e eventos.',
  matchanimal: 'Aplicativo social em tempo real com conexão instantânea via Socket.IO.',
  proximous: 'Plataforma de gestão e relacionamento de proximidade.',
  vitrine: 'Catálogo digital e vitrine de produtos com API dedicada.',
  escolatakir: 'Gestão escolar multi-tenant com controle acadêmico, turmas e documentos.',
  validacaocertificado: 'Portal público para consulta e autenticação de certificados emitidos.'
};

function CountUp({ target, suffix = '' }: { target: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!target) return;
    const duration = 650;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return (
    <>
      {val}
      {suffix}
    </>
  );
}

export default function PublicPortfolioPage() {
  const { theme, toggleTheme } = usePortalTheme('showcase', 'light');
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
    () => (data?.projects ?? []).filter((p) => p.isFeatured),
    [data]
  );

  const filtered = useMemo(() => {
    const list = data?.projects ?? [];
    const q = search.trim().toLowerCase();
    return list.filter((p) => {
      if (filter === 'FEATURED' && !p.isFeatured) return false;
      if (filter !== 'ALL' && filter !== 'FEATURED' && p.category !== filter) return false;
      if (!q) return true;
      const copy = CURATED_COPY[p.slug] || p.tagline;
      return [p.name, copy, ...p.tags].join(' ').toLowerCase().includes(q);
    });
  }, [data, filter, search]);

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-line bg-canvas/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 transition-transform hover:scale-125" />
            <span className="text-sm font-bold tracking-tight text-ink">GenioPlay</span>
            <span className="hidden text-xs text-subtle sm:inline">/ Portfólio</span>
          </div>

          <nav className="flex items-center gap-2.5 sm:gap-4">
            <a href="#destaques" className="hidden text-xs font-medium text-muted transition hover:text-ink sm:inline">
              Destaques
            </a>
            <a href="#indice" className="hidden text-xs font-medium text-muted transition hover:text-ink sm:inline">
              Índice
            </a>
            <a href="#stack" className="hidden text-xs font-medium text-muted transition hover:text-ink sm:inline">
              Stack
            </a>
            <ThemeToggleButton theme={theme} onToggle={toggleTheme} />
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-accent-ink transition hover:-translate-y-0.5 hover:opacity-90"
            >
              <Lock className="h-3 w-3" />
              <span>Admin</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 sm:px-8">
        {/* Cinematic Full-Width Studio Hero (Video + poster fallback) */}
        <section className="border-b border-line pb-14 pt-8 sm:pb-20 sm:pt-10">
          <div className="relative overflow-hidden rounded-3xl border border-line bg-[#181817] shadow-2xl shadow-black/20">
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/images/hero-genioplay.jpg"
              aria-label="GenioPlay — Arquitetura modular de sistemas digitais"
              className="h-[460px] w-full object-cover object-[72%_center] sm:h-[540px] lg:h-[580px]"
            >
              <source src="/images/hero-frame.mp4" type="video/mp4" />
            </video>
            {/* Editorial scrim for guaranteed legibility on the left third */}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0e0e0d]/92 via-[#0e0e0d]/62 to-transparent" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0e0e0d]/65 via-transparent to-transparent" />

            <div className="absolute inset-0 flex flex-col justify-end p-7 sm:justify-center sm:p-12 lg:p-16">
              <div className="max-w-xl">
                <p className="animate-fade-up mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-200 backdrop-blur-md">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  Ecossistema vivo · Brasil
                </p>

                <h1 className="animate-fade-up delay-1 text-3xl font-bold tracking-[-0.035em] text-white sm:text-5xl sm:leading-[1.05]">
                  Produtos <span className="text-emerald-400">SaaS</span> em produção, experiências{' '}
                  <span className="text-orange-400">reais</span> e engenharia que{' '}
                  <span className="text-violet-400">escala</span>.
                </h1>

                <p className="animate-fade-up delay-2 mt-5 max-w-md text-sm leading-relaxed text-zinc-300 sm:text-base">
                  Sistemas multi-tenant, aplicativos de gastronomia, marketplaces e gestão escolar construídos e operados de ponta a ponta.
                </p>

                <div className="animate-fade-up delay-3 mt-7 flex flex-wrap items-center gap-3">
                  <a
                    href="#indice"
                    className="group inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:-translate-y-0.5 hover:bg-zinc-200"
                  >
                    Explorar índice completo
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                  <a
                    href="#destaques"
                    className="inline-flex items-center justify-center rounded-lg border border-white/25 bg-white/10 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-md transition hover:-translate-y-0.5 hover:bg-white/20"
                  >
                    Ver destaques
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Animated editorial metrics */}
          <div className="mt-12 grid grid-cols-2 gap-y-6 border-t border-line pt-8 sm:grid-cols-4 sm:gap-x-8">
            <div>
              <div className="font-mono text-3xl font-semibold tracking-tight text-emerald-600 dark:text-emerald-400 tabular-nums">
                <CountUp target={data?.stats.activeProjects ?? 18} />
              </div>
              <div className="mt-1 text-xs text-muted">Sistemas ativos</div>
            </div>
            <div>
              <div className="font-mono text-3xl font-semibold tracking-tight text-orange-600 dark:text-orange-400 tabular-nums">
                <CountUp target={data?.stats.featuredProjects ?? 7} />
              </div>
              <div className="mt-1 text-xs text-muted">Principais cases</div>
            </div>
            <div>
              <div className="font-mono text-3xl font-semibold tracking-tight text-violet-600 dark:text-violet-400 tabular-nums">
                <CountUp target={data?.stats.categoriesCount ?? 3} />
              </div>
              <div className="mt-1 text-xs text-muted">Verticais de mercado</div>
            </div>
            <div>
              <div className="font-mono text-3xl font-semibold tracking-tight text-ink tabular-nums">
                <CountUp target={data?.stats.technologiesCount ?? 12} suffix="+" />
              </div>
              <div className="mt-1 text-xs text-muted">Tecnologias em uso</div>
            </div>
          </div>
        </section>

        {/* Featured Editorial Cards */}
        {!loading && featured.length > 0 && (
          <section id="destaques" className="border-b border-line py-16">
            <div className="mb-10">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-orange-600 dark:text-orange-400">
                Seleção
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Cases em destaque
              </h2>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {featured.map((p, idx) => {
                const desc = CURATED_COPY[p.slug] || p.tagline;
                const host = p.url.replace(/^https?:\/\//, '');
                const st = CAT_STYLE[p.category];
                return (
                  <article
                    key={p.slug}
                    onClick={() => setSelected(p)}
                    className={`group flex cursor-pointer flex-col justify-between rounded-2xl border border-line bg-surface p-7 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/5 dark:hover:shadow-black/30 sm:p-8 ${st.border}`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs text-subtle">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider ${st.text}`}>
                          <span className={`h-1.5 w-1.5 rounded-full transition-transform group-hover:scale-125 ${st.dot}`} />
                          {PRODUCT_CATEGORY_LABELS[p.category]}
                        </span>
                      </div>

                      <h3 className="mt-5 text-2xl font-bold tracking-tight text-ink">
                        {p.name}
                      </h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted">{desc}</p>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                      <div className="flex flex-wrap gap-2">
                        {p.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="font-mono text-[10px] text-subtle">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 font-mono text-xs font-medium text-ink transition hover:underline"
                      >
                        {host}
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Index Table */}
        <section id="indice" className="border-b border-line py-16">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-emerald-600 dark:text-emerald-400">
                Catálogo Completo
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Índice de plataformas
              </h2>
            </div>

            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-subtle" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtrar por nome ou tecnologia..."
                className="w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-xs text-ink placeholder-subtle outline-none transition focus:border-ink"
              />
            </div>
          </div>

          <div className="mb-6 flex flex-wrap gap-2">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium transition-all duration-150 hover:-translate-y-0.5 ${
                  filter === f.key
                    ? 'border-accent bg-accent text-accent-ink shadow-sm'
                    : 'border-line bg-surface text-muted hover:border-line-strong hover:text-ink'
                }`}
              >
                {f.dot && <span className={`h-1.5 w-1.5 rounded-full ${f.dot}`} />}
                {f.label}
              </button>
            ))}
          </div>

          <div className="divide-y divide-line border-y border-line">
            {loading ? (
              <div className="py-12 text-center text-sm text-subtle">Carregando índice...</div>
            ) : filtered.length === 0 ? (
              <div className="py-12 text-center text-sm text-subtle">Nenhum projeto encontrado.</div>
            ) : (
              filtered.map((p) => {
                const desc = CURATED_COPY[p.slug] || p.tagline;
                const st = CAT_STYLE[p.category];
                return (
                  <div
                    key={p.slug}
                    onClick={() => setSelected(p)}
                    className={`group grid cursor-pointer gap-2 border-l-2 border-l-transparent py-4 transition-all duration-150 hover:bg-elevated/70 sm:grid-cols-12 sm:items-center sm:gap-4 sm:px-3 ${st.hoverBar}`}
                  >
                    <div className="sm:col-span-3">
                      <div className="flex items-center gap-2">
                        <span className={`h-1.5 w-1.5 rounded-full transition-transform group-hover:scale-125 ${st.dot}`} />
                        <span className="text-sm font-semibold text-ink">{p.name}</span>
                      </div>
                    </div>
                    <div className="text-xs text-muted sm:col-span-5">{desc}</div>
                    <div className={`font-mono text-[10px] font-medium uppercase tracking-wider sm:col-span-2 ${st.text}`}>
                      {PRODUCT_CATEGORY_LABELS[p.category]}
                    </div>
                    <div className="flex sm:col-span-2 sm:justify-end">
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 font-mono text-xs font-medium text-ink opacity-80 transition group-hover:opacity-100 hover:underline"
                      >
                        Abrir
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* Stack */}
        <section id="stack" className="py-16">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-violet-600 dark:text-violet-400">
                Engenharia
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-ink">
                Stack utilizada em produção
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Tecnologias maduras escolhidas para entregar velocidade, segurança e manutenção simples.
              </p>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 md:col-span-8">
              {[
                { title: '01 · Interface', items: 'Next.js · React · TypeScript · Tailwind CSS', color: 'border-emerald-500/40' },
                { title: '02 · Backend & APIs', items: 'NestJS · Node.js · Django · Python · Java', color: 'border-orange-500/40' },
                { title: '03 · Dados & Realtime', items: 'PostgreSQL · Prisma ORM · Redis · Socket.IO', color: 'border-violet-500/40' },
                { title: '04 · Operação & Cloud', items: 'Linux VPS · Docker · Nginx · SSL · PM2 · systemd', color: 'border-line-strong' }
              ].map((s) => (
                <div key={s.title} className={`border-t-2 pt-4 transition hover:-translate-y-0.5 ${s.color}`}>
                  <div className="font-mono text-[11px] font-medium uppercase tracking-wider text-subtle">
                    {s.title}
                  </div>
                  <div className="mt-2 text-sm font-medium text-ink">{s.items}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 text-xs text-subtle sm:px-8">
          <span>© {new Date().getFullYear()} GenioPlay</span>
          <span className="font-mono">Portfólio vivo · conectado ao monitoramento</span>
        </div>
      </footer>

      {/* Case Study Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="animate-modal-pop w-full max-w-lg rounded-2xl border border-line bg-surface p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={`font-mono text-[10px] font-medium uppercase tracking-widest ${CAT_STYLE[selected.category].text}`}>
                  {PRODUCT_CATEGORY_LABELS[selected.category]}
                </p>
                <h3 className="mt-1 text-2xl font-bold tracking-tight text-ink">
                  {selected.name}
                </h3>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-muted transition hover:bg-elevated hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-muted">
              {CURATED_COPY[selected.slug] || selected.summary}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              {selected.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-md border border-line bg-elevated px-2.5 py-1 font-mono text-[11px] text-ink"
                >
                  {t}
                </span>
              ))}
            </div>

            <div className="mt-7 flex items-center justify-between border-t border-line pt-4">
              <span className="font-mono text-[11px] text-subtle">
                {selected.url.replace(/^https?:\/\//, '')}
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-lg border border-line px-3.5 py-1.5 text-xs font-medium text-muted transition hover:text-ink"
                >
                  Fechar
                </button>
                <a
                  href={selected.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-1.5 text-xs font-semibold text-accent-ink transition hover:opacity-90"
                >
                  Visitar site
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
