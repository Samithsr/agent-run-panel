import { useState } from 'react';
import { StatusBadge } from './StatusBadge';
import { ToolCallRow } from './ToolCallRow';

function QualityBar({ score }) {
  if (score === null || score === undefined) return null;
  const pct = Math.round(score * 100);
  const color = score >= 0.9 ? 'bg-emerald-400' : score >= 0.7 ? 'bg-amber-400' : 'bg-red-400';
  const textColor = score >= 0.9 ? 'text-emerald-400' : score >= 0.7 ? 'text-amber-400' : 'text-red-400';
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-0.5 bg-gray-800 rounded-full overflow-hidden" style={{ maxWidth: 60 }}>
        <div className={`h-full ${color} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
      </div>
      <span className={`font-mono text-[10px] ${textColor}`}>{pct}%</span>
    </div>
  );
}

function RetryBadge({ count }) {
  if (!count) return null;
  return (
    <span className="inline-flex items-center gap-1 text-[10px] font-mono text-orange-400 bg-orange-950/60 border border-orange-900/60 px-1.5 py-0.5 rounded-sm">
      ↺ retry {count > 1 ? `×${count}` : ''}
    </span>
  );
}

export function TaskCard({ task, allTasks, compact = false }) {
  const [expanded, setExpanded] = useState(!compact);
  const [thoughtsOpen, setThoughtsOpen] = useState(false);

  const hasToolCalls = task.toolCalls.length > 0;
  const hasThoughts = task.thoughts.length > 0;
  const latestPartial = task.partialOutputs.filter(p => !p.isFinal).slice(-1)[0];
  const wasRetried = task.failureHistory.length > 0 && task.status !== 'failed';
  const permanentlyFailed = task.status === 'failed';

  const depStatus = task.dependsOn.map(depId => {
    const dep = allTasks[depId];
    return { id: depId, status: dep?.status || 'unknown', label: dep?.label || depId };
  });

  const borderColor =
    task.status === 'running' ? 'border-blue-800/70' :
    task.status === 'complete' ? 'border-gray-700/50' :
    task.status === 'failed' ? 'border-red-900/70' :
    task.status === 'cancelled' ? 'border-teal-900/60' :
    'border-gray-800/40';

  const bgColor =
    task.status === 'running' ? 'bg-blue-950/10' :
    task.status === 'failed' ? 'bg-red-950/10' :
    task.status === 'cancelled' ? 'bg-teal-950/10' :
    task.status === 'pending' ? 'bg-gray-900/30' :
    'bg-gray-900/50';

  return (
    <div className={`rounded border ${borderColor} ${bgColor} transition-all duration-300 animate-slide-in`}>
      {/* Card header */}
      <div
        className="flex items-start gap-2.5 p-3 cursor-pointer select-none group"
        onClick={() => setExpanded(v => !v)}
      >
        <span className="text-gray-600 text-[10px] mt-0.5 font-mono group-hover:text-gray-400 transition-colors shrink-0">
          {expanded ? '▼' : '▶'}
        </span>

        <div className="flex-1 min-w-0">
          {/* Status row */}
          <div className="flex items-center gap-2 flex-wrap">
            <StatusBadge status={task.status} reason={task.reason} />
            <RetryBadge count={task.failureHistory.length} />
            {permanentlyFailed && task.failureHistory.length === 0 && (
              <span className="text-[10px] font-mono text-red-400 bg-red-950/50 border border-red-900/50 px-1.5 py-0.5 rounded-sm">
                permanent
              </span>
            )}
            {task.qualityScore !== null && task.qualityScore !== undefined && (
              <QualityBar score={task.qualityScore} />
            )}
          </div>

          {/* Task label */}
          <p className="text-gray-200 text-xs font-mono mt-1.5 leading-snug">{task.label}</p>

          {/* Meta row */}
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            <span className="text-[10px] font-mono text-gray-600">
              <span className="text-gray-700">agent:</span> <span className="text-gray-500">{task.agent}</span>
            </span>
            <span className="text-[10px] font-mono text-gray-700">{task.id}</span>
            {task.status === 'running' && (
              <span className="flex items-center gap-1 text-[10px] text-blue-400 font-mono">
                <span className="w-1 h-1 bg-blue-400 rounded-full animate-pulse-dot inline-block" />
                processing
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="px-3 pb-3 space-y-2.5 border-t border-gray-800/50 pt-2.5">

          {/* Dependencies */}
          {depStatus.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[10px] font-mono text-gray-600">waits on:</span>
              {depStatus.map(dep => (
                <span
                  key={dep.id}
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded-sm border ${
                    dep.status === 'complete' ? 'text-emerald-400 border-emerald-900/60 bg-emerald-950/30' :
                    dep.status === 'cancelled' ? 'text-teal-400 border-teal-900/60 bg-teal-950/30' :
                    dep.status === 'failed' ? 'text-red-400 border-red-900/60 bg-red-950/30' :
                    'text-gray-500 border-gray-700/60'
                  }`}
                  title={dep.label}
                >
                  {dep.id}{dep.status === 'complete' ? ' ✓' : dep.status === 'cancelled' ? ' ◎' : ''}
                </span>
              ))}
            </div>
          )}

          {/* Cancelled: sufficient data — intentionally calm/positive */}
          {task.status === 'cancelled' && task.message && (
            <div className="flex items-start gap-2 bg-teal-950/40 border border-teal-900/50 rounded p-2.5">
              <span className="text-teal-500 text-sm shrink-0 mt-px">◎</span>
              <div>
                <p className="text-[10px] font-mono text-teal-400 font-semibold mb-0.5">Coordinator collected sufficient data</p>
                <p className="text-[10px] font-mono text-teal-300/70">{task.message}</p>
              </div>
            </div>
          )}

          {/* Error */}
          {task.status === 'failed' && task.error && (
            <div className="flex items-start gap-2 bg-red-950/40 border border-red-900/50 rounded p-2.5">
              <span className="text-red-500 text-sm shrink-0 mt-px">✕</span>
              <div>
                <p className="text-[10px] font-mono text-red-400 font-semibold mb-0.5">Task failed</p>
                <p className="text-[10px] font-mono text-red-300/70">{task.error}</p>
              </div>
            </div>
          )}

          {/* Retry in-progress notice */}
          {wasRetried && task.status === 'running' && task.message && (
            <div className="flex items-start gap-2 bg-orange-950/30 border border-orange-900/50 rounded p-2.5">
              <span className="text-orange-400 shrink-0 mt-px text-sm">↺</span>
              <p className="text-[10px] font-mono text-orange-300/80">{task.message}</p>
            </div>
          )}

          {/* Tool calls */}
          {hasToolCalls && (
            <div className="space-y-1.5">
              <p className="text-[10px] font-mono text-gray-600 uppercase tracking-widest">Tool calls</p>
              {task.toolCalls.map((tc, i) => (
                <ToolCallRow key={i} toolCall={tc} />
              ))}
            </div>
          )}

          {/* Agent thoughts — on-demand toggle */}
          {hasThoughts && (
            <div>
              <button
                onClick={(e) => { e.stopPropagation(); setThoughtsOpen(v => !v); }}
                className="flex items-center gap-1.5 text-[10px] font-mono text-gray-600 hover:text-gray-300 transition-colors py-0.5"
              >
                <span>🧠</span>
                <span>Agent thoughts ({task.thoughts.length})</span>
                <span className="text-gray-700 text-[9px]">{thoughtsOpen ? '▲' : '▼'}</span>
              </button>
              {thoughtsOpen && (
                <div className="mt-1.5 pl-3 border-l-2 border-gray-800 space-y-1.5 animate-fade-in">
                  {task.thoughts.map((t, i) => (
                    <p key={i} className="text-[10px] font-mono text-gray-500 italic leading-relaxed">
                      <span className="text-gray-700 not-italic">↳ </span>{t.thought}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Streaming partial output */}
          {latestPartial && !task.finalOutput && (
            <div className="bg-gray-900/80 rounded border border-blue-900/30 p-2.5 relative overflow-hidden">
              <div className="absolute inset-0 animate-shimmer pointer-events-none" />
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="text-blue-400 text-[10px] animate-pulse-dot">●</span>
                <span className="text-[10px] font-mono text-gray-500">Streaming output…</span>
              </div>
              <p className="text-[11px] font-mono text-gray-300 leading-relaxed">{latestPartial.content}</p>
            </div>
          )}

          {/* Final output */}
          {task.finalOutput && (
            <div className="bg-gray-900/80 rounded border border-gray-700/50 p-2.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-mono text-emerald-400">✓ Output</span>
                <QualityBar score={task.qualityScore} />
              </div>
              <p className="text-[11px] font-mono text-gray-200 leading-relaxed">{task.finalOutput}</p>
            </div>
          )}

        </div>
      )}
    </div>
  );
}
