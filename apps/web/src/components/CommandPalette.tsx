'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, ExternalLink, Shield, LayoutDashboard, Server, Globe } from 'lucide-react';
import type { ProductDto } from '@genioplay/shared-types';

export function CommandPalette({
  open,
  onClose,
  products
}: {
  open: boolean;
  onClose: () => void;
  products: ProductDto[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) setQuery('');
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products.slice(0, 10);
    return products
      .filter((p) =>
        [p.name, p.slug, p.primaryUrl, p.primaryDatabase, p.primaryRuntime, p.primaryPort]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 12);
  }, [products, query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-24 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-white/15 bg-panel shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
          <Search className="h-4 w-4 text-zinc-400" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ir para projeto, segurança, ou abrir painel admin..."
            className="w-full bg-transparent text-sm text-zinc-100 placeholder-zinc-500 outline-none"
          />
          <kbd className="rounded border border-white/15 px-1.5 py-0.5 text-[10px] text-zinc-400">
            ESC
          </kbd>
        </div>

        <div className="max-h-96 overflow-y-auto p-2">
          <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Navegação rápida
          </div>
          <button
            onClick={() => {
              router.push('/admin');
              onClose();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-zinc-200 hover:bg-white/5"
          >
            <LayoutDashboard className="h-4 w-4 text-indigo-400" />
            <span>Painel Administrativo (/admin)</span>
          </button>
          <button
            onClick={() => {
              router.push('/admin/infra');
              onClose();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-zinc-200 hover:bg-white/5"
          >
            <Server className="h-4 w-4 text-sky-400" />
            <span>Infraestrutura VPS & Auto-Discovery</span>
          </button>
          <button
            onClick={() => {
              router.push('/');
              onClose();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-zinc-200 hover:bg-white/5"
          >
            <Globe className="h-4 w-4 text-emerald-400" />
            <span>Vitrine Pública / Portfólio (/)</span>
          </button>
          <button
            onClick={() => {
              router.push('/security');
              onClose();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-zinc-200 hover:bg-white/5"
          >
            <Shield className="h-4 w-4 text-emerald-400" />
            <span>Segurança, Higiene do Cofre & Auditoria</span>
          </button>

          <div className="mt-2 px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
            Projetos ({filtered.length})
          </div>
          {filtered.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-white/5"
            >
              <button
                onClick={() => {
                  router.push(`/projects/${p.slug}`);
                  onClose();
                }}
                className="flex flex-1 flex-col text-left"
              >
                <span className="text-sm font-medium text-zinc-100">{p.name}</span>
                <span className="text-xs text-zinc-500">
                  {p.primaryUrl || p.primaryRuntime || p.slug}
                </span>
              </button>
              {p.primaryAdminUrl && (
                <a
                  href={p.primaryAdminUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-white/10 px-2 py-1 text-[11px] text-indigo-300 hover:bg-indigo-500/10"
                >
                  Admin <ExternalLink className="h-3 w-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
