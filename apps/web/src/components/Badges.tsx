'use client';

import type { RiskLevel, ServiceStatus } from '@genioplay/shared-types';

export function StatusBadge({
  status,
  httpCode
}: {
  status: ServiceStatus;
  httpCode?: number | null;
}) {
  const styles: Record<ServiceStatus, string> = {
    ONLINE: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    WARNING: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    OFFLINE: 'border-red-500/30 bg-red-500/10 text-red-300',
    INTERNAL: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
    UNKNOWN: 'border-zinc-700 bg-zinc-800/60 text-zinc-300'
  };

  const label: Record<ServiceStatus, string> = {
    ONLINE: httpCode ? `Online · ${httpCode}` : 'Online',
    WARNING: httpCode ? `Alerta · ${httpCode}` : 'Alerta',
    OFFLINE: httpCode ? `Offline · ${httpCode}` : 'Offline',
    INTERNAL: 'Interno',
    UNKNOWN: 'Não checado'
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${styles[status]}`}>
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'ONLINE'
            ? 'bg-emerald-400'
            : status === 'WARNING'
              ? 'bg-amber-400'
              : status === 'OFFLINE'
                ? 'bg-red-400'
                : status === 'INTERNAL'
                  ? 'bg-sky-400'
                  : 'bg-zinc-400'
        }`}
      />
      {label[status]}
    </span>
  );
}

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  const styles: Record<RiskLevel, string> = {
    CRITICAL: 'border-red-500/35 bg-red-500/10 text-red-300',
    MEDIUM: 'border-amber-500/35 bg-amber-500/10 text-amber-300',
    LOW: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-300'
  };
  const labels: Record<RiskLevel, string> = {
    CRITICAL: 'Risco crítico',
    MEDIUM: 'Revisar',
    LOW: 'Seguro'
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${styles[risk]}`}>
      {labels[risk]}
    </span>
  );
}
