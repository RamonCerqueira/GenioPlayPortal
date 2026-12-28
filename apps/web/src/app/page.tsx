'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, Lock, Search, X } from 'lucide-react';
import {
  SHOWCASE_CATALOG,
  VERTICALS,
  type ShowcaseMeta,
  type VerticalKey
} from '@/data/showcaseCatalog';

type FilterKey = 'ALL' | 'FEATURED' | VerticalKey;

const FILTER_OPTIONS: Array<{ key: FilterKey; label: string; dot?: string }> = [
  { key: 'ALL', label: 'Todos' },
  { key: 'FEATURED', label: 'Carros-chefe' },
  { key: 'COMERCIO_GESTAO', label: 'Gestão & Comércio', dot: 'bg-emerald-400' },
  { key: 'GASTRONOMIA_EVENTOS', label: 'Gastronomia & Eventos', dot: 'bg-orange-400' },
  { key: 'MARKETPLACES', label: 'Marketplaces', dot: 'bg-emerald-400' },
  { key: 'IA_PRODUTIVIDADE', label: 'IA & Produtividade', dot: 'bg-violet-400' },
  { key: 'EDUCACAO_GOV', label: 'Educação & Gov', dot: 'bg-violet-400' },
  { key: 'LOGISTICA_RH', label: 'Logística & RH', dot: 'bg-orange-400' },
  { key: 'PETS_SOCIAL', label: 'Pets & Social', dot: 'bg-violet-400' }
];

const COVER_MAP: Record<string, string> = {
  meucomercio: '/images/projects/meucomercio.jpg',
  barberpro: '/images/projects/barberpro.jpg',
  pretobar: '/images/projects/pretobar.jpg',
  pirambeira: '/images/projects/pirambeira.jpg',
  meifacil: '/images/projects/meifacil.jpg',
  rag: '/images/projects/rag.jpg',
  trampos: '/images/projects/trampos.webp',
  kandidatu: '/images/projects/kandidatu.jpg',
  deliveryguardian: '/images/projects/deliveryguardian.jpg',
  techfix: '/images/projects/techfix.jpg',
  escolatakir: '/images/projects/escolatakir.jpg',
  matchanimal: '/images/projects/matchanimal.jpg',
  genioplay: '/images/hero-genioplay.jpg',
  validacaocertificado: '/images/hero-frame-2-exploded.jpg',
  proximous: '/images/hero-frame-3-finale.jpg'
};

function ProjectScreenshot({
  project,
  className = ''
}: {
  project: ShowcaseMeta;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const v = VERTICALS[project.vertical];
  const host = project.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
  const src = COVER_MAP[project.slug];

  if (failed || !src) {
    return (
      <div className={`flex h-full w-full flex-col justify-between bg-[#0f1116] p-5 ${className}`}>
        <div className="flex items-center justify-between">
          <span className={`inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider ${v.text}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${v.dot}`} />
            {v.label}
          </span>
        </div>
        <div>
          <div className="text-xl font-bold tracking-tight text-white">{project.name}</div>
          <div className="mt-1 font-mono text-[11px] text-zinc-500">{host}</div>
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`Capa do projeto ${project.name}`}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover object-center ${className}`}
    />
  );
}

export default function PublicPortfolioPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [filter, setFilter] = useState<FilterKey>('ALL');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<ShowcaseMeta | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.72;
    }
  }, []);

  const featured = useMemo(
    () => SHOWCASE_CATALOG.filter((p) => p.featured).sort((a, b) => a.order - b.order),
    []
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return SHOWCASE_CATALOG.filter((p) => {
      if (filter === 'FEATURED' && !p.featured) return false;
      if (filter !== 'ALL' && filter !== 'FEATURED' && p.vertical !== filter) return false;
      if (!q) return true;
      return [p.name, p.tagline, p.summary, p.audience, ...p.tags, ...p.features]
        .join(' ')
        .toLowerCase()
        .includes(q);
    }).sort((a, b) => a.order - b.order);
  }, [filter, search]);

  return (
    <div className="min-h-screen bg-[#0c0d10] text-zinc-100">
      {/* Header */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#0c0d10]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="text-sm font-bold tracking-tight text-white">GenioPlay</span>
            <span className="hidden font-mono text-[10px] uppercase tracking-widest text-zinc-500 sm:inline">
              / Produtos
            </span>
          </Link>

          <nav className="flex items-center gap-5">
            <a href="#carros-chefe" className="hidden text-xs font-medium text-zinc-300 hover:text-white sm:inline">
              Carros-chefe
            </a>
            <a href="#catalogo" className="hidden text-xs font-medium text-zinc-300 hover:text-white sm:inline">
              Catálogo
            </a>
            <a href="#sobre" className="hidden text-xs font-medium text-zinc-300 hover:text-white sm:inline">
              Ramon Cerqueira
            </a>
            <a href="#stack" className="hidden text-xs font-medium text-zinc-300 hover:text-white sm:inline">
              Engenharia
            </a>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
            >
              <Lock className="h-3 w-3" />
              Área Restrita
            </Link>
          </nav>
        </div>
      </header>

      {/* Silky-Smooth 24fps Native Video Hero */}
      <section className="relative flex min-h-[86vh] items-center overflow-hidden border-b border-white/10 pt-16">
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          poster="/images/hero-genioplay.jpg"
          className="absolute inset-0 h-full w-full object-cover object-[70%_center]"
        >
          <source src="/images/hero-frame.mp4" type="video/mp4" />
        </video>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0c0d10]/95 via-[#0c0d10]/65 to-[#0c0d10]/20" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0c0d10] via-transparent to-[#0c0d10]/35" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-5 py-16 sm:px-8">
          <div className="max-w-2xl">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3.5 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-200 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              {SHOWCASE_CATALOG.length} plataformas em produção
            </p>

            <h1 className="text-4xl font-bold tracking-[-0.035em] text-white sm:text-6xl sm:leading-[1.04]">
              Produtos <span className="text-emerald-400">SaaS</span> prontos para vender, experiências{' '}
              <span className="text-orange-400">reais</span> e software que{' '}
              <span className="text-violet-400">escala</span>.
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-300">
              Conheça o ecossistema GenioPlay: sistemas de gestão comercial, barbearias, gastronomia, marketplaces, educação, logística e inteligência artificial operando todos os dias na nuvem.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#carros-chefe"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
              >
                Ver carros-chefe <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="#catalogo"
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-black/35 px-6 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/10"
              >
                Explorar todos ({SHOWCASE_CATALOG.length})
              </a>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Flagship Products with REAL Screenshots */}
        <section id="carros-chefe" className="border-b border-white/10 py-20">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-orange-400">
                Portfólio Comercial
              </p>
              <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Carros-chefe do ecossistema
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-zinc-400">
                Clique em qualquer plataforma para ver para quem serve, principais funcionalidades e acessar o sistema no ar.
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => {
              const v = VERTICALS[p.vertical];
              return (
                <article
                  key={p.slug}
                  onClick={() => setSelected(p)}
                  className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#12141a] transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/40 ${v.border}`}
                >
                  {/* REAL SCREENSHOT */}
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#090a0d]">
                    <ProjectScreenshot
                      project={p}
                      className="transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/70 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300 backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      No ar
                    </span>
                  </div>

                  {/* Commercial Copy */}
                  <div className="flex flex-1 flex-col p-5">
                    <div className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${v.text}`}>
                      {v.label}
                    </div>
                    <h3 className="mt-1.5 text-xl font-bold tracking-tight text-white">
                      {p.name}
                    </h3>
                    <p className="mt-1.5 text-xs font-medium text-zinc-200">{p.tagline}</p>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-zinc-400">
                      {p.summary}
                    </p>

                    <ul className="mt-4 space-y-1.5 border-t border-white/10 pt-3">
                      {p.features.slice(0, 3).map((feat) => (
                        <li key={feat} className="flex items-start gap-2 text-[11px] text-zinc-300">
                          <Check className={`mt-0.5 h-3.5 w-3.5 flex-shrink-0 ${v.text}`} />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-auto flex items-center justify-between pt-5">
                      <span className="font-mono text-[10px] text-zinc-500">Ver detalhes →</span>
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white hover:text-zinc-950"
                      >
                        Visitar <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Full Catalog */}
        <section id="catalogo" className="border-b border-white/10 py-20">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-400">
                Catálogo Completo
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Todas as soluções por segmento
              </h2>
            </div>

            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar produto, segmento ou função..."
                className="w-full rounded-lg border border-white/10 bg-[#12141a] py-2 pl-9 pr-3 text-xs text-white placeholder-zinc-500 outline-none focus:border-white/40"
              />
            </div>
          </div>

          <div className="mb-7 flex flex-wrap gap-2">
            {FILTER_OPTIONS.map((f) => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  filter === f.key
                    ? 'border-white bg-white text-zinc-950'
                    : 'border-white/10 bg-[#12141a] text-zinc-400 hover:border-white/25 hover:text-white'
                }`}
              >
                {f.dot && <span className={`h-1.5 w-1.5 rounded-full ${f.dot}`} />}
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => {
              const v = VERTICALS[p.vertical];
              return (
                <article
                  key={p.slug}
                  onClick={() => setSelected(p)}
                  className={`group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-white/10 bg-[#12141a] transition hover:border-white/25 ${v.border}`}
                >
                  <div className="relative aspect-[16/9] overflow-hidden border-b border-white/10 bg-[#090a0d]">
                    <ProjectScreenshot
                      project={p}
                      className="transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <span className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${v.text}`}>
                      {v.label}
                    </span>
                    <h3 className="mt-1 text-base font-bold text-white">{p.name}</h3>
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-400">{p.tagline}</p>
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <span className="truncate font-mono text-[10px] text-zinc-500">
                        {p.url.replace(/^https?:\/\//, '')}
                      </span>
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-xs font-medium text-white hover:underline"
                      >
                        Abrir <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Creator Profile — Ramon Cerqueira */}
        <section id="sobre" className="border-b border-white/10 py-20">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-emerald-400">
                Criador & Arquitetura
              </p>
              <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Ramon Cerqueira
              </h2>
              <p className="mt-1 text-sm font-medium text-zinc-300">
                Desenvolvedor Senior Fullstack · Salvador, BA
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <a
                href="https://github.com/RamonCerqueira"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white transition hover:bg-white/10"
              >
                GitHub <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://ramoncerqueira.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
              >
                Portfólio Vercel <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Bio & Experience */}
            <div className="space-y-5 lg:col-span-7">
              <p className="text-sm leading-relaxed text-zinc-300">
                Desenvolvedor Senior Fullstack com atuação ponta a ponta em arquitetura, frontend, backend, banco de dados, integrações, publicação e sustentação em produção. Combina visão de produto e UI/UX com engenharia sólida em sistemas web, SaaS, PWAs, APIs e infraestrutura Linux/Windows em VPS.
              </p>

              <div className="rounded-2xl border border-white/10 bg-[#12141a] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Soft Line Sistemas / Soft Line Consultoria
                    </h3>
                    <p className="text-xs text-zinc-400">Desenvolvedor Fullstack · Salvador - BA</p>
                  </div>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                    Atual
                  </span>
                </div>
                <ul className="mt-3.5 space-y-1.5 text-xs text-zinc-300">
                  {[
                    'Evolução e modernização de sistemas empresariais em C#, ASP.NET WebForms e .NET Framework',
                    'Aplicações modernas com React, Next.js, TypeScript, Node.js, NestJS, Python, Django e Flask',
                    'Modelagem e otimização de SQL Server e PostgreSQL (Prisma, Sequelize, Entity Framework)',
                    'Publicação e sustentação em VPS com Nginx, PM2, IIS, SSL, DNS e Linux'
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#12141a] p-5">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-orange-400">
                  Outros projetos corporativos & em destaque
                </h3>
                <div className="flex flex-wrap gap-2">
                  {[
                    { name: 'App Cuida Amor', url: 'https://appcuidaamor.vercel.app' },
                    { name: 'CMM Construtora', url: 'https://cmmconstrutora-steel.vercel.app' },
                    { name: 'Studio Flávia Ganem', url: 'https://studioflaviaganem.vercel.app' },
                    { name: 'S-Care / Care System', url: '' },
                    { name: 'ABASTECER', url: '' },
                    { name: 'Emissão NFe / NFS-e', url: '' }
                  ].map((proj) =>
                    proj.url ? (
                      <a
                        key={proj.name}
                        href={proj.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-200 transition hover:border-orange-400/40 hover:text-white"
                      >
                        {proj.name} <ArrowUpRight className="h-3 w-3 text-zinc-500" />
                      </a>
                    ) : (
                      <span
                        key={proj.name}
                        className="inline-flex items-center rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-300"
                      >
                        {proj.name}
                      </span>
                    )
                  )}
                </div>
                <p className="mt-3 font-mono text-[10px] text-zinc-500">
                  + 31 projetos publicados em produção na Vercel
                </p>
              </div>
            </div>

            {/* Education & Skills */}
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-[#12141a] p-5">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-violet-400">
                  Formação Acadêmica
                </h3>
                <div className="space-y-3 text-xs">
                  <div>
                    <div className="font-semibold text-white">Desenvolvimento Web</div>
                    <div className="text-zinc-400">Anhanguera · Jan/2024 – Jun/2026</div>
                  </div>
                  <div className="border-t border-white/10 pt-3">
                    <div className="font-semibold text-white">CST – Desenvolvedor Full Stack</div>
                    <div className="text-zinc-400">Estácio · Jan/2023 – Dez/2024</div>
                  </div>
                  <div className="border-t border-white/10 pt-3">
                    <div className="font-semibold text-white">Técnico em Informática</div>
                    <div className="text-zinc-400">Fundação Baiana de Engenharia · 2010 – 2012</div>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#12141a] p-5">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  Competências Técnicas
                </h3>
                <dl className="space-y-2.5 text-xs">
                  <div>
                    <dt className="font-mono text-[10px] uppercase text-zinc-500">Frontend & UI</dt>
                    <dd className="mt-0.5 text-zinc-200">React, Next.js, TypeScript, Tailwind CSS, Shadcn/UI, Framer Motion, PWA</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase text-zinc-500">Backend & APIs</dt>
                    <dd className="mt-0.5 text-zinc-200">Node.js, NestJS, Python, Django, DRF, Flask, C#, ASP.NET</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase text-zinc-500">Dados & Mobile</dt>
                    <dd className="mt-0.5 text-zinc-200">SQL Server, PostgreSQL, Prisma, React Native, Expo, Capacitor</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase text-zinc-500">Infra & DevOps</dt>
                    <dd className="mt-0.5 text-zinc-200">Linux, Windows Server, VPS, Nginx, PM2, IIS, SSL/HTTPS, Docker, Git</dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* Stack */}
        <section id="stack" className="py-20">
          <div className="grid gap-10 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-violet-400">
                Engenharia
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">
                Arquitetura pronta para escalar negócios
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                Cada solução é entregue com código moderno, banco isolado, certificado SSL automático e monitoramento contínuo.
              </p>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 md:col-span-8">
              {[
                { title: '01 · Interface & Produto', items: 'Next.js · React · TypeScript · Tailwind CSS', color: 'border-emerald-400/50' },
                { title: '02 · Backend & APIs', items: 'NestJS · Node.js · Django · Python · Java', color: 'border-orange-400/50' },
                { title: '03 · Dados & Tempo Real', items: 'PostgreSQL · Prisma ORM · Redis · Socket.IO', color: 'border-violet-400/50' },
                { title: '04 · Cloud & Operação', items: 'Linux VPS · Docker · Nginx · SSL · PM2 · systemd', color: 'border-white/25' }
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
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 text-xs text-zinc-500 sm:px-8">
          <span>
            © {new Date().getFullYear()} GenioPlay · Idealizado e desenvolvido por{' '}
            <a href="#sobre" className="font-medium text-zinc-200 hover:underline">
              Ramon Cerqueira
            </a>{' '}
            (Desenvolvedor Senior Fullstack)
          </span>
          <span className="font-mono">{SHOWCASE_CATALOG.length} plataformas no ar</span>
        </div>
      </footer>

      {/* Commercial Case Study Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setSelected(null)}
        >
          <div
            className="animate-modal-pop max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#12141a] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-[#090a0d]">
              <ProjectScreenshot project={selected} />
              <button
                onClick={() => setSelected(null)}
                className="absolute right-4 top-4 rounded-full border border-white/15 bg-black/70 p-2 text-white backdrop-blur-md hover:bg-black"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-7">
              <p className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${VERTICALS[selected.vertical].text}`}>
                {VERTICALS[selected.vertical].label}
              </p>
              <h3 className="mt-1 text-2xl font-bold tracking-tight text-white">{selected.name}</h3>
              <p className="mt-1.5 text-sm font-medium text-zinc-200">{selected.tagline}</p>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">{selected.summary}</p>

              <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Para quem serve
                </div>
                <p className="mt-1 text-sm text-zinc-200">{selected.audience}</p>
              </div>

              <div className="mt-5">
                <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  Principais funcionalidades
                </div>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {selected.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs text-zinc-300">
                      <Check className={`mt-0.5 h-3.5 w-3.5 flex-shrink-0 ${VERTICALS[selected.vertical].text}`} />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {selected.tags.map((t) => (
                  <span key={t} className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-zinc-300">
                    {t}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <span className="font-mono text-[11px] text-zinc-500">
                  {selected.url.replace(/^https?:\/\//, '')}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelected(null)}
                    className="rounded-lg border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:text-white"
                  >
                    Fechar
                  </button>
                  <a
                    href={selected.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-5 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                  >
                    Acessar plataforma <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
