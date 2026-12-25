import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace']
      },
      colors: {
        canvas: 'var(--bg-canvas)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        line: 'var(--border-line)',
        'line-strong': 'var(--border-strong)',
        ink: 'var(--text-ink)',
        muted: 'var(--text-muted)',
        subtle: 'var(--text-subtle)',
        accent: 'var(--accent)',
        'accent-ink': 'var(--accent-ink)',
        obsidian: 'var(--bg-canvas)',
        panel: 'var(--bg-surface)'
      }
    }
  },
  plugins: []
};

export default config;
