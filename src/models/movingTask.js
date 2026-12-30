import { colors } from '../theme/theme.js';
import { clampPercentage, parseISODate } from '../utils/dashboardHelpers.js';

/**
 * Moving timeline task categories covering the full relocation lifecycle.
 */
export const TASK_CATEGORIES = {
  PRE_MOVE: 'pre-move',
  MOVING_DAY: 'moving-day',
  POST_MOVE: 'post-move',
};

export const VALID_TASK_CATEGORIES = Object.values(TASK_CATEGORIES);

/**
 * Priority levels for moving timeline tasks.
 */
export const TASK_PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
};

export const VALID_TASK_PRIORITIES = Object.values(TASK_PRIORITIES);

/**
 * Theme-aligned metadata for rendering priority labels and badges.
 */
export const TASK_PRIORITY_META = {
  [TASK_PRIORITIES.LOW]: {
    id: TASK_PRIORITIES.LOW,
    label: 'Low',
    order: 2,
    bg: colors.background.subtle,
    text: colors.text.secondary,
    accent: colors.text.tertiary,
    border: colors.border.default,
  },
  [TASK_PRIORITIES.MEDIUM]: {
    id: TASK_PRIORITIES.MEDIUM,
    label: 'Medium',
    order: 1,
    bg: colors.status.warning.soft,
    text: colors.status.warning.text,
    accent: colors.status.warning.main,
    border: colors.status.warning.border,
  },
  [TASK_PRIORITIES.HIGH]: {
    id: TASK_PRIORITIES.HIGH,
    label: 'High',
    order: 0,
    bg: colors.status.error.soft,
    text: colors.status.error.text,
    accent: colors.status.error.main,
    border: colors.status.error.border,
  },
};

/**
 * Theme-aligned metadata for rendering category labels, badges, and sections.
 */
export const TASK_CATEGORY_META = {
  [TASK_CATEGORIES.PRE_MOVE]: {
    id: TASK_CATEGORIES.PRE_MOVE,
    label: 'Pre-Move',
    shortLabel: 'Pre-move',
    description: 'Planning, packing, and booking tasks before moving day.',
    order: 0,
    bg: colors.primary.soft,
    text: colors.primary.dark,
    accent: colors.primary.main,
    border: colors.primary.muted,
  },
  [TASK_CATEGORIES.MOVING_DAY]: {
    id: TASK_CATEGORIES.MOVING_DAY,
    label: 'Moving Day',
    shortLabel: 'Move day',
    description: 'Time-sensitive coordination on relocation day.',
    order: 1,
    bg: colors.secondary.soft,
    text: colors.secondary.dark,
    accent: colors.secondary.main,
    border: colors.secondary.muted,
  },
  [TASK_CATEGORIES.POST_MOVE]: {
    id: TASK_CATEGORIES.POST_MOVE,
    label: 'Post-Move',
    shortLabel: 'Post-move',
    description: 'Unpacking, setup, and settling-in tasks at your new home.',
    order: 2,
    bg: colors.accent.slateSoft,
    text: colors.status.info.text,
    accent: colors.accent.slate,
    border: colors.status.info.border,
  },
};

let taskIdCounter = 0;

/**
 * Generates a unique, collision-resistant ID for a moving task.
 */
export function generateTaskId(prefix = 'task') {
  taskIdCounter += 1;
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).slice(2, 8);
  const counter = taskIdCounter.toString(36);
  return `${prefix}-${timestamp}-${counter}-${random}`;
}

/**
 * Validates moving-task input fields for creation or editing.
 */
export function validateMovingTaskInput(input = {}) {
  const errors = {};
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const description =
    typeof input.description === 'string' ? input.description.trim() : '';
  const category = input.category ?? TASK_CATEGORIES.PRE_MOVE;
  const priority = input.priority ?? TASK_PRIORITIES.MEDIUM;
  const dueDate = typeof input.dueDate === 'string' ? input.dueDate.trim() : '';

  if (!title) {
    errors.title = 'Task title is required.';
  } else if (title.length < 2) {
    errors.title = 'Task title must be at least 2 characters.';
  } else if (title.length > 100) {
    errors.title = 'Task title must be 100 characters or fewer.';
  }

  if (description.length > 500) {
    errors.description = 'Description must be 500 characters or fewer.';
  }

  if (!VALID_TASK_CATEGORIES.includes(category)) {
    errors.category = `Category must be one of: ${VALID_TASK_CATEGORIES.join(', ')}.`;
  }

  if (!VALID_TASK_PRIORITIES.includes(priority)) {
    errors.priority = `Priority must be one of: ${VALID_TASK_PRIORITIES.join(', ')}.`;
  }

  if (!dueDate) {
    errors.dueDate = 'Due date is required.';
  } else if (!parseISODate(dueDate)) {
    errors.dueDate = 'Due date must be a valid YYYY-MM-DD date.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Creates a normalized MovingTask object with unique ID and ISO timestamps.
 *
 * Schema:
 * - id: string (unique)
 * - title: string
 * - description: string
 * - category: 'pre-move' | 'moving-day' | 'post-move'
 * - dueDate: string ('YYYY-MM-DD')
 * - isCompleted: boolean
 * - completedAt: string (ISO timestamp) | null
 * - createdAt: string (ISO timestamp)
 * - updatedAt: string (ISO timestamp)
 */
export function createMovingTask(input = {}) {
  const validation = validateMovingTaskInput(input);
  if (!validation.isValid) {
    const firstMessage = Object.values(validation.errors)[0];
    const error = new Error(firstMessage);
    error.code = 'INVALID_TASK';
    error.errors = validation.errors;
    throw error;
  }

  const nowISO = new Date().toISOString();
  const isCompleted = Boolean(input.isCompleted);
  const createdAt =
    typeof input.createdAt === 'string' && !Number.isNaN(Date.parse(input.createdAt))
      ? input.createdAt
      : nowISO;
  const updatedAt =
    typeof input.updatedAt === 'string' && !Number.isNaN(Date.parse(input.updatedAt))
      ? input.updatedAt
      : createdAt;
  const completedAt = isCompleted
    ? typeof input.completedAt === 'string' &&
      !Number.isNaN(Date.parse(input.completedAt))
      ? input.completedAt
      : updatedAt
    : null;

  return {
    id:
      typeof input.id === 'string' && input.id.trim().length > 0
        ? input.id.trim()
        : generateTaskId(),
    title: input.title.trim(),
    description: typeof input.description === 'string' ? input.description.trim() : '',
    category: input.category ?? TASK_CATEGORIES.PRE_MOVE,
    priority: input.priority ?? TASK_PRIORITIES.MEDIUM,
    dueDate: input.dueDate.trim(),
    assignedMemberId:
      typeof input.assignedMemberId === 'string' && input.assignedMemberId.trim()
        ? input.assignedMemberId.trim()
        : null,
    assignedTo:
      typeof input.assignedTo === 'string' && input.assignedTo.trim()
        ? input.assignedTo.trim()
        : '',
    isCompleted,
    completedAt,
    createdAt,
    updatedAt,
  };
}

/**
 * Returns a new updated MovingTask while preserving id and createdAt.
 */
export function updateMovingTask(task, updates = {}) {
  if (!isValidMovingTask(task)) {
    throw new Error('Cannot update an invalid moving task.');
  }

  const nextCompleted =
    updates.isCompleted !== undefined
      ? Boolean(updates.isCompleted)
      : task.isCompleted;
  const nowISO = new Date().toISOString();

  let nextCompletedAt = task.completedAt;
  if (nextCompleted && !task.isCompleted) {
    nextCompletedAt = nowISO;
  } else if (!nextCompleted) {
    nextCompletedAt = null;
  }

  return createMovingTask({
    ...task,
    ...updates,
    id: task.id,
    createdAt: task.createdAt,
    isCompleted: nextCompleted,
    completedAt: nextCompletedAt,
    updatedAt: nowISO,
  });
}

/**
 * Toggles a task's completion status and keeps timestamps synchronized.
 */
export function toggleTaskCompletion(task) {
  return updateMovingTask(task, { isCompleted: !task.isCompleted });
}

/**
 * Runtime guard checking whether a value conforms to the MovingTask model.
 */
export function isValidMovingTask(task) {
  if (!task || typeof task !== 'object') return false;
  if (typeof task.id !== 'string' || task.id.trim().length === 0) return false;
  if (typeof task.title !== 'string' || task.title.trim().length === 0) return false;
  if (typeof task.description !== 'string') return false;
  if (!VALID_TASK_CATEGORIES.includes(task.category)) return false;
  if (
    task.priority !== undefined &&
    !VALID_TASK_PRIORITIES.includes(task.priority)
  ) {
    return false;
  }
  if (typeof task.dueDate !== 'string' || !parseISODate(task.dueDate)) return false;
  if (typeof task.isCompleted !== 'boolean') return false;
  if (task.completedAt !== null) {
    if (typeof task.completedAt !== 'string' || Number.isNaN(Date.parse(task.completedAt))) {
      return false;
    }
  }
  if (typeof task.createdAt !== 'string' || Number.isNaN(Date.parse(task.createdAt))) {
    return false;
  }
  if (typeof task.updatedAt !== 'string' || Number.isNaN(Date.parse(task.updatedAt))) {
    return false;
  }
  return true;
}

/**
 * Returns true if an incomplete task's due date is before local midnight today.
 */
export function isTaskOverdue(task, referenceDate = new Date()) {
  if (!task || task.isCompleted) return false;
  const due = parseISODate(task.dueDate);
  if (!due) return false;
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  return due.getTime() < today.getTime();
}

/**
 * Sorts tasks chronologically by due date, then lifecycle category, then title.
 */
export function sortTasksByDueDate(tasks = []) {
  return [...tasks].sort((a, b) => {
    const dueA = parseISODate(a.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    const dueB = parseISODate(b.dueDate)?.getTime() ?? Number.MAX_SAFE_INTEGER;
    if (dueA !== dueB) return dueA - dueB;

    const orderA = TASK_CATEGORY_META[a.category]?.order ?? 99;
    const orderB = TASK_CATEGORY_META[b.category]?.order ?? 99;
    if (orderA !== orderB) return orderA - orderB;

    return a.title.localeCompare(b.title);
  });
}

/**
 * Filters tasks by category ('all' returns a shallow copy of all tasks).
 */
export function filterTasksByCategory(tasks = [], category = 'all') {
  if (!category || category === 'all') {
    return [...tasks];
  }
  return tasks.filter((task) => task.category === category);
}

/**
 * Groups tasks into ordered lifecycle buckets.
 */
export function groupTasksByCategory(tasks = []) {
  const sorted = sortTasksByDueDate(tasks);
  return {
    [TASK_CATEGORIES.PRE_MOVE]: sorted.filter(
      (task) => task.category === TASK_CATEGORIES.PRE_MOVE
    ),
    [TASK_CATEGORIES.MOVING_DAY]: sorted.filter(
      (task) => task.category === TASK_CATEGORIES.MOVING_DAY
    ),
    [TASK_CATEGORIES.POST_MOVE]: sorted.filter(
      (task) => task.category === TASK_CATEGORIES.POST_MOVE
    ),
  };
}

/**
 * Summarizes overall and per-category task counts and completion percentages.
 */
export function getTaskTimelineSummary(tasks = []) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.isCompleted).length;
  const pending = total - completed;
  const percentage = total > 0 ? clampPercentage((completed / total) * 100) : 0;

  const byCategory = {};
  for (const category of VALID_TASK_CATEGORIES) {
    const bucket = tasks.filter((task) => task.category === category);
    const bucketCompleted = bucket.filter((task) => task.isCompleted).length;
    byCategory[category] = {
      total: bucket.length,
      completed: bucketCompleted,
      pending: bucket.length - bucketCompleted,
      percentage:
        bucket.length > 0
          ? clampPercentage((bucketCompleted / bucket.length) * 100)
          : 0,
    };
  }

  return {
    total,
    completed,
    pending,
    percentage,
    byCategory,
  };
}
