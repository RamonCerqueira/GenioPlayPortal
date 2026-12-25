'use client';

import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export type PortalTheme = 'light' | 'dark';

export function usePortalTheme(scope: 'showcase' | 'admin', defaultTheme: PortalTheme) {
  const storageKey = `gp-theme-${scope}`;
  const [theme, setTheme] = useState<PortalTheme>(defaultTheme);

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey) as PortalTheme | null;
    const initial: PortalTheme = saved === 'light' || saved === 'dark' ? saved : defaultTheme;
    setTheme(initial);
    document.documentElement.setAttribute('data-theme', initial);
  }, [storageKey, defaultTheme]);

  function toggleTheme() {
    const next: PortalTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    window.localStorage.setItem(storageKey, next);
    document.documentElement.setAttribute('data-theme', next);
  }

  return { theme, toggleTheme };
}

export function ThemeToggleButton({
  theme,
  onToggle,
  compact = false
}: {
  theme: PortalTheme;
  onToggle: () => void;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      title={theme === 'dark' ? 'Mudar para modo claro editorial' : 'Mudar para modo escuro industrial'}
      className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-medium text-muted transition hover:border-line-strong hover:text-ink"
    >
      {theme === 'dark' ? (
        <>
          <Sun className="h-3.5 w-3.5" />
          {!compact && <span className="hidden sm:inline">Claro</span>}
        </>
      ) : (
        <>
          <Moon className="h-3.5 w-3.5" />
          {!compact && <span className="hidden sm:inline">Escuro</span>}
        </>
      )}
    </button>
  );
}
