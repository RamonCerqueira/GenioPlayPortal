'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutGrid,
  Terminal,
  Server,
  Wallet,
  CalendarDays,
  ShieldAlert,
  Globe,
  LogOut,
  Menu,
  X,
  Command
} from 'lucide-react';
import { apiFetch } from '@/lib/api';
import { ThemeToggleButton, usePortalTheme } from './ThemeToggle';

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
      ,{ href: '/admin/subscriptions', label: 'Assinaturas', icon: CalendarDays, exact: false }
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
  const { theme, toggleTheme } = usePortalTheme('admin', 'dark');

  async function handleLogout() {
    await apiFetch('/auth/logout', { method: 'POST' }).catch(() => {});
    router.replace('/login');
  }

  const sidebarContent = (
    <div className="flex h-full flex-col bg-surface">
      {/* Brand */}
      <div className="flex h-14 items-center justify-between border-b border-line px-4">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <div className="leading-none">
            <div className="text-[13px] font-bold tracking-tight text-ink">GenioPlay</div>
            <div className="mt-0.5 font-mono text-[9px] uppercase tracking-wider text-subtle">
              Control Plane
            </div>
          </div>
        </Link>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded p-1 text-muted hover:text-ink lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Quick Command */}
      {onOpenCommand && (
        <div className="px-3 pt-3">
          <button
            onClick={onOpenCommand}
            className="flex w-full items-center justify-between rounded-lg border border-line bg-elevated px-2.5 py-1.5 text-xs text-muted transition hover:border-line-strong hover:text-ink"
          >
            <span className="inline-flex items-center gap-1.5">
              <Command className="h-3.5 w-3.5" /> Buscar...
            </span>
            <kbd className="rounded bg-surface px-1 font-mono text-[10px] text-subtle">Ctrl K</kbd>
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <div className="mb-1.5 px-2.5 font-mono text-[10px] font-medium uppercase tracking-widest text-subtle">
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
                        ? 'bg-accent text-accent-ink'
                        : 'text-muted hover:bg-elevated hover:text-ink'
                    }`}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom */}
      <div className="space-y-1 border-t border-line p-3">
        <div className="mb-2 flex items-center justify-between rounded-lg border border-line bg-elevated px-2.5 py-2">
          <div className="min-w-0">
            <div className="truncate font-mono text-[10px] text-emerald-500">153.75.244.238</div>
            <div className="truncate text-[11px] text-muted">{userLabel || 'Admin Master'}</div>
          </div>
          <span className="h-2 w-2 flex-shrink-0 rounded-full bg-emerald-500" />
        </div>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-muted transition hover:bg-elevated hover:text-ink"
        >
          <Globe className="h-3.5 w-3.5" />
          Vitrine Pública ↗
        </Link>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs text-red-500 transition hover:bg-red-500/10"
        >
          <LogOut className="h-3.5 w-3.5" />
          Encerrar Sessão
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-canvas text-ink">
      {/* Desktop Sidebar */}
      <aside className="hidden w-60 flex-shrink-0 border-r border-line lg:block">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 border-r border-line shadow-2xl">{sidebarContent}</div>
          <div className="flex-1 bg-black/60 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-line bg-canvas/90 px-4 backdrop-blur-md sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg border border-line p-1.5 text-muted hover:text-ink lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate text-sm font-bold tracking-tight text-ink">{title}</h1>
              {subtitle && <p className="truncate text-[11px] text-subtle">{subtitle}</p>}
            </div>
          </div>
          <div className="flex flex-shrink-0 items-center gap-2">
            <ThemeToggleButton theme={theme} onToggle={toggleTheme} compact />
            {actions}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
