import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createMovingTask,
  getTaskTimelineSummary,
  SAMPLE_MOVING_TASKS,
  sortTasksByDueDate,
} from '../models';
import {
  loadUserTasks,
  saveUserTasks,
} from '../utils/taskStorage';
import { useAuth } from './AuthContext';
import { TASK_ACTIONS, tasksReducer } from './tasksReducer';

const TasksContext = createContext(null);

/**
 * TasksProvider
 *
 * Manages MovingMate relocation tasks using useReducer with
 * ADD_TASK, UPDATE_TASK, DELETE_TASK, and TOGGLE_COMPLETE actions.
 * Persists tasks per authenticated user in AsyncStorage, restores them
 * on launch or account switch, and surfaces storage errors safely.
 */
export function TasksProvider({
  children,
  initialTasks = SAMPLE_MOVING_TASKS,
}) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const userId = user?.id || null;

  const [state, dispatch] = useReducer(tasksReducer, {
    tasks: [],
  });
  const [isHydrated, setIsHydrated] = useState(false);
  const [storageError, setStorageError] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const hydratedUserIdRef = useRef(null);
  const skipNextPersistRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Hydrate tasks whenever the active authenticated user changes
  useEffect(() => {
    if (isAuthLoading) return undefined;

    let cancelled = false;

    async function hydrate() {
      setStorageError(null);

      if (!userId) {
        hydratedUserIdRef.current = null;
        dispatch({ type: TASK_ACTIONS.SET_TASKS, payload: [] });
        setLastSyncedAt(null);
        setIsHydrated(true);
        return;
      }

      setIsHydrated(false);

      const result = await loadUserTasks(AsyncStorage, userId, initialTasks);
      if (cancelled || !isMountedRef.current) return;

      dispatch({ type: TASK_ACTIONS.SET_TASKS, payload: result.tasks });

      if (result.error) {
        setStorageError(result.error);
      }

      // Avoid redundant write when restoring already-saved tasks on launch
      skipNextPersistRef.current = !result.needsSeed;
      hydratedUserIdRef.current = userId;
      setIsHydrated(true);

      if (result.needsSeed) {
        const seedResult = await saveUserTasks(AsyncStorage, userId, result.tasks);
        if (!cancelled && isMountedRef.current) {
          if (seedResult.ok) {
            setLastSyncedAt(seedResult.savedAt);
          } else if (seedResult.error) {
            setStorageError(seedResult.error);
          }
        }
      }
    }

    hydrate();

    return () => {
      cancelled = true;
    };
  }, [userId, isAuthLoading, initialTasks]);

  // Persist task updates whenever state.tasks changes for the hydrated user
  useEffect(() => {
    if (!isHydrated || !userId || hydratedUserIdRef.current !== userId) {
      return undefined;
    }

    if (skipNextPersistRef.current) {
      skipNextPersistRef.current = false;
      return undefined;
    }

    let cancelled = false;

    async function persist() {
      const result = await saveUserTasks(AsyncStorage, userId, state.tasks);
      if (cancelled || !isMountedRef.current) return;

      if (result.ok) {
        setLastSyncedAt(result.savedAt);
      } else if (result.error) {
        setStorageError(result.error);
      }
    }

    persist();

    return () => {
      cancelled = true;
    };
  }, [state.tasks, userId, isHydrated]);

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

  const resetTasks = useCallback(
    (tasks = initialTasks) => {
      dispatch({
        type: TASK_ACTIONS.RESET_TASKS,
        payload: tasks,
      });
    },
    [initialTasks]
  );

  const reloadTasks = useCallback(async () => {
    if (!userId) return [];
    setStorageError(null);
    const result = await loadUserTasks(AsyncStorage, userId, initialTasks);
    if (isMountedRef.current) {
      dispatch({ type: TASK_ACTIONS.SET_TASKS, payload: result.tasks });
      if (result.error) setStorageError(result.error);
      hydratedUserIdRef.current = userId;
      setIsHydrated(true);
    }
    return result.tasks;
  }, [userId, initialTasks]);

  const clearStorageError = useCallback(() => {
    setStorageError(null);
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
      isLoading: !isHydrated,
      isHydrated,
      storageError,
      lastSyncedAt,
      dispatch,
      addTask,
      updateTask,
      deleteTask,
      toggleComplete,
      setTasks,
      resetTasks,
      reloadTasks,
      clearStorageError,
      getTaskById,
    }),
    [
      state.tasks,
      sortedTasks,
      summary,
      isHydrated,
      storageError,
      lastSyncedAt,
      addTask,
      updateTask,
      deleteTask,
      toggleComplete,
      setTasks,
      resetTasks,
      reloadTasks,
      clearStorageError,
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
