'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check, Globe, Lock, Search, X } from 'lucide-react';
import {
  SHOWCASE_CATALOG,
  VERTICALS,
  type ShowcaseMeta,
  type VerticalKey
} from '@/data/showcaseCatalog';
import {
  getLocalizedProject,
  LOCALE_OPTIONS,
  UI_COPY,
  type Locale
} from '@/data/i18n';

type FilterKey = 'ALL' | 'FEATURED' | VerticalKey;

const VERTICAL_FILTER_KEYS: Array<{ key: VerticalKey; dot: string }> = [
  { key: 'COMERCIO_GESTAO', dot: 'bg-emerald-400' },
  { key: 'GASTRONOMIA_EVENTOS', dot: 'bg-orange-400' },
  { key: 'MARKETPLACES', dot: 'bg-emerald-400' },
  { key: 'IA_PRODUTIVIDADE', dot: 'bg-violet-400' },
  { key: 'EDUCACAO_GOV', dot: 'bg-violet-400' },
  { key: 'LOGISTICA_RH', dot: 'bg-orange-400' },
  { key: 'PETS_SOCIAL', dot: 'bg-violet-400' }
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

// Verified HTTP 200 OK deployments on Vercel.
const VERIFIED_VERCEL_PROJECTS: Array<{ name: string; url: string }> = [
  { name: 'Studio Flávia Ganem', url: 'https://studioflaviaganem.vercel.app' },
  { name: 'RH Gestor', url: 'https://rh-gestor.vercel.app' },
  { name: 'Clínica Médica', url: 'https://clinica-medica-indol.vercel.app' },
  { name: 'FonoSystem', url: 'https://fono-system.vercel.app' },
  { name: 'Planvita', url: 'https://planvita.vercel.app' },
  { name: 'Odonto', url: 'https://odonto-psi.vercel.app' },
  { name: 'Procon', url: 'https://procon-three.vercel.app' },
  { name: 'Vallory', url: 'https://vallory.vercel.app' },
  { name: 'Conectar', url: 'https://conectar-landingpage.vercel.app' },
  { name: 'SoftLine Requisitos', url: 'https://softline-requisitos.vercel.app' },
  { name: 'SoftChecklist', url: 'https://softchecklist.vercel.app' },
  { name: 'RFID', url: 'https://rfid-two.vercel.app' },
  { name: 'Farmácia Viva Salvador', url: 'https://farmaciavivasalvador.vercel.app' },
  { name: 'Call SaaS', url: 'https://call-me-kappa.vercel.app' },
  { name: 'FotoCheck', url: 'https://fotocheck-virid.vercel.app' },
  { name: 'Diretriz Arquitetura', url: 'https://arquitetura-beige.vercel.app' },
  { name: 'Fotógrafos', url: 'https://fotografos-beta.vercel.app' },
  { name: 'R-Learning', url: 'https://learning-xi-eight.vercel.app' },
  { name: 'SoftDownload', url: 'https://soft-download.vercel.app' },
  { name: 'Beija-Flor', url: 'https://beijaflor.vercel.app' },
  { name: 'Cédric Said', url: 'https://cidercsaid.vercel.app' },
  { name: 'Senac Landing', url: 'https://senac-landing.vercel.app' }
];

const GITHUB_REPOS_COUNT = 78;

const HTML_LANG_MAP: Record<Locale, string> = {
  pt: 'pt-BR',
  en: 'en',
  es: 'es',
  zh: 'zh-CN'
};

function ProjectScreenshot({
  project,
  verticalLabel,
  altText,
  className = ''
}: {
  project: ShowcaseMeta;
  verticalLabel: string;
  altText: string;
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
            {verticalLabel}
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
      alt={altText}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover object-center ${className}`}
    />
  );
}

function LanguageSwitcher({
  locale,
  onChange
}: {
  locale: Locale;
  onChange: (next: Locale) => void;
}) {
  return (
    <div
      className="inline-flex items-center gap-0.5 rounded-lg border border-white/15 bg-black/40 p-0.5 backdrop-blur-md"
      role="group"
      aria-label="Language selector"
    >
      <Globe className="ml-1.5 mr-0.5 hidden h-3 w-3 text-zinc-400 sm:block" />
      {LOCALE_OPTIONS.map((opt) => {
        const active = locale === opt.code;
        return (
          <button
            key={opt.code}
            type="button"
            onClick={() => onChange(opt.code)}
            title={opt.label}
            className={`rounded-md px-2 py-1 font-mono text-[10px] font-semibold transition ${
              active
                ? 'bg-white text-zinc-950 shadow-sm'
                : 'text-zinc-400 hover:bg-white/10 hover:text-white'
            }`}
          >
            {opt.short}
          </button>
        );
      })}
    </div>
  );
}

export default function PublicPortfolioPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [locale, setLocale] = useState<Locale>('pt');
  const [filter, setFilter] = useState<FilterKey>('ALL');
  const [search, setSearch] = useState('');
  const [selectedSlug, setSelectedSlug] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    if (videoRef.current) {
      videoRef.current.playbackRate = 0.72;
    }
    try {
      const saved = window.localStorage.getItem('gp_locale') as Locale | null;
      if (saved && ['pt', 'en', 'es', 'zh'].includes(saved)) {
        setLocale(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = HTML_LANG_MAP[locale];
    document.title = UI_COPY[locale].metaTitle;
    try {
      window.localStorage.setItem('gp_locale', locale);
    } catch {
      // ignore storage errors
    }
  }, [locale]);

  const t = UI_COPY[locale];

  const localizedCatalog = useMemo(
    () => SHOWCASE_CATALOG.map((p) => getLocalizedProject(p, locale)),
    [locale]
  );

  const selected = useMemo(
    () => (selectedSlug ? localizedCatalog.find((p) => p.slug === selectedSlug) ?? null : null),
    [localizedCatalog, selectedSlug]
  );

  const filterOptions = useMemo<Array<{ key: FilterKey; label: string; dot?: string }>>(
    () => [
      { key: 'ALL', label: t.catalog.all },
      { key: 'FEATURED', label: t.catalog.flagships },
      ...VERTICAL_FILTER_KEYS.map((v) => ({
        key: v.key,
        label: t.verticals[v.key],
        dot: v.dot
      }))
    ],
    [t]
  );

  const featured = useMemo(
    () => localizedCatalog.filter((p) => p.featured).sort((a, b) => a.order - b.order),
    [localizedCatalog]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return localizedCatalog
      .filter((p) => {
        if (filter === 'FEATURED' && !p.featured) return false;
        if (filter !== 'ALL' && filter !== 'FEATURED' && p.vertical !== filter) return false;
        if (!q) return true;
        return [p.name, p.tagline, p.summary, p.audience, t.verticals[p.vertical], ...p.tags, ...p.features]
          .join(' ')
          .toLowerCase()
          .includes(q);
      })
      .sort((a, b) => a.order - b.order);
  }, [localizedCatalog, filter, search, t]);

  return (
    <div className="min-h-screen bg-[#0c0d10] text-zinc-100">
      {/* Header */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-[#0c0d10]/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
          <Link href="/" className="flex flex-shrink-0 items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
            <span className="text-sm font-bold tracking-tight text-white">GenioPlay</span>
            <span className="hidden font-mono text-[10px] uppercase tracking-widest text-zinc-500 lg:inline">
              {t.nav.brandSub}
            </span>
          </Link>

          <nav className="flex items-center gap-3 sm:gap-5">
            <a href="#carros-chefe" className="hidden text-xs font-medium text-zinc-300 hover:text-white md:inline">
              {t.nav.featured}
            </a>
            <a href="#catalogo" className="hidden text-xs font-medium text-zinc-300 hover:text-white md:inline">
              {t.nav.catalog}
            </a>
            <a href="#sobre" className="hidden text-xs font-medium text-zinc-300 hover:text-white lg:inline">
              {t.nav.creator}
            </a>
            <a href="#stack" className="hidden text-xs font-medium text-zinc-300 hover:text-white lg:inline">
              {t.nav.stack}
            </a>

            <LanguageSwitcher locale={locale} onChange={setLocale} />

            <Link
              href="/login"
              className="inline-flex flex-shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200 sm:px-3.5"
            >
              <Lock className="h-3 w-3" />
              <span className="hidden sm:inline">{t.nav.restrictedArea}</span>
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
              {t.hero.badge(SHOWCASE_CATALOG.length)}
            </p>

            <h1 className="text-4xl font-bold tracking-[-0.035em] text-white sm:text-6xl sm:leading-[1.04]">
              {t.hero.titlePart1}
              <span className="text-emerald-400">{t.hero.titleHighlight1}</span>
              {t.hero.titlePart2}
              <span className="text-orange-400">{t.hero.titleHighlight2}</span>
              {t.hero.titlePart3}
              <span className="text-violet-400">{t.hero.titleHighlight3}</span>
              {t.hero.titleEnd}
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-zinc-300">
              {t.hero.subtitle}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#carros-chefe"
                className="inline-flex items-center gap-2 rounded-lg bg-white px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-zinc-200"
              >
                {t.hero.ctaPrimary} <ArrowUpRight className="h-4 w-4" />
              </a>
              <a
                href="#catalogo"
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-black/35 px-6 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:bg-white/10"
              >
                {t.hero.ctaSecondary(SHOWCASE_CATALOG.length)}
              </a>
            </div>
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-5 sm:px-8">
        {/* Flagship Products */}
        <section id="carros-chefe" className="border-b border-white/10 py-20">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-orange-400">
                {t.featured.eyebrow}
              </p>
              <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                {t.featured.title}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-zinc-400">{t.featured.subtitle}</p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => {
              const v = VERTICALS[p.vertical];
              const verticalLabel = t.verticals[p.vertical];
              return (
                <article
                  key={p.slug}
                  onClick={() => setSelectedSlug(p.slug)}
                  className={`group flex cursor-pointer flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#12141a] transition-all duration-200 hover:-translate-y-1 hover:shadow-2xl hover:shadow-black/40 ${v.border}`}
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden border-b border-white/10 bg-[#090a0d]">
                    <ProjectScreenshot
                      project={p}
                      verticalLabel={verticalLabel}
                      altText={t.catalog.coverAlt(p.name)}
                      className="transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                    <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/70 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300 backdrop-blur-md">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      {t.featured.live}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${v.text}`}>
                      {verticalLabel}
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
                      <span className="font-mono text-[10px] text-zinc-500">
                        {t.featured.viewDetails}
                      </span>
                      <a
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white hover:text-zinc-950"
                      >
                        {t.featured.visit} <ArrowUpRight className="h-3.5 w-3.5" />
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
                {t.catalog.eyebrow}
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {t.catalog.title}
              </h2>
            </div>

            <div className="relative w-full max-w-xs">
              <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.catalog.searchPlaceholder}
                className="w-full rounded-lg border border-white/10 bg-[#12141a] py-2 pl-9 pr-3 text-xs text-white placeholder-zinc-500 outline-none focus:border-white/40"
              />
            </div>
          </div>

          <div className="mb-7 flex flex-wrap gap-2">
            {filterOptions.map((f) => (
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
              const verticalLabel = t.verticals[p.vertical];
              return (
                <article
                  key={p.slug}
                  onClick={() => setSelectedSlug(p.slug)}
                  className={`group flex cursor-pointer flex-col overflow-hidden rounded-xl border border-white/10 bg-[#12141a] transition hover:border-white/25 ${v.border}`}
                >
                  <div className="relative aspect-[16/9] overflow-hidden border-b border-white/10 bg-[#090a0d]">
                    <ProjectScreenshot
                      project={p}
                      verticalLabel={verticalLabel}
                      altText={t.catalog.coverAlt(p.name)}
                      className="transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <span className={`font-mono text-[10px] font-semibold uppercase tracking-wider ${v.text}`}>
                      {verticalLabel}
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
                        {t.catalog.open} <ArrowUpRight className="h-3.5 w-3.5" />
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
                {t.creator.eyebrow}
              </p>
              <h2 className="mt-1.5 text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Ramon Cerqueira
              </h2>
              <p className="mt-1 text-sm font-medium text-zinc-300">{t.creator.roleLine}</p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <a
                href="https://github.com/RamonCerqueira"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-4 py-2 text-xs font-medium text-white transition hover:bg-white/10"
              >
                {t.creator.github} <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="https://ramoncerqueira.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-zinc-950 transition hover:bg-zinc-200"
              >
                {t.creator.vercelPortfolio} <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Bio & Experience */}
            <div className="space-y-5 lg:col-span-7">
              <p className="text-sm leading-relaxed text-zinc-300">{t.creator.bio}</p>

              <div className="rounded-2xl border border-white/10 bg-[#12141a] p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      Soft Line Sistemas / Soft Line Consultoria
                    </h3>
                    <p className="text-xs text-zinc-400">{t.creator.experienceRole}</p>
                  </div>
                  <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300">
                    {t.creator.currentBadge}
                  </span>
                </div>
                <ul className="mt-3.5 space-y-1.5 text-xs text-zinc-300">
                  {t.creator.experienceBullets.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-emerald-400" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#12141a] p-5">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-orange-400">
                  {t.creator.corporateTitle}
                </h3>
                <div className="flex flex-wrap gap-2">
                  {VERIFIED_VERCEL_PROJECTS.map((proj) => (
                    <a
                      key={proj.url}
                      href={proj.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-200 transition hover:border-orange-400/40 hover:text-white"
                    >
                      {proj.name} <ArrowUpRight className="h-3 w-3 text-zinc-500" />
                    </a>
                  ))}
                </div>
                <p className="mt-3 font-mono text-[10px] text-zinc-500">
                  {t.creator.corporateNote(GITHUB_REPOS_COUNT)}
                </p>
              </div>
            </div>

            {/* Education & Skills */}
            <div className="space-y-5 lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-[#12141a] p-5">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-violet-400">
                  {t.creator.educationTitle}
                </h3>
                <div className="space-y-3 text-xs">
                  {t.creator.education.map((edu, idx) => (
                    <div key={edu.degree} className={idx > 0 ? 'border-t border-white/10 pt-3' : ''}>
                      <div className="font-semibold text-white">{edu.degree}</div>
                      <div className="text-zinc-400">{edu.school}</div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#12141a] p-5">
                <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                  {t.creator.skillsTitle}
                </h3>
                <dl className="space-y-2.5 text-xs">
                  {t.creator.skills.map((skill) => (
                    <div key={skill.label}>
                      <dt className="font-mono text-[10px] uppercase text-zinc-500">
                        {skill.label}
                      </dt>
                      <dd className="mt-0.5 text-zinc-200">{skill.value}</dd>
                    </div>
                  ))}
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
                {t.stack.eyebrow}
              </p>
              <h2 className="mt-1 text-2xl font-bold tracking-tight text-white">
                {t.stack.title}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">{t.stack.subtitle}</p>
            </div>
            <div className="grid gap-8 sm:grid-cols-2 md:col-span-8">
              {t.stack.items.map((s) => (
                <div key={s.title} className={`border-t-2 pt-4 ${s.color}`}>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    {s.title}
                  </div>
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
            © {new Date().getFullYear()} GenioPlay · {t.footer.creditPrefix}{' '}
            <a href="#sobre" className="font-medium text-zinc-200 hover:underline">
              Ramon Cerqueira
            </a>{' '}
            {t.footer.creditRole}
          </span>
          <span className="font-mono">{t.footer.countLabel(SHOWCASE_CATALOG.length)}</span>
        </div>
      </footer>

      {/* Commercial Case Study Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          onClick={() => setSelectedSlug(null)}
        >
          <div
            className="animate-modal-pop max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-[#12141a] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-white/10 bg-[#090a0d]">
              <ProjectScreenshot
                project={selected}
                verticalLabel={t.verticals[selected.vertical]}
                altText={t.catalog.coverAlt(selected.name)}
              />
              <button
                onClick={() => setSelectedSlug(null)}
                aria-label={t.modal.close}
                className="absolute right-4 top-4 rounded-full border border-white/15 bg-black/70 p-2 text-white backdrop-blur-md hover:bg-black"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-7">
              <p className={`font-mono text-[10px] font-semibold uppercase tracking-widest ${VERTICALS[selected.vertical].text}`}>
                {t.verticals[selected.vertical]}
              </p>
              <h3 className="mt-1 text-2xl font-bold tracking-tight text-white">{selected.name}</h3>
              <p className="mt-1.5 text-sm font-medium text-zinc-200">{selected.tagline}</p>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">{selected.summary}</p>

              <div className="mt-5 rounded-xl border border-white/10 bg-white/[0.03] p-4">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  {t.modal.audienceLabel}
                </div>
                <p className="mt-1 text-sm text-zinc-200">{selected.audience}</p>
              </div>

              <div className="mt-5">
                <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  {t.modal.featuresLabel}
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
                {selected.tags.map((tag) => (
                  <span key={tag} className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 font-mono text-[10px] text-zinc-300">
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                <span className="font-mono text-[11px] text-zinc-500">
                  {selected.url.replace(/^https?:\/\//, '')}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedSlug(null)}
                    className="rounded-lg border border-white/10 px-4 py-2 text-xs text-zinc-300 hover:text-white"
                  >
                    {t.modal.close}
                  </button>
                  <a
                    href={selected.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-white px-5 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-200"
                  >
                    {t.modal.visitPlatform} <ArrowUpRight className="h-3.5 w-3.5" />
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
