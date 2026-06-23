export function ErrorBanner({ message }) {
  if (!message) return null;
  return (
    <div className="rounded border border-red-900/60 bg-red-950/30 p-4 flex items-start gap-3 animate-slide-in">
      <div className="shrink-0 w-6 h-6 rounded-full bg-red-950 border border-red-800 flex items-center justify-center text-red-400 text-xs font-bold">
        !
      </div>
      <div>
        <p className="text-red-300 font-mono text-xs font-semibold mb-1">Run failed — unrecoverable error</p>
        <p className="text-red-300/60 font-mono text-[11px] leading-relaxed">{message}</p>
        <p className="text-gray-600 font-mono text-[10px] mt-2">Partial results from completed tasks may still be available below.</p>
      </div>
    </div>
  );
}
