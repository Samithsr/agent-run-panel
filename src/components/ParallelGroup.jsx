import { TaskCard } from './TaskCard';

export function ParallelGroup({ groupId, tasks, allTasks }) {
  const runningCount = tasks.filter(t => t.status === 'running').length;
  const completeCount = tasks.filter(t => ['complete', 'cancelled'].includes(t.status)).length;
  const total = tasks.length;
  const allDone = completeCount === total;

  return (
    <div className="relative animate-slide-in">
      {/* Left accent bar — signals parallel execution */}
      <div className={`absolute left-0 top-0 bottom-0 w-[3px] rounded-full transition-colors duration-500 ${
        allDone ? 'bg-emerald-800/60' : runningCount > 0 ? 'bg-blue-700/70' : 'bg-gray-700/40'
      }`} />

      <div className="pl-4">
        {/* Group header */}
        <div className="flex items-center gap-2 mb-2">
          <div className="flex items-center gap-1.5">
            {/* Parallel indicator bars */}
            <div className="flex items-end gap-0.5 h-3">
              {tasks.map((t, i) => (
                <div
                  key={i}
                  className={`w-0.5 rounded-sm transition-all duration-300 ${
                    t.status === 'running' ? 'bg-blue-400 animate-pulse-dot' :
                    t.status === 'complete' ? 'bg-emerald-500' :
                    t.status === 'cancelled' ? 'bg-teal-500' :
                    t.status === 'failed' ? 'bg-red-500' :
                    'bg-gray-700'
                  }`}
                  style={{ height: `${8 + i * 2}px` }}
                />
              ))}
            </div>
            <span className="text-[10px] font-mono text-blue-500 uppercase tracking-widest">
              parallel · {total} tasks
            </span>
          </div>

          <span className="text-[10px] font-mono text-gray-600">
            {completeCount}/{total} done
          </span>

          {runningCount > 0 && (
            <span className="flex items-center gap-1 text-[10px] text-blue-400 font-mono">
              <span className="w-1 h-1 bg-blue-400 rounded-full animate-pulse-dot inline-block" />
              {runningCount} running simultaneously
            </span>
          )}
        </div>

        {/* Tasks — responsive grid: visually distinct from sequential */}
        <div className={`grid gap-2 ${
          tasks.length === 2 ? 'lg:grid-cols-2' :
          tasks.length >= 3 ? 'lg:grid-cols-3' : ''
        }`}>
          {tasks.map(task => (
            <TaskCard key={task.id} task={task} allTasks={allTasks} compact={true} />
          ))}
        </div>
      </div>
    </div>
  );
}
