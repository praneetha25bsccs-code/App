import { colors } from '../theme/theme.js';
import {
  formatMoveDate,
  parseISODate,
} from './dashboardHelpers.js';
import {
  REMINDER_OPTION_META,
  REMINDER_OPTIONS,
} from '../models/addressChange.js';

export const NOTIFICATION_STORAGE_PREFIX = '@movingmate/notifications:';

export const REMINDER_TYPES = {
  TASK: 'task',
  ADDRESS: 'address',
  UTILITY: 'utility',
  MOVING_DAY: 'moving-day',
};

export const VALID_REMINDER_TYPES = Object.values(REMINDER_TYPES);

export const REMINDER_TYPE_META = {
  [REMINDER_TYPES.TASK]: {
    id: REMINDER_TYPES.TASK,
    label: 'Moving Deadline',
    shortLabel: 'Deadlines',
    bg: colors.primary.soft,
    text: colors.primary.dark,
    dot: colors.primary.main,
  },
  [REMINDER_TYPES.ADDRESS]: {
    id: REMINDER_TYPES.ADDRESS,
    label: 'Address Change',
    shortLabel: 'Address',
    bg: colors.accent.honeySoft,
    text: colors.status.warning.text,
    dot: colors.accent.honey,
  },
  [REMINDER_TYPES.UTILITY]: {
    id: REMINDER_TYPES.UTILITY,
    label: 'Utility Transfer',
    shortLabel: 'Utilities',
    bg: colors.accent.slateSoft,
    text: colors.status.info.text,
    dot: colors.accent.slate,
  },
  [REMINDER_TYPES.MOVING_DAY]: {
    id: REMINDER_TYPES.MOVING_DAY,
    label: 'Moving Day',
    shortLabel: 'Move day',
    bg: colors.secondary.soft,
    text: colors.secondary.dark,
    dot: colors.secondary.main,
  },
};

export const DEFAULT_REMINDER_PREFERENCES = {
  [REMINDER_TYPES.TASK]: true,
  [REMINDER_TYPES.ADDRESS]: true,
  [REMINDER_TYPES.UTILITY]: true,
  [REMINDER_TYPES.MOVING_DAY]: true,
};

/**
 * Builds a user-specific AsyncStorage key for notification preferences & scheduled IDs.
 */
export function getNotificationStorageKey(userId) {
  if (typeof userId !== 'string') return null;
  const trimmed = userId.trim();
  if (!trimmed) return null;
  return `${NOTIFICATION_STORAGE_PREFIX}${trimmed.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
}

/**
 * Computes a local Date trigger offset before an ISO YYYY-MM-DD date at the specified time.
 * Returns null if the input date is invalid.
 */
export function computeTriggerDate(
  isoDate,
  daysBefore = 1,
  hour = 9,
  minute = 0
) {
  const parsed = parseISODate(isoDate);
  if (!parsed) return null;

  const trigger = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate() - Math.max(0, daysBefore),
    hour,
    minute,
    0,
    0
  );
  return trigger;
}

/**
 * Returns true only when triggerDate is a valid Date strictly in the future.
 */
export function isFutureTrigger(triggerDate, now = new Date()) {
  if (!(triggerDate instanceof Date) || Number.isNaN(triggerDate.getTime())) {
    return false;
  }
  return triggerDate.getTime() > now.getTime();
}

/**
 * Formats a Date trigger cleanly and identically across Android & iOS.
 */
export function formatReminderTrigger(triggerDate) {
  if (!(triggerDate instanceof Date) || Number.isNaN(triggerDate.getTime())) {
    return 'Not scheduled';
  }
  const yyyy = triggerDate.getFullYear();
  const mm = String(triggerDate.getMonth() + 1).padStart(2, '0');
  const dd = String(triggerDate.getDate()).padStart(2, '0');
  const rawHours = triggerDate.getHours();
  const period = rawHours >= 12 ? 'PM' : 'AM';
  const hour12 = rawHours % 12 === 0 ? 12 : rawHours % 12;
  const mins = String(triggerDate.getMinutes()).padStart(2, '0');

  return `${formatMoveDate(`${yyyy}-${mm}-${dd}`)} · ${hour12}:${mins} ${period}`;
}

/**
 * Parses a "08:30 AM" time slot into { hour, minute } (24h).
 */
export function parseTimeSlot(timeSlot = '', fallbackHour = 8, fallbackMinute = 0) {
  const match = String(timeSlot || '')
    .trim()
    .match(/^(\d{1,2}):(\d{2})\s*(AM|PM)$/i);
  if (!match) return { hour: fallbackHour, minute: fallbackMinute };

  let hour = Number(match[1]);
  const minute = Number(match[2]);
  const period = match[3].toUpperCase();

  if (period === 'PM' && hour < 12) hour += 12;
  if (period === 'AM' && hour === 12) hour = 0;

  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) {
    return { hour: fallbackHour, minute: fallbackMinute };
  }
  return { hour, minute };
}

/**
 * Builds upcoming local notification reminder candidates from all MovingMate modules.
 * Automatically filters out completed items and past trigger dates.
 */
export function buildReminderCandidates({
  tasks = [],
  addressChanges = [],
  utilities = [],
  movingDayTasks = [],
  moveDateISO = null,
  now = new Date(),
} = {}) {
  const candidates = [];

  // 1. Moving timeline deadlines (remind 1 day before at 9:00 AM)
  for (const task of tasks) {
    if (!task || task.isCompleted || !task.dueDate) continue;
    const triggerDate = computeTriggerDate(task.dueDate, 1, 9, 0);
    if (!isFutureTrigger(triggerDate, now)) continue;

    candidates.push({
      key: `${REMINDER_TYPES.TASK}:${task.id}`,
      type: REMINDER_TYPES.TASK,
      sourceId: task.id,
      title: `Upcoming task: ${task.title}`,
      body: `Due ${formatMoveDate(task.dueDate)}. Open MovingMate to stay on track.`,
      dueDate: task.dueDate,
      triggerAt: triggerDate.toISOString(),
    });
  }

  // 2. Address change reminders (honors each provider's reminderOption)
  for (const item of addressChanges) {
    if (!item || item.status === 'updated' || !item.deadline) continue;
    if (item.reminderOption === REMINDER_OPTIONS.NONE) continue;

    const optionMeta = REMINDER_OPTION_META[item.reminderOption];
    const daysBefore = optionMeta?.daysBefore ?? 3;
    const triggerDate = computeTriggerDate(item.deadline, daysBefore, 10, 0);
    if (!isFutureTrigger(triggerDate, now)) continue;

    candidates.push({
      key: `${REMINDER_TYPES.ADDRESS}:${item.id}`,
      type: REMINDER_TYPES.ADDRESS,
      sourceId: item.id,
      title: `Address update: ${item.providerName}`,
      body: `Deadline ${formatMoveDate(item.deadline)} (${optionMeta?.label || `${daysBefore} days before`}).`,
      dueDate: item.deadline,
      triggerAt: triggerDate.toISOString(),
    });
  }

  // 3. Utility transfers (remind 2 days before transfer at 9:30 AM)
  for (const util of utilities) {
    if (!util || util.status === 'completed' || !util.transferDate) continue;
    const triggerDate = computeTriggerDate(util.transferDate, 2, 9, 30);
    if (!isFutureTrigger(triggerDate, now)) continue;

    candidates.push({
      key: `${REMINDER_TYPES.UTILITY}:${util.id}`,
      type: REMINDER_TYPES.UTILITY,
      sourceId: util.id,
      title: `Utility transfer: ${util.providerName}`,
      body: `Scheduled for ${formatMoveDate(util.transferDate)}. Confirm old & new address details.`,
      dueDate: util.transferDate,
      triggerAt: triggerDate.toISOString(),
    });
  }

  // 4. Moving-day tasks (remind at task timeSlot on moveDateISO)
  if (moveDateISO && parseISODate(moveDateISO)) {
    for (const mTask of movingDayTasks) {
      if (!mTask || mTask.isCompleted) continue;
      const { hour, minute } = parseTimeSlot(mTask.timeSlot, 8, 0);
      const triggerDate = computeTriggerDate(moveDateISO, 0, hour, minute);
      if (!isFutureTrigger(triggerDate, now)) continue;

      candidates.push({
        key: `${REMINDER_TYPES.MOVING_DAY}:${mTask.id}`,
        type: REMINDER_TYPES.MOVING_DAY,
        sourceId: mTask.id,
        title: `Moving day: ${mTask.title}`,
        body: `Assigned to ${mTask.assignedTo || 'your team'}${
          mTask.timeSlot ? ` · ${mTask.timeSlot}` : ''
        }.`,
        dueDate: moveDateISO,
        triggerAt: triggerDate.toISOString(),
      });
    }
  }

  return candidates.sort((a, b) => Date.parse(a.triggerAt) - Date.parse(b.triggerAt));
}
