/**
 * Pure JavaScript helpers for MovingMate DashboardScreen.
 */

const DAY_MS = 24 * 60 * 60 * 1000;
const ISO_DATE_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

const MONTH_SHORT = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/**
 * Returns a time-appropriate greeting string.
 */
export function getGreeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

/**
 * Extracts a friendly first name from a user object.
 */
export function getFirstName(user) {
  const rawName = (user?.name || '').trim();
  if (rawName) {
    return rawName.split(/\s+/)[0];
  }

  const emailPrefix = (user?.email || '').split('@')[0].trim();
  if (emailPrefix) {
    const cleaned = emailPrefix.replace(/[._-]+/g, ' ').split(/\s+/)[0];
    return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  }

  return 'Mover';
}

/**
 * Returns 1–2 uppercase initials for the user avatar badge.
 */
export function getUserInitials(user) {
  const rawName = (user?.name || '').trim();
  if (rawName) {
    const parts = rawName.split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return parts[0].slice(0, 2).toUpperCase();
  }

  const emailPrefix = (user?.email || '').trim();
  return emailPrefix ? emailPrefix.slice(0, 2).toUpperCase() : 'MM';
}

/**
 * Converts a Date to a local YYYY-MM-DD string.
 */
export function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Returns a default target moving date offset from today.
 */
export function getDefaultMoveDate(daysFromNow = 18, now = new Date()) {
  const target = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  target.setDate(target.getDate() + daysFromNow);
  return toISODate(target);
}

/**
 * Safely parses a YYYY-MM-DD string as a local-midnight Date.
 * Returns null if the string is invalid or represents a nonexistent date.
 */
export function parseISODate(value) {
  if (typeof value !== 'string') return null;
  const match = value.trim().match(ISO_DATE_REGEX);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

/**
 * Formats a YYYY-MM-DD date string into a readable label (e.g. "Sun, Jan 17, 2027").
 * Pure JS formatting guarantees identical output across Android, iOS, and Web.
 */
export function formatMoveDate(isoDate) {
  const parsed = parseISODate(isoDate);
  if (!parsed) return 'Date not set';

  const weekday = WEEKDAY_SHORT[parsed.getDay()];
  const month = MONTH_SHORT[parsed.getMonth()];
  const day = parsed.getDate();
  const year = parsed.getFullYear();
  return `${weekday}, ${month} ${day}, ${year}`;
}

/**
 * Formats a YYYY-MM-DD date string into a compact label (e.g. "Jan 17, 2027").
 */
export function formatShortDate(isoDate) {
  const parsed = parseISODate(isoDate);
  if (!parsed) return 'Date not set';
  return `${MONTH_SHORT[parsed.getMonth()]} ${parsed.getDate()}, ${parsed.getFullYear()}`;
}

/**
 * Returns local midnight Date for today (or a given reference Date).
 */
export function getStartOfDay(date = new Date()) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Checks whether a Date object is valid and finite.
 */
export function isValidDateObject(value) {
  return value instanceof Date && !Number.isNaN(value.getTime());
}

/**
 * Clamps a Date object cleanly within optional minimumDate and maximumDate bounds.
 */
export function clampDateToRange(date, minimumDate = null, maximumDate = null) {
  const candidate = isValidDateObject(date)
    ? getStartOfDay(date)
    : getStartOfDay();

  if (minimumDate && isValidDateObject(minimumDate)) {
    const minDay = getStartOfDay(minimumDate);
    if (candidate.getTime() < minDay.getTime()) return minDay;
  }

  if (maximumDate && isValidDateObject(maximumDate)) {
    const maxDay = getStartOfDay(maximumDate);
    if (candidate.getTime() > maxDay.getTime()) return maxDay;
  }

  return candidate;
}

/**
 * Validates that an ISO YYYY-MM-DD date string is valid and within optional bounds.
 * Returns an error string or empty string if valid.
 */
export function validateISODate(isoDate, options = {}) {
  const {
    required = true,
    fieldLabel = 'Date',
    minimumDate = null,
    maximumDate = null,
  } = options;

  const trimmed = typeof isoDate === 'string' ? isoDate.trim() : '';
  if (!trimmed) {
    return required ? `${fieldLabel} is required.` : '';
  }

  const parsed = parseISODate(trimmed);
  if (!parsed) {
    return `Please choose a valid ${fieldLabel.toLowerCase()} (YYYY-MM-DD).`;
  }

  if (minimumDate && isValidDateObject(minimumDate)) {
    const minDay = getStartOfDay(minimumDate);
    if (parsed.getTime() < minDay.getTime()) {
      return `${fieldLabel} cannot be earlier than ${formatShortDate(toISODate(minDay))}.`;
    }
  }

  if (maximumDate && isValidDateObject(maximumDate)) {
    const maxDay = getStartOfDay(maximumDate);
    if (parsed.getTime() > maxDay.getTime()) {
      return `${fieldLabel} cannot be later than ${formatShortDate(toISODate(maxDay))}.`;
    }
  }

  return '';
}

/**
 * Computes moving date countdown metrics relative to local midnight today.
 */
export function getMoveCountdown(moveDateISO, now = new Date()) {
  const target = parseISODate(moveDateISO);
  if (!target) {
    return {
      daysRemaining: null,
      displayValue: '—',
      unitLabel: 'days left',
      status: 'unset',
      badgeText: 'Set a date',
      message: 'Choose your moving date to start the countdown.',
    };
  }

  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((target.getTime() - todayMidnight.getTime()) / DAY_MS);

  if (diffDays > 1) {
    return {
      daysRemaining: diffDays,
      displayValue: String(diffDays),
      unitLabel: 'days to go',
      status: 'upcoming',
      badgeText: diffDays <= 7 ? 'Move week' : 'On track',
      message: 'Plenty of time to pack calmly room by room.',
    };
  }

  if (diffDays === 1) {
    return {
      daysRemaining: 1,
      displayValue: '1',
      unitLabel: 'day to go',
      status: 'upcoming',
      badgeText: 'Tomorrow',
      message: 'Keep your essentials bag and important documents handy.',
    };
  }

  if (diffDays === 0) {
    return {
      daysRemaining: 0,
      displayValue: '0',
      unitLabel: 'moving day',
      status: 'today',
      badgeText: 'Today',
      message: 'It is moving day — take a breath and follow your checklist.',
    };
  }

  const daysPast = Math.abs(diffDays);
  return {
    daysRemaining: diffDays,
    displayValue: String(daysPast),
    unitLabel: daysPast === 1 ? 'day since move' : 'days since move',
    status: 'past',
    badgeText: 'Settling in',
    message: 'Welcome home! Take your time unpacking each space.',
  };
}

/**
 * Clamps a numeric percentage cleanly between 0 and 100.
 */
export function clampPercentage(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

/**
 * Calculates aggregate relocation progress across milestones.
 */
export function calculateOverallProgress(milestones = []) {
  if (!Array.isArray(milestones) || milestones.length === 0) {
    return { completed: 0, total: 0, percentage: 0 };
  }

  const total = milestones.length;
  const completed = milestones.filter((item) => Boolean(item.completed)).length;
  const percentage = clampPercentage((completed / total) * 100);

  return { completed, total, percentage };
}
