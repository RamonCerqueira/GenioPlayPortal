'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Lock, Search, X } from 'lucide-react';
import {
  PRODUCT_CATEGORY_LABELS,
  type ProductCategory,
  type PublicProjectDto,
  type PublicShowcaseDto
} from '@genioplay/shared-types';
import { ScrollVideoCanvas } from '@/components/ScrollVideoCanvas';

type ShowcaseFilter = 'ALL' | 'FEATURED' | ProductCategory;

const TOTAL_FRAMES = 150;

const FILTERS: Array<{ key: ShowcaseFilter; label: string; dot?: string }> = [
  { key: 'ALL', label: 'Todos' },
  { key: 'FEATURED', label: 'Destaques' },
  { key: 'SAAS_APPS', label: 'SaaS & Apps', dot: 'bg-emerald-400' },
  { key: 'GASTRONOMIA_SOCIAL', label: 'Gastronomia & Social', dot: 'bg-orange-400' },
  { key: 'EDUCACAO_GOV', label: 'Educação & Gov', dot: 'bg-violet-400' }
];

const CAT_STYLE: Record<ProductCategory, { dot: string; text: string; border: string; hoverBar: string }> = {
  SAAS_APPS: {
    dot: 'bg-emerald-400',
    text: 'text-emerald-400',
    border: 'hover:border-emerald-400/40',
    hoverBar: 'group-hover:border-l-emerald-400'
  },
  GASTRONOMIA_SOCIAL: {
    dot: 'bg-orange-400',
    text: 'text-orange-400',
    border: 'hover:border-orange-400/40',
    hoverBar: 'group-hover:border-l-orange-400'
  },
  EDUCACAO_GOV: {
    dot: 'bg-violet-400',
    text: 'text-violet-400',
    border: 'hover:border-violet-400/40',
    hoverBar: 'group-hover:border-l-violet-400'
  },
  INFRA_AUTOMACAO: {
    dot: 'bg-sky-400',
    text: 'text-sky-400',
    border: 'hover:border-sky-400/40',
    hoverBar: 'group-hover:border-l-sky-400'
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

export default function PublicPortfolioPage() {
  const [data, setData] = useState<PublicShowcaseDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<ShowcaseFilter>('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<PublicProjectDto | null>(null);
  const [scrollPct, setScrollPct] = useState(0);

  const storySectionRef = useRef<HTMLElement | null>(null);
  const storyRef = useRef({ progress: 0, storyProgress: 0 });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    fetch('/api/v1/public/showcase', { cache: 'no-store' })
      .then((r) => r.json())
      .then((json: PublicShowcaseDto) => setData(json))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;
      const docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      storyRef.current.progress = Math.min(1, Math.max(0, scrollY / docHeight));

      if (storySectionRef.current) {
        const rect = storySectionRef.current.getBoundingClientRect();
        const total = Math.max(1, storySectionRef.current.offsetHeight - window.innerHeight);
        const sp = Math.min(1, Math.max(0, -rect.top / total));
        storyRef.current.storyProgress = sp;
        setScrollPct(Math.round(sp * 100));
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const featured = useMemo(() => (data?.projects ?? []).filter((p) => p.isFeatured), [data]);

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
    <div className="relative min-h-screen overflow-x-hidden bg-[#0d0e11] text-zinc-100">
      {/* FULL-SCREEN SCROLL-SCRUBBED CINEMATIC CANVAS (MESMA MECÂNICA DO TRAMPOS) */}
      <ScrollVideoCanvas totalFrames={TOTAL_FRAMES} storyRef={storyRef} />

      {/* Header fixo minimalista */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0d0e11]/65 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]" />
            <span className="text-sm font-bold tracking-tight text-white">GenioPlay</span>
            <span className="hidden font-mono text-[10px] uppercase tracking-widest text-zinc-400 sm:inline">
              / Ecosystem
            </span>
          </Link>

          <nav className="flex items-center gap-5">
            <a href="#experiencia" className="hidden text-xs font-medium text-zinc-300 transition hover:text-white sm:inline">
              Experiência
            </a>
            <a href="#destaques" className="hidden text-xs font-medium text-zinc-300 transition hover:text-white sm:inline">
              Destaques
            </a>
            <a href="#indice" className="hidden text-xs font-medium text-zinc-300 transition hover:text-white sm:inline">
              Índice
            </a>
            <a href="#stack" className="hidden text-xs font-medium text-zinc-300 transition hover:text-white sm:inline">
              Stack
            </a>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
            >
              <Lock className="h-3 w-3" />
              Admin
            </Link>
          </nav>
        </div>
        {/* Progress bar */}
        <div className="h-[1px] w-full bg-white/5">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 via-orange-400 to-violet-400 transition-all duration-100"
            style={{ width: `${scrollPct}%` }}
          />
        </div>
      </header>

      {/* STORYTELLING TRACK OVER FULL-SCREEN SCRUBBED VIDEO */}
      <section
        id="experiencia"
        ref={storySectionRef}
        className="relative z-10"
      >
        {/* Chapter 01: Hero */}
        <div className="flex min-h-screen items-center px-5 pt-20 sm:px-8">
          <div className="mx-auto w-full max-w-6xl">
            <div className="max-w-xl">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-zinc-200 backdrop-blur-md">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                {data?.stats.activeProjects ?? '18'} sistemas operando em produção
              </p>

              <h1 className="text-4xl font-bold tracking-[-0.035em] text-white sm:text-6xl sm:leading-[1.04]">
                Produtos <span className="text-emerald-400">SaaS</span> em produção, experiências{' '}
                <span className="text-orange-400">reais</span> e engenharia que{' '}
                <span className="text-violet-400">escala</span>.
              </h1>

              <p className="mt-6 max-w-md text-base leading-relaxed text-zinc-300">
                Role a página para explorar o núcleo modular da GenioPlay e conhecer cada plataforma no ar.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <a
                  href="#destaques"
                  className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
                >
                  Ver projetos <ArrowUpRight className="h-4 w-4" />
                </a>
                <a
                  href="#indice"
                  className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-black/30 px-5 py-2.5 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/10"
                >
                  Índice completo
                </a>
              </div>

              <div className="mt-14 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-400">
                <ArrowDown className="h-3.5 w-3.5 animate-bounce text-emerald-400" />
                Role para controlar a cena
              </div>
            </div>
          </div>
        </div>

        {/* Chapter 02 */}
        <div className="flex min-h-[90vh] items-center px-5 sm:px-8">
          <div className="mx-auto w-full max-w-6xl">
            <div className="max-w-lg rounded-2xl border border-white/10 bg-[#0d0e11]/55 p-7 backdrop-blur-xl sm:p-9">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-400">
                01 · Arquitetura Modular
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Cada produto desacoplado, isolado e pronto para crescer.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                Front-ends em Next.js, APIs NestJS/Django/Java e bancos PostgreSQL independentes — evitando efeito cascata e mantendo deploy ágil em cada vertical.
              </p>
            </div>
          </div>
        </div>

        {/* Chapter 03 */}
        <div className="flex min-h-[90vh] items-center px-5 sm:px-8">
          <div className="mx-auto w-full max-w-6xl">
            <div className="max-w-lg rounded-2xl border border-white/10 bg-[#0d0e11]/55 p-7 backdrop-blur-xl sm:p-9">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-orange-400">
                02 · Experiências Reais
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Da ideia à operação diária com usuários e clientes ativos.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                Barbearias, bares e eventos, escolas multi-tenant, marketplaces e aplicativos sociais — cada plataforma pensada para uso real em desktop e celular.
              </p>
            </div>
          </div>
        </div>

        {/* Chapter 04 */}
        <div className="flex min-h-[90vh] items-center px-5 sm:px-8">
          <div className="mx-auto w-full max-w-6xl">
            <div className="max-w-lg rounded-2xl border border-white/10 bg-[#0d0e11]/55 p-7 backdrop-blur-xl sm:p-9">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-violet-400">
                03 · Controle & Escala
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Monitoramento contínuo, segurança e governança em um só lugar.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                Auto-discovery de novos serviços na VPS, SSL monitorado, logs unificados, cofre criptografado AES-256-GCM e auditoria imutável.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SOLID GLASS CONTENT OVERLAY (SHOWCASE, INDEX, STACK) */}
      <div className="relative z-20 border-t border-white/10 bg-[#0d0e11]/92 backdrop-blur-2xl">
        <main className="mx-auto max-w-6xl px-5 sm:px-8">
          {/* Metrics */}
          <section className="grid grid-cols-2 gap-y-6 border-b border-white/10 py-12 sm:grid-cols-4 sm:gap-x-8">
            <div>
              <div className="font-mono text-3xl font-semibold text-emerald-400 tabular-nums">
                {data?.stats.activeProjects ?? '18'}
              </div>
              <div className="mt-1 text-xs text-zinc-400">Sistemas ativos</div>
            </div>
            <div>
              <div className="font-mono text-3xl font-semibold text-orange-400 tabular-nums">
                {data?.stats.featuredProjects ?? '7'}
              </div>
              <div className="mt-1 text-xs text-zinc-400">Cases em destaque</div>
            </div>
            <div>
              <div className="font-mono text-3xl font-semibold text-violet-400 tabular-nums">
                {data?.stats.categoriesCount ?? '3'}
              </div>
              <div className="mt-1 text-xs text-zinc-400">Verticais de mercado</div>
            </div>
            <div>
              <div className="font-mono text-3xl font-semibold text-white tabular-nums">
                {data?.stats.technologiesCount ?? '12'}+
              </div>
              <div className="mt-1 text-xs text-zinc-400">Tecnologias em uso</div>
            </div>
          </section>

          {/* Featured */}
          {!loading && featured.length > 0 && (
            <section id="destaques" className="border-b border-white/10 py-16">
              <div className="mb-10">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-orange-400">Seleção</p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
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
                      className={`group flex cursor-pointer flex-col justify-between rounded-2xl border border-white/10 bg-[#13151a] p-7 transition-all duration-200 hover:-translate-y-1 hover:bg-[#171a21] sm:p-8 ${st.border}`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs text-zinc-500">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-wider ${st.text}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                            {PRODUCT_CATEGORY_LABELS[p.category]}
                          </span>
                        </div>
                        <h3 className="mt-5 text-2xl font-bold tracking-tight text-white">{p.name}</h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">{desc}</p>
                      </div>

                      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                        <div className="flex flex-wrap gap-2">
                          {p.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="font-mono text-[10px] text-zinc-500">{tag}</span>
                          ))}
                        </div>
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-mono text-xs font-medium text-white hover:underline"
                        >
                          {host} <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Index */}
          <section id="indice" className="border-b border-white/10 py-16">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-emerald-400">
                  Catálogo Completo
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  Índice de plataformas
                </h2>
              </div>

              <div className="relative w-full max-w-xs">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filtrar por nome ou tecnologia..."
                  className="w-full rounded-lg border border-white/10 bg-[#13151a] py-2 pl-9 pr-3 text-xs text-white placeholder-zinc-500 outline-none focus:border-white/40"
                />
              </div>
            </div>

            <div className="mb-6 flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs font-medium transition ${
                    filter === f.key
                      ? 'border-white bg-white text-zinc-950'
                      : 'border-white/10 bg-[#13151a] text-zinc-400 hover:border-white/25 hover:text-white'
                  }`}
                >
                  {f.dot && <span className={`h-1.5 w-1.5 rounded-full ${f.dot}`} />}
                  {f.label}
                </button>
              ))}
            </div>

            <div className="divide-y divide-white/10 border-y border-white/10">
              {loading ? (
                <div className="py-12 text-center text-sm text-zinc-500">Carregando índice...</div>
              ) : filtered.length === 0 ? (
                <div className="py-12 text-center text-sm text-zinc-500">Nenhum projeto encontrado.</div>
              ) : (
                filtered.map((p) => {
                  const desc = CURATED_COPY[p.slug] || p.tagline;
                  const st = CAT_STYLE[p.category];
                  return (
                    <div
                      key={p.slug}
                      onClick={() => setSelected(p)}
                      className={`group grid cursor-pointer gap-2 border-l-2 border-l-transparent py-4 transition hover:bg-white/[0.03] sm:grid-cols-12 sm:items-center sm:gap-4 sm:px-3 ${st.hoverBar}`}
                    >
                      <div className="sm:col-span-3">
                        <div className="flex items-center gap-2">
                          <span className={`h-1.5 w-1.5 rounded-full ${st.dot}`} />
                          <span className="text-sm font-semibold text-white">{p.name}</span>
                        </div>
                      </div>
                      <div className="text-xs text-zinc-400 sm:col-span-5">{desc}</div>
                      <div className={`font-mono text-[10px] font-medium uppercase tracking-wider sm:col-span-2 ${st.text}`}>
                        {PRODUCT_CATEGORY_LABELS[p.category]}
                      </div>
                      <div className="flex sm:col-span-2 sm:justify-end">
                        <a
                          href={p.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex items-center gap-1 font-mono text-xs font-medium text-white hover:underline"
                        >
                          Abrir <ArrowUpRight className="h-3.5 w-3.5" />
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
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-violet-400">
                  Engenharia
                </p>
                <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">
                  Stack utilizada em produção
                </h2>
              </div>
              <div className="grid gap-8 sm:grid-cols-2 md:col-span-8">
                {[
                  { title: '01 · Interface', items: 'Next.js · React · TypeScript · Tailwind CSS', color: 'border-emerald-400/50' },
                  { title: '02 · Backend & APIs', items: 'NestJS · Node.js · Django · Python · Java', color: 'border-orange-400/50' },
                  { title: '03 · Dados & Realtime', items: 'PostgreSQL · Prisma ORM · Redis · Socket.IO', color: 'border-violet-400/50' },
                  { title: '04 · Operação & Cloud', items: 'Linux VPS · Docker · Nginx · SSL · PM2 · systemd', color: 'border-white/25' }
                ].map((s) => (
                  <div key={s.title} className={`border-t-2 pt-4 ${s.color}`}>
                    <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">{s.title}</div>
                    <div className="mt-2 text-sm font-medium text-white">{s.items}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>

        <footer className="border-t border-white/10 py-8">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 text-xs text-zinc-500 sm:px-8">
            <span>© {new Date().getFullYear()} GenioPlay</span>
            <span className="font-mono">Scroll-driven experience · 150 frames WebP</span>
          </div>
        </footer>
      </div>

      {/* Case Study Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setSelected(null)}
        >
          <div
            className="animate-modal-pop w-full max-w-lg rounded-2xl border border-white/15 bg-[#13151a] p-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={`font-mono text-[10px] font-medium uppercase tracking-widest ${CAT_STYLE[selected.category].text}`}>
                  {PRODUCT_CATEGORY_LABELS[selected.category]}
                </p>
                <h3 className="mt-1 text-2xl font-bold tracking-tight text-white">{selected.name}</h3>
              </div>
              <button onClick={() => setSelected(null)} className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-zinc-300">
              {CURATED_COPY[selected.slug] || selected.summary}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {selected.tags.map((t) => (
                <span key={t} className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[11px] text-zinc-200">
                  {t}
                </span>
              ))}
            </div>
            <div className="mt-7 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="font-mono text-[11px] text-zinc-500">
                {selected.url.replace(/^https?:\/\//, '')}
              </span>
              <div className="flex gap-2">
                <button onClick={() => setSelected(null)} className="rounded-lg border border-white/10 px-3.5 py-1.5 text-xs text-zinc-300 hover:text-white">
                  Fechar
                </button>
                <a
                  href={selected.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                >
                  Visitar site <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
