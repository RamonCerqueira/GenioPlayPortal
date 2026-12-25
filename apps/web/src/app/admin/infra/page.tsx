'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, Radar, Server, Database, Lock, AlertTriangle } from 'lucide-react';
import type { VpsTelemetryDto } from '@genioplay/shared-types';
import { apiFetch, ApiError } from '@/lib/api';

interface DiscoverySettings {
  autoPublishDiscovered: boolean;
  ignoredDomains: string[];
}

export default function InfraPage() {
  const router = useRouter();
  const [telemetry, setTelemetry] = useState<VpsTelemetryDto | null>(null);
  const [settings, setSettings] = useState<DiscoverySettings | null>(null);
  const [notifStatus, setNotifStatus] = useState<{ evolution: { configured: boolean }; telegram: { configured: boolean } } | null>(null);
  const [scanning, setScanning] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function load() {
    try {
      const [t, s, n] = await Promise.all([
        apiFetch<VpsTelemetryDto>('/discovery/telemetry'),
        apiFetch<DiscoverySettings>('/discovery/settings'),
        apiFetch<{ evolution: { configured: boolean }; telegram: { configured: boolean } }>('/notifications/status')
      ]);
      setTelemetry(t);
      setSettings(s);
      setNotifStatus(n);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace('/login');
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleScan() {
    setScanning(true);
    setMsg(null);
    try {
      const res = await apiFetch<{ discovered: Array<{ domain: string }>; updatedSslCount: number }>(
        '/discovery/scan',
        { method: 'POST' }
      );
      setMsg(
        res.discovered.length > 0
          ? `${res.discovered.length} novo(s) projeto(s) descoberto(s): ${res.discovered.map((d) => d.domain).join(', ')} · ${res.updatedSslCount} SSL atualizado(s).`
          : `Varredura concluída: nenhum novo projeto encontrado · ${res.updatedSslCount} SSL atualizado(s).`
      );
      load();
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Erro ao escanear VPS.');
    } finally {
      setScanning(false);
    }
  }

  async function toggleAutoPublish() {
    if (!settings) return;
    const next = !settings.autoPublishDiscovered;
    const updated = await apiFetch<DiscoverySettings>('/discovery/settings', {
      method: 'PUT',
      body: JSON.stringify({ autoPublishDiscovered: next })
    });
    setSettings(updated);
    setMsg(`Auto-publicação na vitrine ${next ? 'ativada' : 'desativada'}.`);
  }

  return (
    <div className="min-h-screen bg-obsidian px-5 py-6">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-panel text-zinc-300 hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white">Infraestrutura VPS & Auto-Discovery</h1>
              <p className="text-xs text-zinc-400">
                {telemetry ? `${telemetry.hostname} · Uptime ${telemetry.uptimeText} · Load ${telemetry.loadAvg}` : 'Carregando telemetria...'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={load}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-panel px-3 py-2 text-xs text-zinc-200 hover:bg-white/10"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Atualizar
            </button>
            <button
              onClick={handleScan}
              disabled={scanning}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-500 disabled:opacity-50"
            >
              <Radar className={`h-3.5 w-3.5 ${scanning ? 'animate-spin' : ''}`} />
              {scanning ? 'Escaneando...' : 'Escanear VPS Agora'}
            </button>
          </div>
        </div>

        {msg && (
          <div className="rounded-lg border border-indigo-500/35 bg-indigo-500/10 px-4 py-2.5 text-xs text-indigo-200">
            {msg}
          </div>
        )}

        {/* Política Auto-Discovery */}
        {settings && (
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-panel p-4">
            <div>
              <h2 className="text-sm font-semibold text-white">Auto-publicação na Vitrine Pública (/)</h2>
              <p className="text-xs text-zinc-400">
                Novos sites descobertos no Nginx sempre entram no /admin. Ative para exibi-los automaticamente também no portfólio público quando tiverem HTTPS.
              </p>
            </div>
            <button
              onClick={toggleAutoPublish}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                settings.autoPublishDiscovered
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                  : 'bg-zinc-800 text-zinc-300 border border-white/10'
              }`}
            >
              {settings.autoPublishDiscovered ? 'ON · Auto-publicar' : 'OFF · Aprovação manual'}
            </button>
          </section>
        )}

        {/* Alertas: Evolution API + Telegram Bot */}
        {notifStatus && (
          <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 bg-panel p-4">
            <div className="space-y-1">
              <h2 className="text-sm font-semibold text-white">Canais de Alerta (Evolution API & Telegram Bot)</h2>
              <div className="flex flex-wrap gap-3 text-xs">
                <span className={notifStatus.evolution.configured ? 'text-emerald-400' : 'text-zinc-500'}>
                  WhatsApp (Evolution): {notifStatus.evolution.configured ? 'Configurado' : 'Pendente (.env)'}
                </span>
                <span className={notifStatus.telegram.configured ? 'text-emerald-400' : 'text-zinc-500'}>
                  Telegram Bot: {notifStatus.telegram.configured ? 'Configurado' : 'Pendente (.env)'}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={async () => {
                  const res = await apiFetch<{ results: Array<{ channel: string; sent: boolean; reason?: string }> }>('/notifications/test', { method: 'POST' });
                  setMsg(res.results.map((r) => `${r.channel}: ${r.sent ? 'enviado' : r.reason}`).join(' | '));
                }}
                className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/10"
              >
                Testar Alertas
              </button>
              <button
                onClick={async () => {
                  const res = await apiFetch<{ results: Array<{ channel: string; sent: boolean; reason?: string }> }>('/notifications/digest', { method: 'POST' });
                  setMsg(res.results.map((r) => `${r.channel}: ${r.sent ? 'enviado' : r.reason}`).join(' | '));
                }}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-500"
              >
                Enviar Digest
              </button>
            </div>
          </section>
        )}

        {/* Recursos */}
        {telemetry && (
          <section className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 bg-panel p-4">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Memória RAM</span>
                <span className="font-mono text-white">{telemetry.memory.percent}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-800">
                <div className="h-full bg-indigo-500" style={{ width: `${Math.min(telemetry.memory.percent, 100)}%` }} />
              </div>
              <div className="mt-2 text-xs text-zinc-500">
                {telemetry.memory.usedMb} MB / {telemetry.memory.totalMb} MB
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-panel p-4">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Disco (/)</span>
                <span className={`font-mono ${telemetry.disk.percent >= 75 ? 'text-amber-400' : 'text-white'}`}>
                  {telemetry.disk.percent}%
                </span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-800">
                <div
                  className={`h-full ${telemetry.disk.percent >= 75 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                  style={{ width: `${Math.min(telemetry.disk.percent, 100)}%` }}
                />
              </div>
              <div className="mt-2 text-xs text-zinc-500">
                {telemetry.disk.usedGb} GB / {telemetry.disk.totalGb} GB ({telemetry.disk.availGb} GB livres)
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-panel p-4">
              <div className="flex items-center justify-between text-xs text-zinc-400">
                <span>Swap</span>
                <span className="font-mono text-white">{telemetry.swap.percent}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-zinc-800">
                <div className="h-full bg-sky-500" style={{ width: `${Math.min(telemetry.swap.percent, 100)}%` }} />
              </div>
              <div className="mt-2 text-xs text-zinc-500">
                {telemetry.swap.usedMb} MB / {telemetry.swap.totalMb} MB
              </div>
            </div>
          </section>
        )}

        {/* Processos */}
        {telemetry && (
          <section className="rounded-xl border border-white/10 bg-panel p-5">
            <div className="mb-3 flex items-center gap-2">
              <Server className="h-4 w-4 text-indigo-400" />
              <h2 className="text-sm font-semibold text-white">
                Processos & Containers ({telemetry.processes.length})
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/10 text-[10px] uppercase text-zinc-400">
                  <tr>
                    <th className="py-2 pr-3">Nome</th>
                    <th className="py-2 pr-3">Gerenciador</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">RAM</th>
                    <th className="py-2">Restarts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {telemetry.processes.map((p) => (
                    <tr key={`${p.manager}-${p.name}`}>
                      <td className="py-2 pr-3 font-mono text-zinc-200">{p.name}</td>
                      <td className="py-2 pr-3 text-zinc-400">{p.manager}</td>
                      <td className="py-2 pr-3">
                        <span className={p.status.toLowerCase().includes('online') || p.status.toLowerCase().includes('up') ? 'text-emerald-400' : 'text-red-400'}>
                          {p.status}
                        </span>
                      </td>
                      <td className="py-2 pr-3 font-mono text-zinc-300">{p.memoryMb != null ? `${p.memoryMb} MB` : '-'}</td>
                      <td className="py-2 font-mono">
                        {p.restarts != null ? (
                          <span className={p.restarts > 50 ? 'inline-flex items-center gap-1 text-amber-400' : 'text-zinc-300'}>
                            {p.restarts > 50 && <AlertTriangle className="h-3 w-3" />}
                            {p.restarts}
                          </span>
                        ) : '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* SSL & Bancos */}
        {telemetry && (
          <div className="grid gap-4 lg:grid-cols-2">
            <section className="rounded-xl border border-white/10 bg-panel p-5">
              <div className="mb-3 flex items-center gap-2">
                <Lock className="h-4 w-4 text-emerald-400" />
                <h2 className="text-sm font-semibold text-white">Certificados SSL ({telemetry.sslCerts.length})</h2>
              </div>
              <div className="max-h-72 space-y-1.5 overflow-y-auto text-xs">
                {telemetry.sslCerts.map((c) => (
                  <div key={c.domain} className="flex items-center justify-between rounded border border-white/5 bg-zinc-950/60 px-3 py-2">
                    <span className="font-mono text-zinc-200">{c.domain}</span>
                    <span className={`font-semibold ${c.daysLeft < 14 ? 'text-red-400' : c.daysLeft < 30 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {c.daysLeft} dias
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-white/10 bg-panel p-5">
              <div className="mb-3 flex items-center gap-2">
                <Database className="h-4 w-4 text-sky-400" />
                <h2 className="text-sm font-semibold text-white">Bancos PostgreSQL ({telemetry.databases.length})</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                {telemetry.databases.map((db) => (
                  <span key={db} className="rounded-lg border border-white/10 bg-zinc-950 px-2.5 py-1 font-mono text-xs text-zinc-300">
                    {db}
                  </span>
                ))}
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
