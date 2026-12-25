'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { KeyRound } from 'lucide-react';
import { apiFetch } from '@/lib/api';

export default function FirstAccessPage() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (newPassword.length < 10) {
      setError('A senha deve ter pelo menos 10 caracteres.');
      return;
    }
    if (newPassword !== confirm) {
      setError('As senhas não coincidem.');
      return;
    }
    setLoading(true);
    try {
      await apiFetch('/auth/first-access-password', {
        method: 'POST',
        body: JSON.stringify({ newPassword })
      });
      router.replace('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao atualizar senha.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center bg-obsidian p-6">
      <div className="pointer-events-none absolute h-[520px] w-[520px] rounded-full bg-amber-500/10 blur-3xl" />
      <div className="relative w-full max-w-md rounded-2xl border border-white/10 bg-panel/95 p-8 shadow-2xl">
        <div className="mb-6 flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
            <KeyRound className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">Primeiro Acesso</h1>
            <p className="text-xs text-zinc-400">Defina sua senha definitiva para continuar</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">
              Nova senha (mín. 10 caracteres)
            </label>
            <input
              type="password"
              required
              minLength={10}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-zinc-400">
              Confirmar nova senha
            </label>
            <input
              type="password"
              required
              minLength={10}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-zinc-950 px-3.5 py-2.5 text-sm text-white outline-none focus:border-indigo-500"
            />
          </div>

          {error && (
            <div className="rounded-lg border border-red-500/35 bg-red-500/10 px-3 py-2 text-xs text-red-200">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
          >
            {loading ? 'Salvando...' : 'Salvar Nova Senha e Entrar'}
          </button>
        </form>
      </div>
    </main>
  );
}
