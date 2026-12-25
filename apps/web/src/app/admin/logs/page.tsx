'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw, AlertTriangle, Terminal, Bell, Search } from 'lucide-react';
import { apiFetch, ApiError } from '@/lib/api';
import { AdminShell } from '@/components/AdminShell';

type SourceType = 'PM2' | 'SYSTEMD' | 'DOCKER' | 'JAVA' | 'NGINX';

interface UnifiedSource {
  id: string;
  name: string;
  sourceType: SourceType;
  status: string;
  restarts: number | null;
  memoryMb: number | null;
  criticalMatches: number;
  lastError: string | null;
}

interface LogEntry {
  stream: 'err' | 'out';
  level: 'ERROR' | 'WARN' | 'INFO';
  text: string;
}

const SOURCE_BADGE: Record<SourceType, string> = {
  PM2: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/25',
  JAVA: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
  SYSTEMD: 'bg-sky-500/15 text-sky-300 border-sky-500/25',
  DOCKER: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
  NGINX: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25'
};

export default function UnifiedLogsPage() {
  const router = useRouter();
  const [sources, setSources] = useState<UnifiedSource[]>([]);
  const [typeFilter, setTypeFilter] = useState<'ALL' | SourceType>('ALL');
  const [selected, setSelected] = useState<UnifiedSource | null>(null);
  const [entries, setEntries] = useState<LogEntry[]>([]);
  const [stream, setStream] = useState<'both' | 'err' | 'out'>('both');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function loadSummary() {
    try {
      const res = await apiFetch<{ sources: UnifiedSource[] }>('/discovery/logs/unified/summary');
      setSources(res.sources);
      if (!selected && res.sources[0]) setSelected(res.sources[0]);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) router.replace('/login');
    }
  }

  async function loadLogs(src: UnifiedSource, st: 'both' | 'err' | 'out') {
    setLoading(true);
    try {
      const q = new URLSearchParams({
        sourceType: src.sourceType,
        id: src.id,
        stream: st,
        lines: '150'
      });
      const res = await apiFetch<{ entries: LogEntry[] }>(`/discovery/logs/unified/read?${q.toString()}`);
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

  const filteredSources = useMemo(() => {
    if (typeFilter === 'ALL') return sources;
    return sources.filter((s) => s.sourceType === typeFilter);
  }, [sources, typeFilter]);

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter((e) => e.text.toLowerCase().includes(q));
  }, [entries, search]);

  async function sendAlert() {
    if (!selected) return;
    const latestErrors = entries.filter((e) => e.level === 'ERROR').slice(-5).map((e) => e.text).join('\n');
    const snippet = latestErrors || entries.slice(-5).map((e) => e.text).join('\n') || 'Sem detalhes';
    const res = await apiFetch<{ results: Array<{ channel: string; sent: boolean; reason?: string }> }>(
      '/notifications/alert-error',
      {
        method: 'POST',
        body: JSON.stringify({ appName: `${selected.sourceType}:${selected.name}`, snippet })
      }
    );
    setMsg(res.results.map((r) => `${r.channel}: ${r.sent ? 'enviado' : r.reason}`).join(' | '));
  }

  const totalErrors = sources.reduce((a, b) => a + b.criticalMatches, 0);

  return (
    <AdminShell
      title="Central Unificada de Logs"
      subtitle={`${sources.length} fontes (PM2 · Java · systemd · Docker · Nginx) · ${totalErrors} alertas`}
      actions={
        <>
          <button
            onClick={() => {
              loadSummary();
              if (selected) loadLogs(selected, stream);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-200 hover:bg-white/[0.07]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Atualizar
          </button>
          <button
            onClick={sendAlert}
            disabled={!selected}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600/90 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-500 disabled:opacity-50"
          >
            <Bell className="h-3.5 w-3.5" /> Alertar
          </button>
        </>
      }
    >
      {msg && (
        <div className="mb-4 rounded-lg border border-indigo-500/30 bg-indigo-500/10 px-4 py-2 text-xs text-indigo-200">
          {msg}
        </div>
      )}

      {/* Source type filter pills */}
      <div className="mb-4 flex flex-wrap gap-2">
        {(['ALL', 'JAVA', 'PM2', 'SYSTEMD', 'DOCKER', 'NGINX'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTypeFilter(t)}
            className={`rounded-full border px-3 py-1 text-[11px] font-medium transition ${
              typeFilter === t
                ? 'border-indigo-500/60 bg-indigo-500/20 text-indigo-200'
                : 'border-white/10 bg-[#0d0d11] text-zinc-400 hover:border-white/20 hover:text-zinc-200'
            }`}
          >
            {t === 'ALL' ? 'Todas as fontes' : t}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <aside className="max-h-[72vh] space-y-2 overflow-y-auto pr-1 lg:col-span-4">
          {filteredSources.map((src) => {
            const active = selected?.sourceType === src.sourceType && selected?.id === src.id;
            return (
              <button
                key={`${src.sourceType}-${src.id}`}
                onClick={() => setSelected(src)}
                className={`w-full rounded-xl border p-3 text-left transition ${
                  active
                    ? 'border-indigo-500/50 bg-indigo-500/10'
                    : 'border-white/[0.07] bg-[#0b0b0f] hover:border-white/15'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-semibold text-white">{src.name}</span>
                  {src.criticalMatches > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-red-500/15 px-2 py-0.5 text-[10px] font-semibold text-red-300">
                      <AlertTriangle className="h-3 w-3" /> {src.criticalMatches}
                    </span>
                  ) : (
                    <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-300">OK</span>
                  )}
                </div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] text-zinc-500">
                  <span className={`rounded border px-1.5 py-0.5 font-semibold ${SOURCE_BADGE[src.sourceType]}`}>
                    {src.sourceType}
                  </span>
                  <span>{src.status}</span>
                  {src.restarts != null && (
                    <span className={src.restarts > 50 ? 'text-amber-400 font-semibold' : ''}>
                      {src.restarts} restarts
                    </span>
                  )}
                </div>
                {src.lastError && (
                  <p className="mt-1.5 truncate font-mono text-[10px] text-red-300/80">{src.lastError}</p>
                )}
              </button>
            );
          })}
        </aside>

        <section className="flex flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#08080b] lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#0d0d11] px-4 py-2.5">
            <div className="flex items-center gap-2 text-xs font-medium text-white">
              <Terminal className="h-4 w-4 text-emerald-400" />
              <span className="font-mono">{selected ? `${selected.sourceType} · ${selected.name}` : 'Selecione'}</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-500" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filtrar linhas..."
                  className="rounded-lg border border-white/10 bg-[#060608] py-1 pl-8 pr-2.5 text-xs text-white outline-none focus:border-indigo-500"
                />
              </div>
              {selected?.sourceType === 'PM2' && (
                <div className="flex rounded-lg border border-white/10 bg-[#060608] p-0.5 text-[10px]">
                  {(['err', 'both', 'out'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setStream(s)}
                      className={`rounded px-2 py-0.5 uppercase ${stream === s ? 'bg-white/15 text-white' : 'text-zinc-400'}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
          <div className="h-[64vh] overflow-auto p-4 font-mono text-[11.5px] leading-relaxed">
            {filteredEntries.length === 0 ? (
              <p className="text-zinc-500">Nenhuma linha encontrada.</p>
            ) : (
              filteredEntries.map((entry, idx) => (
                <div
                  key={idx}
                  className={`border-b border-white/[0.025] py-1 break-all ${
                    entry.level === 'ERROR'
                      ? 'text-red-300'
                      : entry.level === 'WARN'
                        ? 'text-amber-300'
                        : 'text-zinc-300'
                  }`}
                >
                  {entry.text}
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
