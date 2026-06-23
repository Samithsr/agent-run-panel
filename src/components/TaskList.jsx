import { TaskCard } from './TaskCard';
import { ParallelGroup } from './ParallelGroup';

export function TaskList({ taskOrder, tasks, parallelGroups }) {
  const rendered = new Set();
  const renderItems = [];

  for (const taskId of taskOrder) {
    if (rendered.has(taskId)) continue;
    const task = tasks[taskId];
    if (!task) continue;

    if (task.parallelGroup) {
      const groupKey = `group:${task.parallelGroup}`;
      if (!rendered.has(groupKey)) {
        renderItems.push({ type: 'group', groupId: task.parallelGroup });
        rendered.add(groupKey);
        (parallelGroups[task.parallelGroup] || []).forEach(id => rendered.add(id));
      }
    } else {
      renderItems.push({ type: 'task', taskId });
      rendered.add(taskId);
    }
  }

  if (renderItems.length === 0) return null;

  return (
    <div className="space-y-3">
      {renderItems.map((item, i) => {
        if (item.type === 'task') {
          return (
            <TaskCard
              key={item.taskId}
              task={tasks[item.taskId]}
              allTasks={tasks}
            />
          );
        }
        if (item.type === 'group') {
          const groupTaskIds = parallelGroups[item.groupId] || [];
          const groupTasks = groupTaskIds.map(id => tasks[id]).filter(Boolean);
          return (
            <ParallelGroup
              key={item.groupId}
              groupId={item.groupId}
              tasks={groupTasks}
              allTasks={tasks}
            />
          );
        }
        return null;
      })}
    </div>
  );
}
