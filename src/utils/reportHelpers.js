import { colors } from '../theme/theme.js';
import {
  clampPercentage,
  formatShortDate,
  parseISODate,
} from './dashboardHelpers.js';

export const REPORT_TYPES = {
  ALL: 'all',
  TASK: 'task',
  PACKING: 'packing',
  BOX: 'box',
  ADDRESS: 'address',
  UTILITY: 'utility',
  MOVING_DAY: 'moving-day',
};

export const REPORT_STATUSES = {
  ALL: 'all',
  PENDING: 'pending',
  COMPLETED: 'completed',
  OVERDUE: 'overdue',
};

export const REPORT_TYPE_META = {
  [REPORT_TYPES.TASK]: {
    id: REPORT_TYPES.TASK,
    label: 'Tasks',
    bg: colors.primary.soft,
    text: colors.primary.dark,
    dot: colors.primary.main,
  },
  [REPORT_TYPES.PACKING]: {
    id: REPORT_TYPES.PACKING,
    label: 'Packing',
    bg: colors.secondary.soft,
    text: colors.secondary.dark,
    dot: colors.secondary.main,
  },
  [REPORT_TYPES.BOX]: {
    id: REPORT_TYPES.BOX,
    label: 'Boxes',
    bg: colors.accent.slateSoft,
    text: colors.status.info.text,
    dot: colors.accent.slate,
  },
  [REPORT_TYPES.ADDRESS]: {
    id: REPORT_TYPES.ADDRESS,
    label: 'Address',
    bg: colors.accent.honeySoft,
    text: colors.status.warning.text,
    dot: colors.accent.honey,
  },
  [REPORT_TYPES.UTILITY]: {
    id: REPORT_TYPES.UTILITY,
    label: 'Utilities',
    bg: colors.accent.sageSoft,
    text: colors.status.success.text,
    dot: colors.accent.sage,
  },
  [REPORT_TYPES.MOVING_DAY]: {
    id: REPORT_TYPES.MOVING_DAY,
    label: 'Move day',
    bg: colors.categories.bedroom.bg,
    text: colors.categories.bedroom.text,
    dot: colors.categories.bedroom.dot,
  },
};

function isPastDate(isoDate, now = new Date()) {
  const parsed = parseISODate(isoDate);
  if (!parsed) return false;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return parsed.getTime() < today.getTime();
}

/**
 * Aggregates live relocation progress, module breakdowns, pending transfers,
 * packing status, upcoming deadlines, and a unified searchable items list.
 */
export function buildRelocationReport({
  tasks = [],
  packingItems = [],
  boxes = [],
  addressChanges = [],
  utilities = [],
  movingDayTasks = [],
  now = new Date(),
} = {}) {
  // Module stats
  const tasksDone = tasks.filter((t) => t.isCompleted).length;
  const itemsPacked = packingItems.filter((i) => i.isPacked).length;
  const boxesPacked = boxes.filter((b) => b.isPacked).length;
  const packingDone = itemsPacked + boxesPacked;
  const packingTotal = packingItems.length + boxes.length;

  const addressDone = addressChanges.filter((a) => a.status === 'updated').length;
  const utilitiesDone = utilities.filter((u) => u.status === 'completed').length;
  const movingDayDone = movingDayTasks.filter((m) => m.isCompleted).length;

  const totalCompleted =
    tasksDone + packingDone + addressDone + utilitiesDone + movingDayDone;
  const totalItems =
    tasks.length +
    packingTotal +
    addressChanges.length +
    utilities.length +
    movingDayTasks.length;

  const overallPercentage =
    totalItems > 0 ? clampPercentage((totalCompleted / totalItems) * 100) : 0;

  const pendingTransfers =
    addressChanges.length - addressDone + (utilities.length - utilitiesDone);

  const breakdowns = [
    {
      key: REPORT_TYPES.TASK,
      label: 'Timeline tasks',
      completed: tasksDone,
      total: tasks.length,
      percentage: tasks.length > 0 ? clampPercentage((tasksDone / tasks.length) * 100) : 0,
      accent: colors.primary.main,
    },
    {
      key: REPORT_TYPES.PACKING,
      label: 'Packing items & boxes',
      completed: packingDone,
      total: packingTotal,
      percentage: packingTotal > 0 ? clampPercentage((packingDone / packingTotal) * 100) : 0,
      accent: colors.secondary.main,
    },
    {
      key: REPORT_TYPES.ADDRESS,
      label: 'Address changes',
      completed: addressDone,
      total: addressChanges.length,
      percentage:
        addressChanges.length > 0
          ? clampPercentage((addressDone / addressChanges.length) * 100)
          : 0,
      accent: colors.accent.honey,
    },
    {
      key: REPORT_TYPES.UTILITY,
      label: 'Utility transfers',
      completed: utilitiesDone,
      total: utilities.length,
      percentage:
        utilities.length > 0
          ? clampPercentage((utilitiesDone / utilities.length) * 100)
          : 0,
      accent: colors.accent.slate,
    },
    {
      key: REPORT_TYPES.MOVING_DAY,
      label: 'Moving-day runsheet',
      completed: movingDayDone,
      total: movingDayTasks.length,
      percentage:
        movingDayTasks.length > 0
          ? clampPercentage((movingDayDone / movingDayTasks.length) * 100)
          : 0,
      accent: colors.accent.sage,
    },
  ];

  // Unified items list for search & filtering
  const items = [];

  for (const task of tasks) {
    const overdue = !task.isCompleted && isPastDate(task.dueDate, now);
    items.push({
      key: `task:${task.id}`,
      type: REPORT_TYPES.TASK,
      title: task.title,
      subtitle: task.description || `Category: ${task.category}`,
      meta: task.dueDate ? `Due ${formatShortDate(task.dueDate)}` : task.category,
      dueDate: task.dueDate || null,
      status: task.isCompleted
        ? REPORT_STATUSES.COMPLETED
        : overdue
          ? REPORT_STATUSES.OVERDUE
          : REPORT_STATUSES.PENDING,
      searchText: `${task.title} ${task.description || ''} ${task.category} ${task.assignedTo || ''}`.toLowerCase(),
    });
  }

  for (const pItem of packingItems) {
    items.push({
      key: `packing:${pItem.id}`,
      type: REPORT_TYPES.PACKING,
      title: `${pItem.name} (×${pItem.quantity})`,
      subtitle: `${pItem.room}${pItem.boxNumber ? ` · Box ${pItem.boxNumber}` : ''}${
        pItem.isFragile ? ' · Fragile' : ''
      }`,
      meta: pItem.isPacked ? 'Packed' : 'To pack',
      dueDate: null,
      status: pItem.isPacked ? REPORT_STATUSES.COMPLETED : REPORT_STATUSES.PENDING,
      searchText: `${pItem.name} ${pItem.room} ${pItem.boxNumber || ''} ${
        pItem.isFragile ? 'fragile' : ''
      }`.toLowerCase(),
    });
  }

  for (const box of boxes) {
    const contents = (box.contents || []).join(', ');
    items.push({
      key: `box:${box.id}`,
      type: REPORT_TYPES.BOX,
      title: `${box.id} → ${box.destinationRoom}`,
      subtitle: contents || 'No items listed',
      meta: box.isFragile ? 'Fragile' : box.isPacked ? 'Packed' : 'Open',
      dueDate: null,
      status: box.isPacked ? REPORT_STATUSES.COMPLETED : REPORT_STATUSES.PENDING,
      searchText: `${box.id} ${box.originRoom} ${box.destinationRoom} ${contents} ${
        box.isFragile ? 'fragile' : ''
      }`.toLowerCase(),
    });
  }

  for (const addr of addressChanges) {
    const isDone = addr.status === 'updated';
    const overdue = !isDone && isPastDate(addr.deadline, now);
    items.push({
      key: `address:${addr.id}`,
      type: REPORT_TYPES.ADDRESS,
      title: addr.providerName,
      subtitle: `${addr.category} · To ${addr.newAddress}`,
      meta: addr.deadline ? `Due ${formatShortDate(addr.deadline)}` : addr.status,
      dueDate: addr.deadline || null,
      status: isDone
        ? REPORT_STATUSES.COMPLETED
        : overdue
          ? REPORT_STATUSES.OVERDUE
          : REPORT_STATUSES.PENDING,
      searchText: `${addr.providerName} ${addr.category} ${addr.newAddress} ${addr.status}`.toLowerCase(),
    });
  }

  for (const util of utilities) {
    const isDone = util.status === 'completed';
    const overdue = !isDone && isPastDate(util.transferDate, now);
    items.push({
      key: `utility:${util.id}`,
      type: REPORT_TYPES.UTILITY,
      title: util.providerName,
      subtitle: `${util.utilityType} transfer · ${util.status}`,
      meta: util.transferDate
        ? `Transfer ${formatShortDate(util.transferDate)}`
        : util.status,
      dueDate: util.transferDate || null,
      status: isDone
        ? REPORT_STATUSES.COMPLETED
        : overdue
          ? REPORT_STATUSES.OVERDUE
          : REPORT_STATUSES.PENDING,
      searchText: `${util.providerName} ${util.utilityType} ${util.status} ${util.accountNumber || ''}`.toLowerCase(),
    });
  }

  for (const mTask of movingDayTasks) {
    items.push({
      key: `mday:${mTask.id}`,
      type: REPORT_TYPES.MOVING_DAY,
      title: mTask.title,
      subtitle: `${mTask.category} · ${mTask.assignedTo || 'Unassigned'}`,
      meta: mTask.timeSlot || mTask.priority,
      dueDate: null,
      status: mTask.isCompleted ? REPORT_STATUSES.COMPLETED : REPORT_STATUSES.PENDING,
      searchText: `${mTask.title} ${mTask.category} ${mTask.assignedTo || ''} ${mTask.priority}`.toLowerCase(),
    });
  }

  // Upcoming deadlines (incomplete dated items sorted chronologically)
  const upcomingDeadlines = items
    .filter(
      (item) =>
        item.status !== REPORT_STATUSES.COMPLETED &&
        item.dueDate &&
        parseISODate(item.dueDate)
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  const overdueCount = items.filter(
    (item) => item.status === REPORT_STATUSES.OVERDUE
  ).length;

  return {
    overallPercentage,
    totalCompleted,
    totalItems,
    tasksDone,
    tasksTotal: tasks.length,
    packingDone,
    packingTotal,
    itemsPacked,
    boxesPacked,
    addressDone,
    addressTotal: addressChanges.length,
    utilitiesDone,
    utilitiesTotal: utilities.length,
    movingDayDone,
    movingDayTotal: movingDayTasks.length,
    pendingTransfers,
    overdueCount,
    breakdowns,
    upcomingDeadlines,
    items,
  };
}

/**
 * Filters unified report items by search query, type, and status.
 */
export function filterReportItems(
  items = [],
  {
    query = '',
    typeFilter = REPORT_TYPES.ALL,
    statusFilter = REPORT_STATUSES.ALL,
  } = {}
) {
  const normalizedQuery = String(query || '').trim().toLowerCase();

  return items.filter((item) => {
    if (typeFilter !== REPORT_TYPES.ALL && item.type !== typeFilter) {
      return false;
    }
    if (statusFilter !== REPORT_STATUSES.ALL && item.status !== statusFilter) {
      return false;
    }
    if (normalizedQuery) {
      return (
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.subtitle.toLowerCase().includes(normalizedQuery) ||
        (item.searchText || '').includes(normalizedQuery)
      );
    }
    return true;
  });
}

/**
 * Formats a clean plain-text relocation report summary for sharing.
 */
export function formatReportShareText(report) {
  const lines = [
    'MovingMate — Relocation Summary Report',
    '======================================',
    `Overall readiness: ${report.overallPercentage}% (${report.totalCompleted}/${report.totalItems})`,
    `Tasks completed:   ${report.tasksDone}/${report.tasksTotal}`,
    `Packing status:    ${report.packingDone}/${report.packingTotal} (items & boxes)`,
    `Address changes:   ${report.addressDone}/${report.addressTotal}`,
    `Utility transfers: ${report.utilitiesDone}/${report.utilitiesTotal}`,
    `Moving-day tasks:  ${report.movingDayDone}/${report.movingDayTotal}`,
    `Pending transfers: ${report.pendingTransfers}`,
    `Upcoming dates:    ${report.upcomingDeadlines.length}`,
    '======================================',
  ];

  if (report.upcomingDeadlines.length > 0) {
    lines.push('Next deadlines:');
    for (const item of report.upcomingDeadlines.slice(0, 5)) {
      lines.push(`  • ${item.title} (${formatShortDate(item.dueDate)})`);
    }
  }

  return lines.join('\n');
}
