import { colors } from '../theme/theme.js';
import {
  clampPercentage,
  getDefaultMoveDate,
  parseISODate,
} from '../utils/dashboardHelpers.js';
import { DEFAULT_ADDRESS_DETAILS } from './addressChange.js';

export const UTILITY_TYPES = {
  ELECTRICITY: 'electricity',
  WATER: 'water',
  GAS: 'gas',
  INTERNET: 'internet',
  OTHER: 'other',
};

export const VALID_UTILITY_TYPES = Object.values(UTILITY_TYPES);

export const UTILITY_TYPE_META = {
  [UTILITY_TYPES.ELECTRICITY]: {
    id: UTILITY_TYPES.ELECTRICITY,
    label: 'Electricity',
    shortLabel: 'Electric',
    code: 'EL',
    order: 0,
    bg: colors.accent.honeySoft,
    text: colors.status.warning.text,
    dot: colors.accent.honey,
  },
  [UTILITY_TYPES.WATER]: {
    id: UTILITY_TYPES.WATER,
    label: 'Water',
    shortLabel: 'Water',
    code: 'WA',
    order: 1,
    bg: colors.accent.slateSoft,
    text: colors.status.info.text,
    dot: colors.accent.slate,
  },
  [UTILITY_TYPES.GAS]: {
    id: UTILITY_TYPES.GAS,
    label: 'Gas',
    shortLabel: 'Gas',
    code: 'GS',
    order: 2,
    bg: colors.secondary.soft,
    text: colors.secondary.dark,
    dot: colors.secondary.main,
  },
  [UTILITY_TYPES.INTERNET]: {
    id: UTILITY_TYPES.INTERNET,
    label: 'Internet',
    shortLabel: 'Internet',
    code: 'IN',
    order: 3,
    bg: colors.primary.soft,
    text: colors.primary.dark,
    dot: colors.primary.main,
  },
  [UTILITY_TYPES.OTHER]: {
    id: UTILITY_TYPES.OTHER,
    label: 'Other Utility',
    shortLabel: 'Other',
    code: 'OT',
    order: 4,
    bg: colors.background.subtle,
    text: colors.text.secondary,
    dot: colors.text.tertiary,
  },
};

export const UTILITY_STATUSES = {
  NOT_STARTED: 'not-started',
  SCHEDULED: 'scheduled',
  IN_PROGRESS: 'in-progress',
  COMPLETED: 'completed',
};

export const VALID_UTILITY_STATUSES = Object.values(UTILITY_STATUSES);

export const UTILITY_STATUS_META = {
  [UTILITY_STATUSES.NOT_STARTED]: {
    id: UTILITY_STATUSES.NOT_STARTED,
    label: 'Not started',
    bg: colors.background.subtle,
    text: colors.text.secondary,
    border: colors.border.default,
  },
  [UTILITY_STATUSES.SCHEDULED]: {
    id: UTILITY_STATUSES.SCHEDULED,
    label: 'Scheduled',
    bg: colors.status.info.soft,
    text: colors.status.info.text,
    border: colors.status.info.border,
  },
  [UTILITY_STATUSES.IN_PROGRESS]: {
    id: UTILITY_STATUSES.IN_PROGRESS,
    label: 'In progress',
    bg: colors.status.warning.soft,
    text: colors.status.warning.text,
    border: colors.status.warning.border,
  },
  [UTILITY_STATUSES.COMPLETED]: {
    id: UTILITY_STATUSES.COMPLETED,
    label: 'Completed',
    bg: colors.status.success.soft,
    text: colors.status.success.text,
    border: colors.status.success.border,
  },
};

let utilityIdCounter = 0;

export function generateUtilityTransferId(prefix = 'util') {
  utilityIdCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${utilityIdCounter.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Cycles utility transfer status smoothly through all workflow stages.
 */
export function getNextUtilityStatus(currentStatus) {
  switch (currentStatus) {
    case UTILITY_STATUSES.NOT_STARTED:
      return UTILITY_STATUSES.SCHEDULED;
    case UTILITY_STATUSES.SCHEDULED:
      return UTILITY_STATUSES.IN_PROGRESS;
    case UTILITY_STATUSES.IN_PROGRESS:
      return UTILITY_STATUSES.COMPLETED;
    default:
      return UTILITY_STATUSES.NOT_STARTED;
  }
}

/**
 * Validates input fields for creating or updating a utility transfer.
 */
export function validateUtilityTransferInput(input = {}) {
  const errors = {};
  const utilityType = input.utilityType ?? UTILITY_TYPES.ELECTRICITY;
  const providerName =
    typeof input.providerName === 'string' ? input.providerName.trim() : '';
  const oldAddress =
    typeof input.oldAddress === 'string' ? input.oldAddress.trim() : '';
  const newAddress =
    typeof input.newAddress === 'string' ? input.newAddress.trim() : '';
  const transferDate =
    typeof input.transferDate === 'string' ? input.transferDate.trim() : '';
  const status = input.status ?? UTILITY_STATUSES.NOT_STARTED;
  const providerPhone =
    typeof input.providerPhone === 'string' ? input.providerPhone.trim() : '';

  if (!VALID_UTILITY_TYPES.includes(utilityType)) {
    errors.utilityType = 'Please choose a valid utility type.';
  }

  if (!providerName) {
    errors.providerName = 'Provider name is required.';
  } else if (providerName.length < 2) {
    errors.providerName = 'Provider name must be at least 2 characters.';
  }

  if (!oldAddress) {
    errors.oldAddress = 'Old address is required.';
  }

  if (!newAddress) {
    errors.newAddress = 'New address is required.';
  }

  if (!transferDate) {
    errors.transferDate = 'Transfer date is required.';
  } else if (!parseISODate(transferDate)) {
    errors.transferDate = 'Please choose a valid YYYY-MM-DD transfer date.';
  }

  if (!VALID_UTILITY_STATUSES.includes(status)) {
    errors.status = 'Please choose a valid transfer status.';
  }

  if (providerPhone && !/^[+]?[\d\s().-]{5,24}$/.test(providerPhone)) {
    errors.providerPhone = 'Please enter a valid contact phone number.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Creates a normalized UtilityTransfer record with timestamps.
 */
export function createUtilityTransfer(input = {}) {
  const validation = validateUtilityTransferInput(input);
  if (!validation.isValid) {
    const error = new Error(Object.values(validation.errors)[0]);
    error.code = 'INVALID_UTILITY_TRANSFER';
    error.errors = validation.errors;
    throw error;
  }

  const nowISO = new Date().toISOString();
  const status = input.status ?? UTILITY_STATUSES.NOT_STARTED;
  const isCompleted = status === UTILITY_STATUSES.COMPLETED;

  return {
    id:
      typeof input.id === 'string' && input.id.trim()
        ? input.id.trim()
        : generateUtilityTransferId(),
    utilityType: input.utilityType ?? UTILITY_TYPES.ELECTRICITY,
    providerName: input.providerName.trim(),
    accountNumber:
      typeof input.accountNumber === 'string'
        ? input.accountNumber.trim()
        : '',
    providerPhone:
      typeof input.providerPhone === 'string'
        ? input.providerPhone.trim()
        : '',
    oldAddress: input.oldAddress.trim(),
    newAddress: input.newAddress.trim(),
    transferDate: input.transferDate.trim(),
    status,
    isCompleted,
    completedAt: isCompleted
      ? typeof input.completedAt === 'string' &&
        !Number.isNaN(Date.parse(input.completedAt))
        ? input.completedAt
        : nowISO
      : null,
    notes: typeof input.notes === 'string' ? input.notes.trim() : '',
    createdAt: input.createdAt || nowISO,
    updatedAt: input.updatedAt || nowISO,
  };
}

/**
 * Updates a UtilityTransfer immutably while preserving id & createdAt.
 */
export function updateUtilityTransfer(record, updates = {}) {
  const nextStatus = updates.status ?? record.status;
  const nowISO = new Date().toISOString();
  const nextCompleted = nextStatus === UTILITY_STATUSES.COMPLETED;

  let nextCompletedAt = record.completedAt ?? null;
  if (nextCompleted && !record.isCompleted) {
    nextCompletedAt = nowISO;
  } else if (!nextCompleted) {
    nextCompletedAt = null;
  }

  return createUtilityTransfer({
    ...record,
    ...updates,
    id: record.id,
    status: nextStatus,
    completedAt: nextCompletedAt,
    createdAt: record.createdAt,
    updatedAt: nowISO,
  });
}

/**
 * Toggles a utility transfer between completed and scheduled/not-started.
 */
export function toggleUtilityCompleted(record) {
  const nextStatus =
    record.status === UTILITY_STATUSES.COMPLETED
      ? UTILITY_STATUSES.SCHEDULED
      : UTILITY_STATUSES.COMPLETED;
  return updateUtilityTransfer(record, { status: nextStatus });
}

/**
 * Runtime schema guard for UtilityTransfer objects.
 */
export function isValidUtilityTransfer(record) {
  if (!record || typeof record !== 'object') return false;
  if (typeof record.id !== 'string' || !record.id.trim()) return false;
  if (!VALID_UTILITY_TYPES.includes(record.utilityType)) return false;
  if (typeof record.providerName !== 'string' || !record.providerName.trim()) {
    return false;
  }
  if (typeof record.oldAddress !== 'string' || !record.oldAddress.trim()) {
    return false;
  }
  if (typeof record.newAddress !== 'string' || !record.newAddress.trim()) {
    return false;
  }
  if (typeof record.transferDate !== 'string' || !parseISODate(record.transferDate)) {
    return false;
  }
  if (!VALID_UTILITY_STATUSES.includes(record.status)) return false;
  return true;
}

/**
 * Returns true if an incomplete utility transfer date has already passed.
 */
export function isUtilityTransferOverdue(record, now = new Date()) {
  if (!record || record.status === UTILITY_STATUSES.COMPLETED) return false;
  const due = parseISODate(record.transferDate);
  if (!due) return false;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return due.getTime() < today.getTime();
}

/**
 * Computes completion tracking metrics for utility transfers.
 */
export function getUtilityTransferSummary(records = []) {
  const total = records.length;
  const completed = records.filter(
    (r) => r.status === UTILITY_STATUSES.COMPLETED
  ).length;
  const scheduled = records.filter(
    (r) => r.status === UTILITY_STATUSES.SCHEDULED
  ).length;
  const inProgress = records.filter(
    (r) => r.status === UTILITY_STATUSES.IN_PROGRESS
  ).length;
  const notStarted = records.filter(
    (r) => r.status === UTILITY_STATUSES.NOT_STARTED
  ).length;

  return {
    total,
    completed,
    scheduled,
    inProgress,
    notStarted,
    remaining: total - completed,
    percentage: total > 0 ? clampPercentage((completed / total) * 100) : 0,
  };
}

/**
 * Creates starter sample utility transfers covering electricity, water,
 * gas, internet, and trash/recycling ("other").
 */
export function createSampleUtilityTransfers(now = new Date()) {
  const seeds = [
    {
      id: 'util-electricity',
      utilityType: UTILITY_TYPES.ELECTRICITY,
      providerName: 'Metro Grid Electric',
      accountNumber: 'EL-904821',
      providerPhone: '800-555-0142',
      transferDate: getDefaultMoveDate(18, now),
      status: UTILITY_STATUSES.SCHEDULED,
      notes: 'Power off old address the day after move-out.',
    },
    {
      id: 'util-water',
      utilityType: UTILITY_TYPES.WATER,
      providerName: 'City Water & Sewer',
      accountNumber: 'WA-33109',
      providerPhone: '800-555-0175',
      transferDate: getDefaultMoveDate(18, now),
      status: UTILITY_STATUSES.IN_PROGRESS,
      notes: 'Final meter reading scheduled for moving morning.',
    },
    {
      id: 'util-gas',
      utilityType: UTILITY_TYPES.GAS,
      providerName: 'ClearFlame Natural Gas',
      accountNumber: 'GS-77214',
      providerPhone: '800-555-0190',
      transferDate: getDefaultMoveDate(17, now),
      status: UTILITY_STATUSES.NOT_STARTED,
      notes: 'Request pilot light inspection at new unit.',
    },
    {
      id: 'util-internet',
      utilityType: UTILITY_TYPES.INTERNET,
      providerName: 'NorthStar Fiber',
      accountNumber: 'NS-551822',
      providerPhone: '800-555-0118',
      transferDate: getDefaultMoveDate(19, now),
      status: UTILITY_STATUSES.COMPLETED,
      notes: 'Self-install kit shipping to new address.',
    },
    {
      id: 'util-other-waste',
      utilityType: UTILITY_TYPES.OTHER,
      providerName: 'GreenCycle Waste & Recycling',
      accountNumber: 'GC-11824',
      providerPhone: '800-555-0164',
      transferDate: getDefaultMoveDate(21, now),
      status: UTILITY_STATUSES.NOT_STARTED,
      notes: 'Confirm bin pickup day and recycling guidelines.',
    },
  ];

  return seeds.map((seed) =>
    createUtilityTransfer({
      ...seed,
      oldAddress: DEFAULT_ADDRESS_DETAILS.currentAddress,
      newAddress: DEFAULT_ADDRESS_DETAILS.newAddress,
    })
  );
}

export const SAMPLE_UTILITY_TRANSFERS = createSampleUtilityTransfers();
