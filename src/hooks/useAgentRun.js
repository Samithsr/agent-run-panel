import { useReducer, useRef, useCallback } from 'react';

/**
 * State machine for an agent run.
 * Tracks: run metadata, ordered task list, task details map, thoughts, final output.
 */

const initialState = {
  runStatus: 'idle', // idle | running | complete | failed
  runId: null,
  query: null,
  startTime: null,
  endTime: null,
  finalOutput: null,
  errorMessage: null,
  taskOrder: [],        // ordered array of task IDs as spawned
  tasks: {},           // { [task_id]: TaskState }
  coordinatorThoughts: [],
  parallelGroups: {},  // { [group_id]: [task_id, ...] }
};

function taskInitial(event) {
  return {
    id: event.task_id,
    label: event.label,
    agent: event.agent,
    spawnedBy: event.spawned_by,
    parallelGroup: event.parallel_group,
    dependsOn: event.depends_on || [],
    status: 'pending', // pending | running | complete | failed | cancelled
    error: null,
    reason: null,
    message: null,
    toolCalls: [],      // [{ tool, input_summary, output_summary, timestamp }]
    thoughts: [],
    partialOutputs: [], // [{ content, is_final, quality_score, timestamp }]
    finalOutput: null,
    qualityScore: null,
    failureHistory: [], // timestamps of each 'failed' transition
    spawnedAt: event.timestamp,
  };
}

function reducer(state, action) {
  switch (action.type) {
    case 'RUN_STARTED':
      return {
        ...initialState,
        runStatus: 'running',
        runId: action.run_id,
        query: action.query,
        startTime: Date.now(),
      };

    case 'AGENT_THOUGHT': {
      const taskId = action.task_id;
      if (!taskId || taskId === 'coordinator') {
        return {
          ...state,
          coordinatorThoughts: [...state.coordinatorThoughts, {
            thought: action.thought,
            timestamp: action.timestamp,
            arrivedAt: Date.now(),
          }],
        };
      }
      // Task-attached thought
      const task = state.tasks[taskId];
      if (!task) return state;
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [taskId]: {
            ...task,
            thoughts: [...task.thoughts, {
              thought: action.thought,
              timestamp: action.timestamp,
              arrivedAt: Date.now(),
            }],
          },
        },
      };
    }

    case 'TASK_SPAWNED': {
      const newTask = taskInitial(action);
      const groups = { ...state.parallelGroups };
      if (action.parallel_group) {
        groups[action.parallel_group] = [
          ...(groups[action.parallel_group] || []),
          action.task_id,
        ];
      }
      return {
        ...state,
        taskOrder: [...state.taskOrder, action.task_id],
        tasks: { ...state.tasks, [action.task_id]: newTask },
        parallelGroups: groups,
      };
    }

    case 'TASK_UPDATE': {
      const task = state.tasks[action.task_id];
      if (!task) return state;
      const update = {
        ...task,
        status: action.status,
        error: action.error ?? task.error,
        reason: action.reason ?? task.reason,
        message: action.message ?? task.message,
      };
      if (action.status === 'failed') {
        update.failureHistory = [...task.failureHistory, Date.now()];
        // Don't clear error on retry — keep history
      }
      if (action.status === 'running' && task.status === 'failed') {
        // This is a retry — keep error in history but clear current error display
        update.error = null;
        update.message = action.message || 'Retrying...';
      }
      return {
        ...state,
        tasks: { ...state.tasks, [action.task_id]: update },
      };
    }

    case 'TOOL_CALL': {
      const task = state.tasks[action.task_id];
      if (!task) return state;
      return {
        ...state,
        tasks: {
          ...state.tasks,
          [action.task_id]: {
            ...task,
            toolCalls: [...task.toolCalls, {
              tool: action.tool,
              inputSummary: action.input_summary,
              outputSummary: null,
              calledAt: Date.now(),
              resultAt: null,
            }],
          },
        },
      };
    }

    case 'TOOL_RESULT': {
      const task = state.tasks[action.task_id];
      if (!task) return state;
      // Find the matching pending tool call (last call to this tool without a result)
      const toolCalls = task.toolCalls.map(tc => {
        if (tc.tool === action.tool && tc.outputSummary === null) {
          return { ...tc, outputSummary: action.output_summary, resultAt: Date.now() };
        }
        return tc;
      });
      return {
        ...state,
        tasks: { ...state.tasks, [action.task_id]: { ...task, toolCalls } },
      };
    }

    case 'PARTIAL_OUTPUT': {
      const task = state.tasks[action.task_id];
      if (!task) return state;
      const output = {
        content: action.content,
        isFinal: action.is_final,
        qualityScore: action.quality_score,
        arrivedAt: Date.now(),
      };
      const update = {
        ...task,
        partialOutputs: [...task.partialOutputs, output],
      };
      if (action.is_final) {
        update.finalOutput = action.content;
        update.qualityScore = action.quality_score;
      }
      return {
        ...state,
        tasks: { ...state.tasks, [action.task_id]: update },
      };
    }

    case 'RUN_COMPLETE':
      return {
        ...state,
        runStatus: 'complete',
        endTime: Date.now(),
        finalOutput: action.output,
      };

    case 'RUN_ERROR':
      return {
        ...state,
        runStatus: 'failed',
        endTime: Date.now(),
        errorMessage: action.message,
      };

    case 'RESET':
      return { ...initialState };

    default:
      return state;
  }
}

function eventToAction(event) {
  const map = {
    run_started: 'RUN_STARTED',
    agent_thought: 'AGENT_THOUGHT',
    task_spawned: 'TASK_SPAWNED',
    task_update: 'TASK_UPDATE',
    tool_call: 'TOOL_CALL',
    tool_result: 'TOOL_RESULT',
    partial_output: 'PARTIAL_OUTPUT',
    run_complete: 'RUN_COMPLETE',
    run_error: 'RUN_ERROR',
  };
  return map[event.type] || null;
}

export function useAgentRun() {
  const [state, dispatch] = useReducer(reducer, initialState);
  const emitterRef = useRef(null);

  const processEvent = useCallback((event) => {
    const actionType = eventToAction(event);
    if (actionType) {
      dispatch({ type: actionType, ...event });
    }
  }, []);

  const startRun = useCallback((emitter) => {
    dispatch({ type: 'RESET' });
    if (emitterRef.current) emitterRef.current.cancel();
    emitterRef.current = emitter;
    emitter.subscribe(processEvent, () => {});
  }, [processEvent]);

  const reset = useCallback(() => {
    if (emitterRef.current) {
      emitterRef.current.cancel();
      emitterRef.current = null;
    }
    dispatch({ type: 'RESET' });
  }, []);

  return { state, startRun, reset };
}
