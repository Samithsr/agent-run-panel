import { useState, useEffect } from 'react';
import { StatusBadge } from './StatusBadge';

function ElapsedTimer({ startTime, endTime, running }) {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!running || !startTime) return;
    const interval = setInterval(() => {
      setElapsed(Math.floor((Date.now() - startTime) / 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [running, startTime]);

  if (!startTime) return null;

  const display = endTime
    ? Math.floor((endTime - startTime) / 1000)
    : elapsed;

  const mins = Math.floor(display / 60);
  const secs = display % 60;
  const label = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;

  return (
    <span className="text-gray-600 font-mono text-[10px]">
      {endTime ? `finished in ${label}` : `${label} elapsed`}
    </span>
  );
}

export function RunHeader({ runStatus, query, startTime, endTime, coordinatorThoughts }) {
  const [thoughtsOpen, setThoughtsOpen] = useState(false);

  return (
    <div className="rounded border border-gray-800/70 bg-gray-900/40 p-4 space-y-3">
      {/* Query */}
      <div className="flex items-start gap-3">
        <span className="text-[10px] font-mono text-gray-600 uppercase tracking-widest mt-0.5 shrink-0">Query</span>
        <p className="text-white font-mono text-sm leading-snug flex-1 font-medium">{query}</p>
      </div>

      {/* Status + timer */}
      <div className="flex items-center gap-3 flex-wrap">
        <StatusBadge status={runStatus} size="md" />
        <ElapsedTimer startTime={startTime} endTime={endTime} running={runStatus === 'running'} />

        {coordinatorThoughts.length > 0 && (
          <button
            onClick={() => setThoughtsOpen(v => !v)}
            className="ml-auto flex items-center gap-1.5 text-[10px] font-mono text-gray-600 hover:text-gray-300 transition-colors py-1 px-2 rounded hover:bg-gray-800/50"
          >
            <span>🧠</span>
            <span>Coordinator ({coordinatorThoughts.length})</span>
            <span className="text-[9px] text-gray-700">{thoughtsOpen ? '▲' : '▼'}</span>
          </button>
        )}
      </div>

      {/* Coordinator thoughts */}
      {thoughtsOpen && coordinatorThoughts.length > 0 && (
        <div className="pl-3 border-l-2 border-gray-800 space-y-2 animate-fade-in">
          <p className="text-[10px] font-mono text-gray-700 uppercase tracking-widest">Coordinator reasoning</p>
          {coordinatorThoughts.map((t, i) => (
            <div key={i} className="flex items-start gap-2">
              <span className="text-gray-700 text-[10px] font-mono shrink-0 mt-px">{String(i + 1).padStart(2, '0')}</span>
              <p className="text-[11px] font-mono text-gray-400 italic leading-relaxed">
                {t.thought}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
