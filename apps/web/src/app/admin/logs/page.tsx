'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, RefreshCw, AlertTriangle, Terminal, Bell, Search } from 'lucide-react';
import { apiFetch, ApiError } from '@/lib/api';

interface AppSummary {
  name: string;
  status: string;
  restarts: number;
  memoryMb: number | null;
  errorCount: number;
  criticalMatches: number;
  lastError: string | null;
}

interface LogEntry {
  stream: 'err' | 'out';
  level: 'ERROR' | 'WARN' | 'INFO';
  text: string;
}

export default function LogsPage() {
  const router = useRouter();
  const [apps, setApps] = useState<AppSummary[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [stream, setStream] = useState<'both' | 'err' | 'out'>('err');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadSummary() {
    try {
      const res = await apiFetch<{ apps: AppSummary[] }>('/discovery/logs/summary');
      setApps(res.apps);
      if (!selected && res.apps[0]) setSelected(res.apps[0].name);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace('/login');
    }
  }

  async function loadLogs(appName: string, st: 'both' | 'err' | 'out') {
    setLoading(true);
    try {
      const res = await apiFetch<{ entries: LogEntry[] }>(
        `/discovery/logs/${encodeURIComponent(appName)}?stream=${st}&lines=150`
      );
      setEntries(res.entries);
    } catch {
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSummary();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selected) loadLogs(selected, stream);
  }, [selected, stream]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => e.text.toLowerCase().includes(q));
  }, [entries, search]);

  async function sendAlert() {
    if (!selected) return;
    const latestErrors = entries
      .filter((e) => e.level === 'ERROR')
      .slice(-5)
      .map((e) => e.text)
      .join('\n');
    const snippet = latestErrors || entries.slice(-5).map((e) => e.text).join('\n') || 'Sem detalhes';
    const res = await apiFetch<{ results: Array<{ channel: string; sent: boolean; reason?: string }> }>(
      '/notifications/alert-error',
      {
        method: 'POST',
        body: JSON.stringify({ appName: selected, snippet })
      }
    );
    setMsg(res.results.map((r) => `${r.channel}: ${r.sent ? 'enviado' : r.reason}`).join(' | '));
  }

  const totalCritical = apps.reduce((a, b) => a + b.criticalMatches, 0);

  return (
    <div className="min-h-screen bg-obsidian px-5 py-6">
      <div className="mx-auto max-w-7xl space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/admin"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-panel text-zinc-300 hover:bg-white/10"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div>
              <h1 className="text-xl font-bold text-white">Logs PM2 & Monitor de Erros</h1>
              <p className="text-xs text-zinc-400">
                {apps.length} processos monitorados ·{' '}
                <span className={totalCritical > 0 ? 'text-red-400 font-semibold' : 'text-emerald-400'}>
                  {totalCritical} linhas de erro detectadas
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                loadSummary();
                if (selected) loadLogs(selected, stream);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-panel px-3 py-2 text-xs text-zinc-200 hover:bg-white/10"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Atualizar
            </button>
            <button
              onClick={sendAlert}
              disabled={!selected}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600/90 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50"
            >
              <Bell className="h-3.5 w-3.5" /> Enviar Alerta (WhatsApp / Telegram)
            </button>
          </div>
        </div>

        {msg && (
          <div className="rounded-lg border border-indigo-500/35 bg-indigo-500/10 px-4 py-2 text-xs text-indigo-200">
            {msg}
          </div>
        )}

        <div className="grid gap-4 lg:grid-cols-12">
          {/* App list */}
          <aside className="space-y-2 lg:col-span-4">
            <div className="max-h-[70vh] space-y-2 overflow-y-auto pr-1">
              {apps.map((app) => {
                const active = selected === app.name;
                return (
                  <button
                    key={app.name}
                    onClick={() => setSelected(app.name)}
                    className={`w-full rounded-xl border p-3 text-left transition ${
                      active
                        ? 'border-indigo-500/60 bg-indigo-500/10'
                        : 'border-white/10 bg-panel hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-xs font-semibold text-white">{app.name}</span>
                      {app.criticalMatches > 0 ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-semibold text-red-300">
                          <AlertTriangle className="h-3 w-3" /> {app.criticalMatches}
                        </span>
                      ) : (
                        <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-300">
                          OK
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-[11px] text-zinc-500">
                      <span>{app.status}</span>
                      <span>{app.restarts} restarts</span>
                      {app.memoryMb != null && <span>{app.memoryMb} MB</span>}
                    </div>
                    {app.lastError && (
                      <p className="mt-1.5 truncate font-mono text-[10px] text-red-300/80">
                        {app.lastError}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Terminal */}
          <section className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-zinc-950 lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-panel px-4 py-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Terminal className="h-4 w-4 text-emerald-400" />
                <span className="font-mono">{selected || 'selecione um processo'}</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filtrar erro..."
                    className="rounded-lg border border-white/10 bg-zinc-950 py-1 pl-8 pr-2.5 text-xs text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex rounded-lg border border-white/10 bg-zinc-950 p-0.5 text-[11px]">
                  {(['err', 'both', 'out'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setStream(s)}
                      className={`rounded px-2 py-0.5 uppercase ${
                        stream === s ? 'bg-white/15 text-white' : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="h-[62vh] overflow-auto p-4 font-mono text-[11.5px] leading-relaxed">
              {filtered.length === 0 ? (
                <p className="text-zinc-500">Nenhuma linha encontrada neste stream.</p>
              ) : (
                filtered.map((entry, idx) => (
                  <div
                    key={idx}
                    className={`border-b border-white/[0.03] py-1 break-all ${
                      entry.level === 'ERROR'
                        ? 'text-red-300'
                        : entry.level === 'WARN'
                          ? 'text-amber-300'
                          : 'text-zinc-300'
                    }`}
                  >
                    <span className="mr-2 text-[10px] opacity-50">[{entry.stream}]</span>
                    {entry.text}
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
