import {
  createMovingTask,
  isValidMovingTask,
  toggleTaskCompletion,
  updateMovingTask,
} from '../models/movingTask.js';
import { SAMPLE_MOVING_TASKS } from '../models/sampleTasks.js';

/**
 * Action types supported by tasksReducer.
 */
export const TASK_ACTIONS = {
  ADD_TASK: 'ADD_TASK',
  UPDATE_TASK: 'UPDATE_TASK',
  DELETE_TASK: 'DELETE_TASK',
  TOGGLE_COMPLETE: 'TOGGLE_COMPLETE',
  SET_TASKS: 'SET_TASKS',
  RESET_TASKS: 'RESET_TASKS',
};

export const initialTasksState = {
  tasks: SAMPLE_MOVING_TASKS,
};

/**
 * Pure reducer managing MovingMate timeline tasks.
 * Supports ADD_TASK, UPDATE_TASK, DELETE_TASK, TOGGLE_COMPLETE,
 * SET_TASKS, and RESET_TASKS.
 */
export function tasksReducer(state = initialTasksState, action) {
  if (!action || !action.type) {
    return state;
  }

  switch (action.type) {
    case TASK_ACTIONS.ADD_TASK: {
      const payload = action.payload;
      if (!payload) return state;

      const nextTask = isValidMovingTask(payload)
        ? payload
        : createMovingTask(payload);

      if (state.tasks.some((item) => item.id === nextTask.id)) {
        return state;
      }

      return {
        ...state,
        tasks: [nextTask, ...state.tasks],
      };
    }

    case TASK_ACTIONS.UPDATE_TASK: {
      const payload = action.payload;
      const targetId = payload?.id;
      if (!targetId) return state;

      const updates = payload.updates ?? payload;
      let changed = false;

      const nextTasks = state.tasks.map((task) => {
        if (task.id !== targetId) return task;
        changed = true;
        return updateMovingTask(task, updates);
      });

      return changed ? { ...state, tasks: nextTasks } : state;
    }

    case TASK_ACTIONS.DELETE_TASK: {
      const targetId =
        typeof action.payload === 'string'
          ? action.payload
          : action.payload?.id;
      if (!targetId) return state;

      const nextTasks = state.tasks.filter((task) => task.id !== targetId);
      if (nextTasks.length === state.tasks.length) {
        return state;
      }

      return {
        ...state,
        tasks: nextTasks,
      };
    }

    case TASK_ACTIONS.TOGGLE_COMPLETE: {
      const targetId =
        typeof action.payload === 'string'
          ? action.payload
          : action.payload?.id;
      if (!targetId) return state;

      let changed = false;
      const nextTasks = state.tasks.map((task) => {
        if (task.id !== targetId) return task;
        changed = true;
        return toggleTaskCompletion(task);
      });

      return changed ? { ...state, tasks: nextTasks } : state;
    }

    case TASK_ACTIONS.SET_TASKS: {
      const incoming = Array.isArray(action.payload) ? action.payload : [];
      const validTasks = incoming.filter((item) => isValidMovingTask(item));
      return {
        ...state,
        tasks: validTasks,
      };
    }

    case TASK_ACTIONS.RESET_TASKS: {
      const seed = Array.isArray(action.payload)
        ? action.payload
        : SAMPLE_MOVING_TASKS;
      return {
        ...state,
        tasks: [...seed],
      };
    }

    default:
      return state;
  }
}

export default tasksReducer;
