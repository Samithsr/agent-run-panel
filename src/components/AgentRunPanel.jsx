import { useAgentRun } from '../hooks/useAgentRun';
import { createMockEmitter } from '../../mock/emitter';
import successFixture from '../../mock/fixtures/run_success.json';
import errorFixture from '../../mock/fixtures/run_error.json';
import { RunHeader } from './RunHeader';
import { TaskList } from './TaskList';
import { FinalOutput } from './FinalOutput';
import { ErrorBanner } from './ErrorBanner';
import { IdleState } from './IdleState';

const FIXTURES = { success: successFixture, error: errorFixture };

export function AgentRunPanel() {
  const { state, startRun, reset } = useAgentRun();

  function handleStart(fixtureKey) {
    const emitter = createMockEmitter(FIXTURES[fixtureKey]);
    startRun(emitter);
  }

  const isIdle = state.runStatus === 'idle';
  const isComplete = state.runStatus === 'complete';
  const isFailed = state.runStatus === 'failed';
  const isRunning = state.runStatus === 'running';
  const hasContent = state.taskOrder.length > 0;

  // Task summary counts
  const taskValues = Object.values(state.tasks);
  const counts = {
    complete: taskValues.filter(t => t.status === 'complete').length,
    running: taskValues.filter(t => t.status === 'running').length,
    failed: taskValues.filter(t => t.status === 'failed').length,
    cancelled: taskValues.filter(t => t.status === 'cancelled').length,
  };

  return (
    <div className="min-h-screen bg-[#0a0c10] text-gray-100">
      {/* Top navigation bar */}
      <div className="border-b border-gray-800/70 bg-[#0a0c10]/95 backdrop-blur sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-5 py-3 flex items-center justify-between">
          {/* Wordmark */}
          <div className="flex items-center gap-2.5">
            <div className="w-5 h-5 rounded-sm bg-blue-600 flex items-center justify-center">
              <span className="text-white font-mono text-[9px] font-black">J</span>
            </div>
            <span className="text-gray-500 font-mono text-[10px] uppercase tracking-widest">JcurveIQ</span>
            <span className="text-gray-800 font-mono">·</span>
            <span className="text-gray-600 font-mono text-[10px]">Agent Run Panel</span>
          </div>

          {/* Controls */}
          {!isIdle && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => handleStart('success')}
                className="px-2.5 py-1 text-[10px] font-mono bg-gray-900 hover:bg-gray-800 border border-gray-700/60 text-gray-400 hover:text-gray-200 rounded transition-all"
              >
                ▶ success
              </button>
              <button
                onClick={() => handleStart('error')}
                className="px-2.5 py-1 text-[10px] font-mono bg-gray-900 hover:bg-gray-800 border border-gray-700/60 text-gray-400 hover:text-gray-200 rounded transition-all"
              >
                ▶ error
              </button>
              <button
                onClick={reset}
                className="px-2.5 py-1 text-[10px] font-mono bg-gray-900 hover:bg-gray-800 border border-gray-700/60 text-gray-500 hover:text-gray-300 rounded transition-all"
              >
                ✕ reset
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-5xl mx-auto px-5 py-6">
        {isIdle ? (
          <IdleState onStart={handleStart} />
        ) : (
          <div className="space-y-4">
            {/* Run header */}
            <RunHeader
              runStatus={state.runStatus}
              query={state.query}
              startTime={state.startTime}
              endTime={state.endTime}
              coordinatorThoughts={state.coordinatorThoughts}
            />

            {/* Final output — most prominent, shown first on completion */}
            {isComplete && state.finalOutput && (
              <FinalOutput output={state.finalOutput} query={state.query} />
            )}

            {/* Error banner */}
            {isFailed && (
              <ErrorBanner message={state.errorMessage} />
            )}

            {/* Tasks section */}
            {hasContent && (
              <div className="space-y-3">
                {/* Section header with live counters */}
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-[10px] font-mono text-gray-600 uppercase tracking-widest">
                    Pipeline · {state.taskOrder.length} tasks
                  </span>

                  {isRunning && (
                    <span className="flex items-center gap-1 text-[10px] text-blue-400 font-mono">
                      <span className="w-1 h-1 bg-blue-400 rounded-full animate-pulse-dot inline-block" />
                      live
                    </span>
                  )}

                  {/* Status pill counters */}
                  <div className="ml-auto flex items-center gap-1.5 flex-wrap">
                    {counts.complete > 0 && (
                      <span className="text-[10px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-900/40 px-1.5 py-0.5 rounded-sm">
                        ✓ {counts.complete}
                      </span>
                    )}
                    {counts.running > 0 && (
                      <span className="text-[10px] font-mono text-blue-400 bg-blue-950/40 border border-blue-900/40 px-1.5 py-0.5 rounded-sm animate-pulse-dot">
                        ● {counts.running}
                      </span>
                    )}
                    {counts.cancelled > 0 && (
                      <span className="text-[10px] font-mono text-teal-400 bg-teal-950/40 border border-teal-900/40 px-1.5 py-0.5 rounded-sm">
                        ◎ {counts.cancelled}
                      </span>
                    )}
                    {counts.failed > 0 && (
                      <span className="text-[10px] font-mono text-red-400 bg-red-950/40 border border-red-900/40 px-1.5 py-0.5 rounded-sm">
                        ✕ {counts.failed}
                      </span>
                    )}
                  </div>
                </div>

                <TaskList
                  taskOrder={state.taskOrder}
                  tasks={state.tasks}
                  parallelGroups={state.parallelGroups}
                />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
