import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
} from 'react';
import {
  createMovingTask,
  getTaskTimelineSummary,
  SAMPLE_MOVING_TASKS,
  sortTasksByDueDate,
} from '../models';
import { TASK_ACTIONS, tasksReducer } from './tasksReducer';

const TasksContext = createContext(null);

/**
 * TasksProvider
 *
 * Manages MovingMate relocation tasks using useReducer with
 * ADD_TASK, UPDATE_TASK, DELETE_TASK, and TOGGLE_COMPLETE actions.
 */
export function TasksProvider({
  children,
  initialTasks = SAMPLE_MOVING_TASKS,
}) {
  const [state, dispatch] = useReducer(tasksReducer, {
    tasks: initialTasks,
  });

  const sortedTasks = useMemo(
    () => sortTasksByDueDate(state.tasks),
    [state.tasks]
  );

  const summary = useMemo(
    () => getTaskTimelineSummary(state.tasks),
    [state.tasks]
  );

  const addTask = useCallback((taskInput) => {
    const newTask = createMovingTask({
      ...taskInput,
      isCompleted: Boolean(taskInput?.isCompleted),
    });
    dispatch({ type: TASK_ACTIONS.ADD_TASK, payload: newTask });
    return newTask;
  }, []);

  const updateTask = useCallback((id, updates) => {
    dispatch({
      type: TASK_ACTIONS.UPDATE_TASK,
      payload: { id, updates },
    });
  }, []);

  const deleteTask = useCallback((id) => {
    dispatch({
      type: TASK_ACTIONS.DELETE_TASK,
      payload: { id },
    });
  }, []);

  const toggleComplete = useCallback((id) => {
    dispatch({
      type: TASK_ACTIONS.TOGGLE_COMPLETE,
      payload: { id },
    });
  }, []);

  const setTasks = useCallback((tasks) => {
    dispatch({
      type: TASK_ACTIONS.SET_TASKS,
      payload: tasks,
    });
  }, []);

  const resetTasks = useCallback((tasks = SAMPLE_MOVING_TASKS) => {
    dispatch({
      type: TASK_ACTIONS.RESET_TASKS,
      payload: tasks,
    });
  }, []);

  const getTaskById = useCallback(
    (id) => state.tasks.find((task) => task.id === id) || null,
    [state.tasks]
  );

  const value = useMemo(
    () => ({
      tasks: state.tasks,
      sortedTasks,
      summary,
      dispatch,
      addTask,
      updateTask,
      deleteTask,
      toggleComplete,
      setTasks,
      resetTasks,
      getTaskById,
    }),
    [
      state.tasks,
      sortedTasks,
      summary,
      addTask,
      updateTask,
      deleteTask,
      toggleComplete,
      setTasks,
      resetTasks,
      getTaskById,
    ]
  );

  return (
    <TasksContext.Provider value={value}>{children}</TasksContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasks must be used within a TasksProvider.');
  }
  return context;
}

export { TASK_ACTIONS };
export default TasksContext;
