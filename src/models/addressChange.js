import { colors } from '../theme/theme.js';
import {
  clampPercentage,
  getDefaultMoveDate,
  parseISODate,
  toISODate,
} from '../utils/dashboardHelpers.js';

export const ADDRESS_CATEGORIES = {
  POSTAL: 'postal',
  BANK: 'bank',
  WORKPLACE: 'workplace',
  SUBSCRIPTION: 'subscription',
  UTILITY: 'utility',
};

export const VALID_ADDRESS_CATEGORIES = Object.values(ADDRESS_CATEGORIES);

export const ADDRESS_CATEGORY_META = {
  [ADDRESS_CATEGORIES.POSTAL]: {
    id: ADDRESS_CATEGORIES.POSTAL,
    label: 'Postal Services',
    shortLabel: 'Postal',
    order: 0,
    bg: colors.primary.soft,
    text: colors.primary.dark,
    dot: colors.primary.main,
  },
  [ADDRESS_CATEGORIES.BANK]: {
    id: ADDRESS_CATEGORIES.BANK,
    label: 'Banks & Finance',
    shortLabel: 'Banks',
    order: 1,
    bg: colors.accent.slateSoft,
    text: colors.status.info.text,
    dot: colors.accent.slate,
  },
  [ADDRESS_CATEGORIES.WORKPLACE]: {
    id: ADDRESS_CATEGORIES.WORKPLACE,
    label: 'Workplace & HR',
    shortLabel: 'Workplace',
    order: 2,
    bg: colors.accent.honeySoft,
    text: colors.status.warning.text,
    dot: colors.accent.honey,
  },
  [ADDRESS_CATEGORIES.SUBSCRIPTION]: {
    id: ADDRESS_CATEGORIES.SUBSCRIPTION,
    label: 'Subscriptions',
    shortLabel: 'Subscriptions',
    order: 3,
    bg: colors.secondary.soft,
    text: colors.secondary.dark,
    dot: colors.secondary.main,
  },
  [ADDRESS_CATEGORIES.UTILITY]: {
    id: ADDRESS_CATEGORIES.UTILITY,
    label: 'Utilities',
    shortLabel: 'Utilities',
    order: 4,
    bg: colors.accent.sageSoft,
    text: colors.status.success.text,
    dot: colors.accent.sage,
  },
};

export const CHANGE_STATUSES = {
  NOT_STARTED: 'not-started',
  IN_PROGRESS: 'in-progress',
  UPDATED: 'updated',
};

export const VALID_CHANGE_STATUSES = Object.values(CHANGE_STATUSES);

export const CHANGE_STATUS_META = {
  [CHANGE_STATUSES.NOT_STARTED]: {
    id: CHANGE_STATUSES.NOT_STARTED,
    label: 'Not started',
    bg: colors.background.subtle,
    text: colors.text.secondary,
    border: colors.border.default,
  },
  [CHANGE_STATUSES.IN_PROGRESS]: {
    id: CHANGE_STATUSES.IN_PROGRESS,
    label: 'In progress',
    bg: colors.status.warning.soft,
    text: colors.status.warning.text,
    border: colors.status.warning.border,
  },
  [CHANGE_STATUSES.UPDATED]: {
    id: CHANGE_STATUSES.UPDATED,
    label: 'Updated',
    bg: colors.status.success.soft,
    text: colors.status.success.text,
    border: colors.status.success.border,
  },
};

export const REMINDER_OPTIONS = {
  NONE: 'none',
  ONE_DAY: '1-day',
  THREE_DAYS: '3-days',
  ONE_WEEK: '1-week',
  TWO_WEEKS: '2-weeks',
};

export const VALID_REMINDER_OPTIONS = Object.values(REMINDER_OPTIONS);

export const REMINDER_OPTION_META = {
  [REMINDER_OPTIONS.NONE]: {
    id: REMINDER_OPTIONS.NONE,
    label: 'No reminder',
    shortLabel: 'Off',
    daysBefore: null,
  },
  [REMINDER_OPTIONS.ONE_DAY]: {
    id: REMINDER_OPTIONS.ONE_DAY,
    label: '1 day before',
    shortLabel: '1d before',
    daysBefore: 1,
  },
  [REMINDER_OPTIONS.THREE_DAYS]: {
    id: REMINDER_OPTIONS.THREE_DAYS,
    label: '3 days before',
    shortLabel: '3d before',
    daysBefore: 3,
  },
  [REMINDER_OPTIONS.ONE_WEEK]: {
    id: REMINDER_OPTIONS.ONE_WEEK,
    label: '1 week before',
    shortLabel: '1w before',
    daysBefore: 7,
  },
  [REMINDER_OPTIONS.TWO_WEEKS]: {
    id: REMINDER_OPTIONS.TWO_WEEKS,
    label: '2 weeks before',
    shortLabel: '2w before',
    daysBefore: 14,
  },
};

export const DEFAULT_ADDRESS_DETAILS = {
  currentAddress: '412 Maplewood Ave, Apt 3B',
  newAddress: '108 Cedar Ridge Lane, Unit 12',
};

let addressIdCounter = 0;

export function generateAddressChangeId(prefix = 'addr') {
  addressIdCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${addressIdCounter.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Computes the ISO date when a reminder should fire relative to the deadline.
 */
export function getReminderDateISO(deadlineISO, reminderOption) {
  const meta = REMINDER_OPTION_META[reminderOption];
  if (!meta || meta.daysBefore === null) return null;
  const deadlineDate = parseISODate(deadlineISO);
  if (!deadlineDate) return null;

  const reminderDate = new Date(
    deadlineDate.getFullYear(),
    deadlineDate.getMonth(),
    deadlineDate.getDate()
  );
  reminderDate.setDate(reminderDate.getDate() - meta.daysBefore);
  return toISODate(reminderDate);
}

/**
 * Cycles an address-change status: not-started -> in-progress -> updated -> not-started.
 */
export function getNextChangeStatus(currentStatus) {
  if (currentStatus === CHANGE_STATUSES.NOT_STARTED) {
    return CHANGE_STATUSES.IN_PROGRESS;
  }
  if (currentStatus === CHANGE_STATUSES.IN_PROGRESS) {
    return CHANGE_STATUSES.UPDATED;
  }
  return CHANGE_STATUSES.NOT_STARTED;
}

/**
 * Validates input fields for creating or updating an address-change reminder.
 */
export function validateAddressChangeInput(input = {}) {
  const errors = {};
  const providerName =
    typeof input.providerName === 'string' ? input.providerName.trim() : '';
  const newAddress =
    typeof input.newAddress === 'string' ? input.newAddress.trim() : '';
  const category = input.category ?? ADDRESS_CATEGORIES.POSTAL;
  const status = input.status ?? CHANGE_STATUSES.NOT_STARTED;
  const deadline =
    typeof input.deadline === 'string' ? input.deadline.trim() : '';
  const reminderOption = input.reminderOption ?? REMINDER_OPTIONS.THREE_DAYS;

  if (!providerName) {
    errors.providerName = 'Service or provider name is required.';
  } else if (providerName.length < 2) {
    errors.providerName = 'Provider name must be at least 2 characters.';
  }

  if (!newAddress) {
    errors.newAddress = 'New address is required.';
  }

  if (!VALID_ADDRESS_CATEGORIES.includes(category)) {
    errors.category = 'Please choose a valid service category.';
  }

  if (!VALID_CHANGE_STATUSES.includes(status)) {
    errors.status = 'Please choose a valid status.';
  }

  if (!deadline) {
    errors.deadline = 'Deadline date is required.';
  } else if (!parseISODate(deadline)) {
    errors.deadline = 'Please choose a valid YYYY-MM-DD deadline.';
  }

  if (!VALID_REMINDER_OPTIONS.includes(reminderOption)) {
    errors.reminderOption = 'Please choose a valid reminder option.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Creates a normalized AddressChange reminder record.
 */
export function createAddressChange(input = {}) {
  const validation = validateAddressChangeInput(input);
  if (!validation.isValid) {
    const error = new Error(Object.values(validation.errors)[0]);
    error.code = 'INVALID_ADDRESS_CHANGE';
    error.errors = validation.errors;
    throw error;
  }

  const nowISO = new Date().toISOString();
  return {
    id:
      typeof input.id === 'string' && input.id.trim()
        ? input.id.trim()
        : generateAddressChangeId(),
    providerName: input.providerName.trim(),
    category: input.category ?? ADDRESS_CATEGORIES.POSTAL,
    currentAddress:
      typeof input.currentAddress === 'string' ? input.currentAddress.trim() : '',
    newAddress: input.newAddress.trim(),
    status: input.status ?? CHANGE_STATUSES.NOT_STARTED,
    deadline: input.deadline.trim(),
    reminderOption: input.reminderOption ?? REMINDER_OPTIONS.THREE_DAYS,
    referenceNumber:
      typeof input.referenceNumber === 'string'
        ? input.referenceNumber.trim()
        : '',
    notes: typeof input.notes === 'string' ? input.notes.trim() : '',
    createdAt: input.createdAt || nowISO,
    updatedAt: input.updatedAt || nowISO,
  };
}

/**
 * Updates an address-change record immutably while preserving id & createdAt.
 */
export function updateAddressChange(record, updates = {}) {
  return createAddressChange({
    ...record,
    ...updates,
    id: record.id,
    createdAt: record.createdAt,
    updatedAt: new Date().toISOString(),
  });
}

/**
 * Runtime schema guard for persisted address-change records.
 */
export function isValidAddressChange(record) {
  if (!record || typeof record !== 'object') return false;
  if (typeof record.id !== 'string' || !record.id.trim()) return false;
  if (typeof record.providerName !== 'string' || !record.providerName.trim()) {
    return false;
  }
  if (!VALID_ADDRESS_CATEGORIES.includes(record.category)) return false;
  if (!VALID_CHANGE_STATUSES.includes(record.status)) return false;
  if (typeof record.deadline !== 'string' || !parseISODate(record.deadline)) {
    return false;
  }
  if (!VALID_REMINDER_OPTIONS.includes(record.reminderOption)) return false;
  return true;
}

/**
 * Returns true if an incomplete address change deadline has passed.
 */
export function isAddressChangeOverdue(record, now = new Date()) {
  if (!record || record.status === CHANGE_STATUSES.UPDATED) return false;
  const due = parseISODate(record.deadline);
  if (!due) return false;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return due.getTime() < today.getTime();
}

/**
 * Computes completion and status breakdown stats.
 */
export function getAddressChangeSummary(records = []) {
  const total = records.length;
  const updated = records.filter(
    (r) => r.status === CHANGE_STATUSES.UPDATED
  ).length;
  const inProgress = records.filter(
    (r) => r.status === CHANGE_STATUSES.IN_PROGRESS
  ).length;
  const notStarted = records.filter(
    (r) => r.status === CHANGE_STATUSES.NOT_STARTED
  ).length;
  const remindersEnabled = records.filter(
    (r) => r.reminderOption !== REMINDER_OPTIONS.NONE && r.status !== CHANGE_STATUSES.UPDATED
  ).length;

  return {
    total,
    updated,
    inProgress,
    notStarted,
    remindersEnabled,
    percentage: total > 0 ? clampPercentage((updated / total) * 100) : 0,
  };
}

/**
 * Creates starter address-change reminders covering postal services, banks,
 * workplaces, subscriptions, and utilities.
 */
export function createSampleAddressChanges(now = new Date()) {
  const seeds = [
    {
      id: 'addr-postal-forward',
      providerName: 'Postal Mail Forwarding',
      category: ADDRESS_CATEGORIES.POSTAL,
      status: CHANGE_STATUSES.IN_PROGRESS,
      deadline: getDefaultMoveDate(10, now),
      reminderOption: REMINDER_OPTIONS.ONE_WEEK,
      referenceNumber: 'USPS-482910',
      notes: 'Schedule forwarding start date for moving day.',
    },
    {
      id: 'addr-bank-primary',
      providerName: 'Primary Checking Bank',
      category: ADDRESS_CATEGORIES.BANK,
      status: CHANGE_STATUSES.NOT_STARTED,
      deadline: getDefaultMoveDate(14, now),
      reminderOption: REMINDER_OPTIONS.THREE_DAYS,
      notes: 'Update billing address and replacement card delivery.',
    },
    {
      id: 'addr-bank-credit',
      providerName: 'Credit Card & Savings Provider',
      category: ADDRESS_CATEGORIES.BANK,
      status: CHANGE_STATUSES.UPDATED,
      deadline: getDefaultMoveDate(7, now),
      reminderOption: REMINDER_OPTIONS.ONE_DAY,
      referenceNumber: 'CONF-7721',
      notes: 'Confirmed online statement address update.',
    },
    {
      id: 'addr-workplace-hr',
      providerName: 'Employer HR & Payroll',
      category: ADDRESS_CATEGORIES.WORKPLACE,
      status: CHANGE_STATUSES.NOT_STARTED,
      deadline: getDefaultMoveDate(16, now),
      reminderOption: REMINDER_OPTIONS.ONE_WEEK,
      notes: 'Required for tax forms, benefits, and payroll records.',
    },
    {
      id: 'addr-sub-deliveries',
      providerName: 'Shopping & Meal Subscriptions',
      category: ADDRESS_CATEGORIES.SUBSCRIPTION,
      status: CHANGE_STATUSES.NOT_STARTED,
      deadline: getDefaultMoveDate(15, now),
      reminderOption: REMINDER_OPTIONS.THREE_DAYS,
      notes: 'Update default shipping address before next renewal.',
    },
    {
      id: 'addr-sub-streaming',
      providerName: 'Phone & Media Subscriptions',
      category: ADDRESS_CATEGORIES.SUBSCRIPTION,
      status: CHANGE_STATUSES.NOT_STARTED,
      deadline: getDefaultMoveDate(20, now),
      reminderOption: REMINDER_OPTIONS.ONE_WEEK,
      notes: 'Update billing ZIP/postal code on autopay cards.',
    },
    {
      id: 'addr-utility-electric',
      providerName: 'Electricity & Gas Utility',
      category: ADDRESS_CATEGORIES.UTILITY,
      status: CHANGE_STATUSES.IN_PROGRESS,
      deadline: getDefaultMoveDate(12, now),
      reminderOption: REMINDER_OPTIONS.THREE_DAYS,
      notes: 'Stop old service the day after moving day.',
    },
  ];

  return seeds.map((seed) =>
    createAddressChange({
      ...seed,
      currentAddress: DEFAULT_ADDRESS_DETAILS.currentAddress,
      newAddress: DEFAULT_ADDRESS_DETAILS.newAddress,
    })
  );
}

export const SAMPLE_ADDRESS_CHANGES = createSampleAddressChanges();
