'use client';

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ShieldAlert, KeyRound, ScrollText } from 'lucide-react';
import type { AuditLogDto, CredentialSource, RiskLevel } from '@genioplay/shared-types';
import { apiFetch, ApiError } from '@/lib/api';
import { RiskBadge } from '@/components/Badges';

interface HygieneItem {
  id: string;
  productSlug: string;
  productName: string;
  roleLabel: string;
  loginIdentifier: string | null;
  source: CredentialSource;
  riskLevel: RiskLevel;
  note: string | null;
}

export default function SecurityPage() {
  const router = useRouter();
  const [hygiene, setHygiene] = useState<HygieneItem[]>([]);
  const [logs, setLogs] = useState<AuditLogDto[]>([]);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const [hRes, lRes] = await Promise.all([
          apiFetch<{ items: HygieneItem[] }>('/vault/hygiene'),
          apiFetch<{ logs: AuditLogDto[] }>('/audit/logs?limit=40')
        ]);
        setHygiene(hRes.items);
        setLogs(lRes.logs);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          router.replace('/login');
        }
      }
    })();
  }, [router]);

  async function handleChangePassword(e: FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await apiFetch('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword })
      });
      setMsg('Senha alterada. Redirecionando para login...');
      setTimeout(() => router.replace('/login'), 1200);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Erro ao alterar senha.');
    }
  }

  return (
    <div className="min-h-screen bg-obsidian px-5 py-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex items-center gap-3">
          <Link
            href="/admin"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-panel text-zinc-300 hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white">Segurança, Higiene & Auditoria</h1>
            <p className="text-xs text-zinc-400">
              Monitoramento de risco de credenciais, troca da senha mestra e logs hash-chain imutáveis
            </p>
          </div>
        </div>

        {/* Higiene */}
        <section className="rounded-xl border border-white/10 bg-panel p-5">
          <div className="mb-3 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-400" />
            <h2 className="text-sm font-semibold text-white">
              Relatório de Higiene do Cofre ({hygiene.length} pendências)
            </h2>
          </div>
          {hygiene.length === 0 ? (
            <p className="text-xs text-emerald-400">Nenhuma credencial de risco encontrada.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-[10px] uppercase text-zinc-400">
                  <tr>
                    <th className="py-2 pr-3">Projeto</th>
                    <th className="py-2 pr-3">Perfil</th>
                    <th className="py-2 pr-3">Login</th>
                    <th className="py-2 pr-3">Origem</th>
                    <th className="py-2 pr-3">Risco</th>
                    <th className="py-2 text-right">Ação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {hygiene.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2 pr-3 font-medium text-white">{item.productName}</td>
                      <td className="py-2 pr-3 text-zinc-300">{item.roleLabel}</td>
                      <td className="py-2 pr-3 font-mono text-zinc-400">{item.loginIdentifier || '-'}</td>
                      <td className="py-2 pr-3 uppercase text-indigo-300">{item.source}</td>
                      <td className="py-2 pr-3"><RiskBadge risk={item.riskLevel} /></td>
                      <td className="py-2 text-right">
                        <Link href={`/projects/${item.productSlug}`} className="text-indigo-400 hover:underline">
                          Rotacionar →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Trocar senha */}
        <section className="rounded-xl border border-white/10 bg-panel p-5">
          <div className="mb-3 flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-indigo-400" />
            <h2 className="text-sm font-semibold text-white">Alterar Senha Mestra do Portal</h2>
          </div>
          <form onSubmit={handleChangePassword} className="flex flex-wrap items-end gap-3">
            <div className="min-w-[200px] flex-1">
              <label className="mb-1 block text-xs text-zinc-400">Senha atual</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
              />
            </div>
            <div className="min-w-[200px] flex-1">
              <label className="mb-1 block text-xs text-zinc-400">Nova senha (mín. 10 chars)</label>
              <input
                type="password"
                required
                minLength={10}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-lg border border-white/10 bg-zinc-950 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
              />
            </div>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-500"
            >
              Atualizar Senha
            </button>
          </form>
          {msg && <p className="mt-2 text-xs text-zinc-300">{msg}</p>}
        </section>

        {/* Auditoria */}
        <section className="rounded-xl border border-white/10 bg-panel p-5">
          <div className="mb-3 flex items-center gap-2">
            <ScrollText className="h-4 w-4 text-emerald-400" />
            <h2 className="text-sm font-semibold text-white">Logs de Auditoria (Hash-Chain)</h2>
          </div>
          {logs.length === 0 ? (
            <p className="text-xs italic text-zinc-500">Nenhum evento registrado ainda.</p>
          ) : (
            <div className="space-y-1.5 text-xs">
              {logs.map((l) => (
                <div key={l.id} className="flex flex-wrap items-center justify-between gap-2 rounded border border-white/5 bg-zinc-950/60 px-3 py-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-indigo-300">
                      {l.action}
                    </span>
                    <span className="text-zinc-300">{l.actorEmail || 'system'}</span>
                    <span className="font-mono text-[10px] text-zinc-500">#{l.entryHash.slice(0, 10)}</span>
                  </div>
                  <span className="text-zinc-500">{new Date(l.createdAt).toLocaleString('pt-BR')}</span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
