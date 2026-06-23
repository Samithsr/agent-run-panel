const configs = {
  pending: {
    label: 'Pending',
    cls: 'bg-gray-800/60 text-gray-500 border border-gray-700/60',
    icon: '○',
  },
  running: {
    label: 'Running',
    cls: 'bg-blue-950/80 text-blue-300 border border-blue-700/60',
    icon: null,
    spinner: true,
  },
  complete: {
    label: 'Complete',
    cls: 'bg-emerald-950/80 text-emerald-300 border border-emerald-700/60',
    icon: '✓',
  },
  failed: {
    label: 'Failed',
    cls: 'bg-red-950/80 text-red-300 border border-red-700/60',
    icon: '✕',
  },
  // cancelled with sufficient_data: intentionally positive/neutral teal
  cancelled: {
    label: 'Sufficient data',
    cls: 'bg-teal-950/80 text-teal-300 border border-teal-700/60',
    icon: '◎',
  },
  idle: {
    label: 'Idle',
    cls: 'bg-gray-800/60 text-gray-500 border border-gray-700/60',
    icon: '–',
  },
};

export function StatusBadge({ status, reason, size = 'sm' }) {
  const key = status === 'cancelled' && reason === 'sufficient_data' ? 'cancelled' : status;
  const cfg = configs[key] || configs.pending;
  const textSize = size === 'sm' ? 'text-[10px]' : 'text-xs';

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm font-mono ${textSize} font-semibold tracking-wide ${cfg.cls}`}>
      {cfg.spinner ? (
        <span className="inline-block w-2.5 h-2.5 border border-blue-400 border-t-transparent rounded-full animate-spin-slow" />
      ) : (
        <span className="text-[11px]">{cfg.icon}</span>
      )}
      {cfg.label}
    </span>
  );
}
