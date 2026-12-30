import { colors } from '../theme/theme.js';
import { clampPercentage } from '../utils/dashboardHelpers.js';
import {
  TASK_PRIORITIES,
  VALID_TASK_PRIORITIES,
} from './movingTask.js';

export const MOVING_DAY_CATEGORIES = {
  LOADING: 'loading',
  TRANSPORTATION: 'transportation',
  MOVERS: 'movers',
  KEY_COLLECTION: 'key-collection',
  CLEANING: 'cleaning',
  FINAL_INSPECTION: 'final-inspection',
};

export const VALID_MOVING_DAY_CATEGORIES = Object.values(MOVING_DAY_CATEGORIES);

export const MOVING_DAY_CATEGORY_META = {
  [MOVING_DAY_CATEGORIES.LOADING]: {
    id: MOVING_DAY_CATEGORIES.LOADING,
    label: 'Loading',
    shortLabel: 'Loading',
    order: 0,
    bg: colors.primary.soft,
    text: colors.primary.dark,
    dot: colors.primary.main,
  },
  [MOVING_DAY_CATEGORIES.TRANSPORTATION]: {
    id: MOVING_DAY_CATEGORIES.TRANSPORTATION,
    label: 'Transportation',
    shortLabel: 'Transport',
    order: 1,
    bg: colors.accent.slateSoft,
    text: colors.status.info.text,
    dot: colors.accent.slate,
  },
  [MOVING_DAY_CATEGORIES.MOVERS]: {
    id: MOVING_DAY_CATEGORIES.MOVERS,
    label: 'Movers',
    shortLabel: 'Movers',
    order: 2,
    bg: colors.secondary.soft,
    text: colors.secondary.dark,
    dot: colors.secondary.main,
  },
  [MOVING_DAY_CATEGORIES.KEY_COLLECTION]: {
    id: MOVING_DAY_CATEGORIES.KEY_COLLECTION,
    label: 'Key Collection',
    shortLabel: 'Keys',
    order: 3,
    bg: colors.accent.honeySoft,
    text: colors.status.warning.text,
    dot: colors.accent.honey,
  },
  [MOVING_DAY_CATEGORIES.CLEANING]: {
    id: MOVING_DAY_CATEGORIES.CLEANING,
    label: 'Cleaning',
    shortLabel: 'Cleaning',
    order: 4,
    bg: colors.accent.sageSoft,
    text: colors.status.success.text,
    dot: colors.accent.sage,
  },
  [MOVING_DAY_CATEGORIES.FINAL_INSPECTION]: {
    id: MOVING_DAY_CATEGORIES.FINAL_INSPECTION,
    label: 'Final Inspection',
    shortLabel: 'Inspection',
    order: 5,
    bg: colors.categories.office.bg,
    text: colors.categories.office.text,
    dot: colors.categories.office.dot,
  },
};

export const DEFAULT_MOVING_MEMBERS = [
  'Alex',
  'Jordan',
  'Sam',
  'Moving Crew',
  'Unassigned',
];

let movingDayIdCounter = 0;

export function generateMovingDayTaskId(prefix = 'mday') {
  movingDayIdCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${movingDayIdCounter.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Validates input fields when creating or editing a moving-day task.
 */
export function validateMovingDayTaskInput(input = {}) {
  const errors = {};
  const title = typeof input.title === 'string' ? input.title.trim() : '';
  const category = input.category ?? MOVING_DAY_CATEGORIES.LOADING;
  const priority = input.priority ?? TASK_PRIORITIES.MEDIUM;
  const assignedTo =
    typeof input.assignedTo === 'string' ? input.assignedTo.trim() : '';
  const timeSlot =
    typeof input.timeSlot === 'string' ? input.timeSlot.trim() : '';

  if (!title) {
    errors.title = 'Task title is required.';
  } else if (title.length < 2) {
    errors.title = 'Task title must be at least 2 characters.';
  }

  if (!VALID_MOVING_DAY_CATEGORIES.includes(category)) {
    errors.category = 'Please select a valid moving-day category.';
  }

  if (!VALID_TASK_PRIORITIES.includes(priority)) {
    errors.priority = 'Please select a valid priority.';
  }

  if (!assignedTo) {
    errors.assignedTo = 'Assign a team member or choose Unassigned.';
  }

  if (timeSlot.length > 24) {
    errors.timeSlot = 'Time slot must be 24 characters or fewer.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Creates a normalized MovingDayTask record with timestamps.
 */
export function createMovingDayTask(input = {}) {
  const validation = validateMovingDayTaskInput({
    ...input,
    assignedTo: input.assignedTo ?? 'Unassigned',
  });

  if (!validation.isValid) {
    const error = new Error(Object.values(validation.errors)[0]);
    error.code = 'INVALID_MOVING_DAY_TASK';
    error.errors = validation.errors;
    throw error;
  }

  const nowISO = new Date().toISOString();
  const isCompleted = Boolean(input.isCompleted);

  return {
    id:
      typeof input.id === 'string' && input.id.trim()
        ? input.id.trim()
        : generateMovingDayTaskId(),
    title: input.title.trim(),
    description:
      typeof input.description === 'string' ? input.description.trim() : '',
    category: input.category ?? MOVING_DAY_CATEGORIES.LOADING,
    priority: input.priority ?? TASK_PRIORITIES.MEDIUM,
    assignedTo: (input.assignedTo ?? 'Unassigned').trim() || 'Unassigned',
    timeSlot: typeof input.timeSlot === 'string' ? input.timeSlot.trim() : '',
    isCompleted,
    completedAt: isCompleted
      ? typeof input.completedAt === 'string' &&
        !Number.isNaN(Date.parse(input.completedAt))
        ? input.completedAt
        : nowISO
      : null,
    createdAt: input.createdAt || nowISO,
    updatedAt: input.updatedAt || nowISO,
  };
}

/**
 * Updates a MovingDayTask immutably while preserving id & createdAt.
 */
export function updateMovingDayTask(task, updates = {}) {
  const nowISO = new Date().toISOString();
  const nextCompleted =
    updates.isCompleted !== undefined
      ? Boolean(updates.isCompleted)
      : task.isCompleted;

  let nextCompletedAt = task.completedAt ?? null;
  if (nextCompleted && !task.isCompleted) {
    nextCompletedAt = nowISO;
  } else if (!nextCompleted) {
    nextCompletedAt = null;
  }

  return createMovingDayTask({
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
 * Toggles completion status on a moving-day task immutably.
 */
export function toggleMovingDayTaskComplete(task) {
  return updateMovingDayTask(task, { isCompleted: !task.isCompleted });
}

/**
 * Runtime schema guard for MovingDayTask records.
 */
export function isValidMovingDayTask(task) {
  if (!task || typeof task !== 'object') return false;
  if (typeof task.id !== 'string' || !task.id.trim()) return false;
  if (typeof task.title !== 'string' || !task.title.trim()) return false;
  if (!VALID_MOVING_DAY_CATEGORIES.includes(task.category)) return false;
  if (!VALID_TASK_PRIORITIES.includes(task.priority)) return false;
  if (typeof task.assignedTo !== 'string' || !task.assignedTo.trim()) {
    return false;
  }
  if (typeof task.isCompleted !== 'boolean') return false;
  return true;
}

const PRIORITY_SORT_ORDER = {
  [TASK_PRIORITIES.HIGH]: 0,
  [TASK_PRIORITIES.MEDIUM]: 1,
  [TASK_PRIORITIES.LOW]: 2,
};

/**
 * Sorts moving-day tasks with incomplete items first, then category order, then priority.
 */
export function sortMovingDayTasks(tasks = []) {
  return [...tasks].sort((a, b) => {
    if (a.isCompleted !== b.isCompleted) {
      return a.isCompleted ? 1 : -1;
    }
    const orderA = MOVING_DAY_CATEGORY_META[a.category]?.order ?? 99;
    const orderB = MOVING_DAY_CATEGORY_META[b.category]?.order ?? 99;
    if (orderA !== orderB) return orderA - orderB;

    const prioA = PRIORITY_SORT_ORDER[a.priority] ?? 9;
    const prioB = PRIORITY_SORT_ORDER[b.priority] ?? 9;
    if (prioA !== prioB) return prioA - prioB;

    return a.title.localeCompare(b.title);
  });
}

/**
 * Computes overall, high-priority, and per-category moving-day progress.
 */
export function getMovingDaySummary(tasks = []) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.isCompleted).length;
  const remaining = total - completed;
  const highPriorityRemaining = tasks.filter(
    (t) => !t.isCompleted && t.priority === TASK_PRIORITIES.HIGH
  ).length;
  const percentage = total > 0 ? clampPercentage((completed / total) * 100) : 0;

  const byCategory = {};
  for (const cat of VALID_MOVING_DAY_CATEGORIES) {
    const bucket = tasks.filter((t) => t.category === cat);
    const done = bucket.filter((t) => t.isCompleted).length;
    byCategory[cat] = {
      total: bucket.length,
      completed: done,
      remaining: bucket.length - done,
      percentage: bucket.length > 0 ? clampPercentage((done / bucket.length) * 100) : 0,
    };
  }

  return {
    total,
    completed,
    remaining,
    highPriorityRemaining,
    percentage,
    byCategory,
  };
}

/**
 * Starter sample tasks covering loading, transportation, movers,
 * key collection, cleaning, and final inspection.
 */
export const SAMPLE_MOVING_DAY_TASKS = [
  {
    id: 'mday-movers-confirm',
    title: 'Greet movers & review inventory',
    description: 'Walk crew through fragile stacks, heavy pieces, and loading order.',
    category: MOVING_DAY_CATEGORIES.MOVERS,
    priority: TASK_PRIORITIES.HIGH,
    assignedTo: 'Alex',
    timeSlot: '08:00 AM',
    isCompleted: true,
  },
  {
    id: 'mday-movers-parking',
    title: 'Reserve truck parking & elevator',
    description: 'Ensure loading zone stays clear and service elevator pads are up.',
    category: MOVING_DAY_CATEGORIES.MOVERS,
    priority: TASK_PRIORITIES.HIGH,
    assignedTo: 'Jordan',
    timeSlot: '07:45 AM',
    isCompleted: true,
  },
  {
    id: 'mday-loading-heavy',
    title: 'Load furniture & large appliances',
    description: 'Secure sofas, mattresses, and heavy storage boxes first with straps.',
    category: MOVING_DAY_CATEGORIES.LOADING,
    priority: TASK_PRIORITIES.HIGH,
    assignedTo: 'Moving Crew',
    timeSlot: '08:30 AM',
    isCompleted: false,
  },
  {
    id: 'mday-loading-fragile',
    title: 'Load fragile & labeled kitchen boxes',
    description: 'Place upright on top row and confirm fragile tape faces outward.',
    category: MOVING_DAY_CATEGORIES.LOADING,
    priority: TASK_PRIORITIES.HIGH,
    assignedTo: 'Alex',
    timeSlot: '10:00 AM',
    isCompleted: false,
  },
  {
    id: 'mday-transport-essentials',
    title: 'Pack essentials box into personal car',
    description: 'Keep chargers, documents, meds, snacks, and tools with you.',
    category: MOVING_DAY_CATEGORIES.TRANSPORTATION,
    priority: TASK_PRIORITIES.HIGH,
    assignedTo: 'Jordan',
    timeSlot: '10:30 AM',
    isCompleted: false,
  },
  {
    id: 'mday-transport-route',
    title: 'Confirm drop-off route & ETA',
    description: 'Share gate codes, parking instructions, and live ETA with driver.',
    category: MOVING_DAY_CATEGORIES.TRANSPORTATION,
    priority: TASK_PRIORITIES.MEDIUM,
    assignedTo: 'Alex',
    timeSlot: '11:00 AM',
    isCompleted: false,
  },
  {
    id: 'mday-keys-collect',
    title: 'Collect new home keys & fobs',
    description: 'Verify copies for exterior doors, mailbox, garage, and storage.',
    category: MOVING_DAY_CATEGORIES.KEY_COLLECTION,
    priority: TASK_PRIORITIES.HIGH,
    assignedTo: 'Jordan',
    timeSlot: '12:00 PM',
    isCompleted: false,
  },
  {
    id: 'mday-keys-return',
    title: 'Return old keys & garage opener',
    description: 'Hand keys to landlord/agent and obtain a written handover receipt.',
    category: MOVING_DAY_CATEGORIES.KEY_COLLECTION,
    priority: TASK_PRIORITIES.MEDIUM,
    assignedTo: 'Sam',
    timeSlot: '04:00 PM',
    isCompleted: false,
  },
  {
    id: 'mday-cleaning-sweep',
    title: 'Vacuum, mop & wipe kitchen surfaces',
    description: 'Clean inside cabinets, fridge, stove, and bathroom mirrors after loading.',
    category: MOVING_DAY_CATEGORIES.CLEANING,
    priority: TASK_PRIORITIES.MEDIUM,
    assignedTo: 'Sam',
    timeSlot: '01:30 PM',
    isCompleted: false,
  },
  {
    id: 'mday-cleaning-trash',
    title: 'Remove leftover trash & packing scraps',
    description: 'Dispose of torn cardboard, tape rolls, and stray hardware safely.',
    category: MOVING_DAY_CATEGORIES.CLEANING,
    priority: TASK_PRIORITIES.LOW,
    assignedTo: 'Sam',
    timeSlot: '02:45 PM',
    isCompleted: false,
  },
  {
    id: 'mday-inspection-old',
    title: 'Walk through old home & read meters',
    description: 'Check closets, attic, windows, lights, and photograph meter readings.',
    category: MOVING_DAY_CATEGORIES.FINAL_INSPECTION,
    priority: TASK_PRIORITIES.HIGH,
    assignedTo: 'Alex',
    timeSlot: '03:30 PM',
    isCompleted: false,
  },
  {
    id: 'mday-inspection-new',
    title: 'Check locks, smoke alarms & box count',
    description: 'Match unloaded boxes to your list and test doors, water, and power.',
    category: MOVING_DAY_CATEGORIES.FINAL_INSPECTION,
    priority: TASK_PRIORITIES.HIGH,
    assignedTo: 'Jordan',
    timeSlot: '05:30 PM',
    isCompleted: false,
  },
].map((seed) => createMovingDayTask(seed));
