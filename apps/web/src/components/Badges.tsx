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
    ONLINE: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    WARNING: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    OFFLINE: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
    INTERNAL: 'border-line bg-elevated text-muted',
    UNKNOWN: 'border-line bg-elevated text-subtle'
  };

  const label: Record<ServiceStatus, string> = {
    ONLINE: httpCode ? `Online · ${httpCode}` : 'Online',
    WARNING: httpCode ? `Alerta · ${httpCode}` : 'Alerta',
    OFFLINE: httpCode ? `Offline · ${httpCode}` : 'Offline',
    INTERNAL: 'Interno',
    UNKNOWN: 'Pendente'
  };

  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${styles[status]}`}>
      <span
        className={`h-1.5 w-1.5 rounded-full ${
          status === 'ONLINE'
            ? 'bg-emerald-500'
            : status === 'WARNING'
              ? 'bg-amber-500'
              : status === 'OFFLINE'
                ? 'bg-red-500'
                : 'bg-zinc-400'
        }`}
      />
      {label[status]}
    </span>
  );
}

export function RiskBadge({ risk }: { risk: RiskLevel }) {
  const styles: Record<RiskLevel, string> = {
    CRITICAL: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
    MEDIUM: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    LOW: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
  };
  const labels: Record<RiskLevel, string> = {
    CRITICAL: 'Crítico',
    MEDIUM: 'Revisar',
    LOW: 'OK'
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${styles[risk]}`}>
      {labels[risk]}
    </span>
  );
}
