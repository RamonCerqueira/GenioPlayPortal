import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'GenioPlay Control Plane — Área Restrita',
  description: 'Portal administrativo unificado do ecossistema GenioPlay',
  robots: { index: false, follow: false }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <body className="min-h-screen bg-obsidian text-zinc-100 antialiased">{children}</body>
    </html>
  );
}
