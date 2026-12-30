import { isValidMovingTask } from '../models/movingTask.js';
import { SAMPLE_MOVING_TASKS } from '../models/sampleTasks.js';

export const TASKS_STORAGE_PREFIX = '@movingmate/tasks:';

/**
 * Builds a deterministic, user-specific AsyncStorage key for moving tasks.
 * Returns null when no valid userId is provided.
 */
export function getTasksStorageKey(userId) {
  if (typeof userId !== 'string') return null;
  const trimmed = userId.trim();
  if (!trimmed) return null;
  const safeId = trimmed.replace(/[^a-zA-Z0-9._-]/g, '_');
  return `${TASKS_STORAGE_PREFIX}${safeId}`;
}

/**
 * Safely loads a user's saved moving tasks from an AsyncStorage-compatible store.
 *
 * Returns:
 * - tasks: validated array of MovingTask objects
 * - fromStorage: boolean indicating whether data came from persisted storage
 * - needsSeed: boolean indicating a brand-new user with no saved record yet
 * - error: string | null (non-fatal friendly error message if storage/parse failed)
 */
export async function loadUserTasks(
  storage,
  userId,
  fallbackTasks = SAMPLE_MOVING_TASKS
) {
  const key = getTasksStorageKey(userId);
  if (!key) {
    return {
      tasks: [...fallbackTasks],
      fromStorage: false,
      needsSeed: false,
      error: null,
    };
  }

  try {
    const raw = await storage.getItem(key);

    if (raw === null || raw === undefined) {
      return {
        tasks: [...fallbackTasks],
        fromStorage: false,
        needsSeed: true,
        error: null,
      };
    }

    const parsed = JSON.parse(raw);
    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.tasks)
        ? parsed.tasks
        : null;

    if (!list) {
      return {
        tasks: [...fallbackTasks],
        fromStorage: false,
        needsSeed: false,
        error: 'Saved tasks looked corrupted. Loaded default checklist instead.',
      };
    }

    const validTasks = list.filter((item) => isValidMovingTask(item));
    const skippedCount = list.length - validTasks.length;

    return {
      tasks: validTasks,
      fromStorage: true,
      needsSeed: false,
      error:
        skippedCount > 0
          ? `${skippedCount} unreadable ${
              skippedCount === 1 ? 'task was' : 'tasks were'
            } skipped while restoring your checklist.`
          : null,
    };
  } catch (err) {
    return {
      tasks: [...fallbackTasks],
      fromStorage: false,
      needsSeed: false,
      error:
        err instanceof SyntaxError
          ? 'Saved tasks could not be read. Showing your starter checklist.'
          : 'Could not load saved tasks from device storage.',
    };
  }
}

/**
 * Safely persists a user's moving tasks under their user-specific AsyncStorage key.
 * Never throws unhandled rejections; returns { ok, error, savedAt }.
 */
export async function saveUserTasks(storage, userId, tasks = []) {
  const key = getTasksStorageKey(userId);
  if (!key) {
    return {
      ok: false,
      error: null,
      savedAt: null,
    };
  }

  try {
    const validTasks = Array.isArray(tasks)
      ? tasks.filter((item) => isValidMovingTask(item))
      : [];
    const savedAt = new Date().toISOString();

    await storage.setItem(
      key,
      JSON.stringify({
        version: 1,
        userId,
        savedAt,
        tasks: validTasks,
      })
    );

    return {
      ok: true,
      error: null,
      savedAt,
    };
  } catch {
    return {
      ok: false,
      error: 'Unable to save task changes locally. Please check device storage.',
      savedAt: null,
    };
  }
}

/**
 * Safely deletes a user's persisted tasks key from storage.
 */
export async function clearUserTasks(storage, userId) {
  const key = getTasksStorageKey(userId);
  if (!key) {
    return { ok: false, error: null };
  }

  try {
    await storage.removeItem(key);
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: 'Unable to clear saved tasks from device storage.',
    };
  }
}
