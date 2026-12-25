'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutGrid,
  Terminal,
  Server,
  Wallet,
  ShieldAlert,
  Globe,
  LogOut,
  Menu,
  X,
  Layers,
  Command
} from 'lucide-react';
import { apiFetch } from '@/lib/api';

interface AdminShellProps {
  title: string;
  subtitle?: string;
  userLabel?: string;
  actions?: React.ReactNode;
  onOpenCommand?: () => void;
  children: React.ReactNode;
}

const NAV_GROUPS = [
  {
    label: 'Operação',
    items: [
      { href: '/admin', label: 'Projetos', icon: LayoutGrid, exact: true },
      { href: '/admin/logs', label: 'Logs & Erros', icon: Terminal, exact: false },
      { href: '/admin/infra', label: 'Infra & VPS', icon: Server, exact: false }
    ]
  },
  {
    label: 'Negócio',
    items: [
      { href: '/admin/finance', label: 'Financeiro', icon: Wallet, exact: false }
    ]
  },
  {
    label: 'Governança',
    items: [
      { href: '/security', label: 'Segurança & Cofre', icon: ShieldAlert, exact: false }
    ]
  }
];

export function AdminShell({
  title,
  subtitle,
  userLabel,
  actions,
  onOpenCommand,
  children
}: AdminShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    router.replace('/login');
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#08080b]">
      {/* Brand */}
      <div className="flex h-14 items-center justify-between border-b border-white/[0.06] px-4">
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-indigo-400/30 bg-indigo-500/15 text-indigo-300">
            <Layers className="h-4 w-4" />
          </div>
          <div className="leading-none">
            <div className="text-[13px] font-semibold tracking-tight text-white">GenioPlay</div>
            <div className="mt-0.5 text-[10px] font-medium text-zinc-500">Control Plane</div>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded p-1 text-zinc-500 hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Quick Command */}
      {onOpenCommand && (
        <div className="px-3 pt-3">
          <button
            onClick={onOpenCommand}
            className="flex w-full items-center justify-between rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5 text-xs text-zinc-400 transition hover:border-white/15 hover:text-zinc-200"
          >
            <span className="inline-flex items-center gap-1.5">
              <Command className="h-3.5 w-3.5" /> Buscar...
            </span>
            <kbd className="rounded bg-white/[0.06] px-1 text-[10px] text-zinc-500">Ctrl K</kbd>
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="mb-1.5 px-2.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-600">
              {group.label}
            </div>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition ${
                      active
                        ? 'bg-indigo-500/15 text-indigo-200 ring-1 ring-inset ring-indigo-500/25'
                        : 'text-zinc-400 hover:bg-white/[0.04] hover:text-zinc-100'
                    }`}
                  >
                    <item.icon className={`h-4 w-4 ${active ? 'text-indigo-400' : 'text-zinc-500'}`} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="space-y-1 border-t border-white/[0.06] p-3">
        <div className="mb-2 flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
          <div className="min-w-0">
            <div className="truncate font-mono text-[10px] text-emerald-400">153.75.244.238</div>
            <div className="truncate text-[11px] text-zinc-400">{userLabel || 'Admin Master'}</div>
          </div>
          <span className="h-2 w-2 flex-shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]" />
        </div>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
        >
          <Globe className="h-3.5 w-3.5 text-emerald-400" />
          Vitrine Pública ↗
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-red-400 transition hover:bg-red-500/10"
        >
          <LogOut className="h-3.5 w-3.5" />
          Encerrar Sessão
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#060608] text-zinc-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 flex-shrink-0 border-r border-white/[0.06] lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 border-r border-white/10 shadow-2xl">{sidebarContent}</div>
          <div className="flex-1 bg-black/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#060608]/85 px-4 backdrop-blur-xl sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-white/10 p-1.5 text-zinc-400 hover:text-white lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-semibold tracking-tight text-white">{title}</h1>
              {subtitle && <p className="truncate text-[11px] text-zinc-500">{subtitle}</p>}
            </div>
          </div>
          {actions && <div className="flex flex-shrink-0 items-center gap-2">{actions}</div>}
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
