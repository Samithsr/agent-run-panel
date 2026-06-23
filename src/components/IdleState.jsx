export function IdleState({ onStart }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 select-none">
      <div className="w-14 h-14 rounded-full border border-gray-800 bg-gray-900/50 flex items-center justify-center mb-6">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <circle cx="10" cy="10" r="7" stroke="#374151" strokeWidth="1.5" />
          <circle cx="10" cy="10" r="2" fill="#4B5563" />
        </svg>
      </div>

      <h2 className="text-gray-300 font-mono text-sm font-semibold mb-2">Agent Run Panel</h2>
      <p className="text-gray-600 font-mono text-xs leading-relaxed max-w-xs mb-8">
        No active run. Start a fixture replay to watch<br />the multi-agent pipeline unfold.
      </p>

      <div className="flex items-center gap-3 flex-wrap justify-center">
        <button
          onClick={() => onStart('success')}
          className="flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-semibold bg-blue-700 hover:bg-blue-600 text-white rounded transition-colors border border-blue-600/50"
        >
          <span className="text-[10px]">▶</span>
          Run success fixture
        </button>
        <button
          onClick={() => onStart('error')}
          className="flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-semibold bg-gray-800 hover:bg-gray-700 text-gray-300 rounded transition-colors border border-gray-700/60"
        >
          <span className="text-[10px]">▶</span>
          Run error fixture
        </button>
      </div>

      {/* Legend — static classes only (no dynamic interpolation) */}
      <div className="mt-12 grid grid-cols-2 gap-x-8 gap-y-2 text-left">
        <div className="flex items-center gap-2">
          <span className="text-blue-400 font-mono text-xs w-4 text-center">●</span>
          <span className="text-gray-600 font-mono text-[10px]">Task running</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-emerald-400 font-mono text-xs w-4 text-center">✓</span>
          <span className="text-gray-600 font-mono text-[10px]">Task complete</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-teal-400 font-mono text-xs w-4 text-center">◎</span>
          <span className="text-gray-600 font-mono text-[10px]">Sufficient data</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-red-400 font-mono text-xs w-4 text-center">✕</span>
          <span className="text-gray-600 font-mono text-[10px]">Failed</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-orange-400 font-mono text-xs w-4 text-center">↺</span>
          <span className="text-gray-600 font-mono text-[10px]">Retried after failure</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-amber-400 font-mono text-xs w-4 text-center">⚡</span>
          <span className="text-gray-600 font-mono text-[10px]">Tool call</span>
        </div>
      </div>
    </div>
  );
}
