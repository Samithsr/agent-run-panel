export function FinalOutput({ output, query }) {
  if (!output) return null;
  const { summary, citations = [] } = output;

  return (
    <div className="rounded-lg border border-emerald-800/60 bg-emerald-950/20 overflow-hidden animate-slide-in">
      {/* Header bar */}
      <div className="bg-emerald-950/60 border-b border-emerald-800/50 px-5 py-3 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-400" />
          <span className="text-emerald-300 font-mono text-xs font-bold uppercase tracking-widest">
            Research Output
          </span>
        </div>
        <span className="text-emerald-700 font-mono text-[10px] ml-auto">analysis complete</span>
      </div>

      <div className="p-5 space-y-4">
        {/* Query echo */}
        <p className="text-gray-600 font-mono text-[10px] uppercase tracking-widest">{query}</p>

        {/* Main summary — the star */}
        <p className="text-gray-100 font-mono text-sm leading-loose">
          {summary}
        </p>

        {/* Citations */}
        {citations.length > 0 && (
          <div className="border-t border-emerald-900/50 pt-3 space-y-2">
            <p className="text-[10px] font-mono text-gray-600 uppercase tracking-widest">Sources</p>
            <div className="grid gap-1.5">
              {citations.map(c => (
                <div key={c.ref_id} className="flex items-start gap-2.5 font-mono text-[10px]">
                  <span className="text-emerald-700 shrink-0">[{c.ref_id}]</span>
                  <span className="text-gray-400">{c.title}</span>
                  <span className="text-gray-600 shrink-0">—</span>
                  <span className="text-gray-500 shrink-0">{c.source}, p.{c.page}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
