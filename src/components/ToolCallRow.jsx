export function ToolCallRow({ toolCall }) {
  const { tool, inputSummary, outputSummary } = toolCall;
  const pending = outputSummary === null;

  return (
    <div className="text-[11px] font-mono space-y-1 py-1.5 px-2.5 rounded bg-gray-900/60 border border-gray-800/60">
      {/* Tool call */}
      <div className="flex items-start gap-2">
        <span className="text-amber-500 mt-px shrink-0">⚡</span>
        <div className="flex-1 min-w-0">
          <span className="text-amber-400 font-semibold">{tool}</span>
          {inputSummary && (
            <span className="text-gray-500 ml-2 break-all">{inputSummary}</span>
          )}
        </div>
        {pending && (
          <span className="text-blue-500 shrink-0 animate-pulse-dot">…</span>
        )}
      </div>
      {/* Tool result */}
      {outputSummary && (
        <div className="flex items-start gap-2 pl-4 border-l border-gray-800">
          <span className="text-gray-600 shrink-0">↳</span>
          <span className="text-gray-400 break-all">{outputSummary}</span>
        </div>
      )}
    </div>
  );
}
