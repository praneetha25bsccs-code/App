import {
  getDefaultMoveDate,
  parseISODate,
  toISODate,
} from '../utils/dashboardHelpers.js';
import {
  createMovingTask,
  TASK_CATEGORIES,
  TASK_PRIORITIES,
} from './movingTask.js';

/**
 * Offsets an ISO YYYY-MM-DD date string by the specified number of days.
 */
function offsetISODate(baseISO, dayOffset) {
  const baseDate = parseISODate(baseISO) || new Date();
  const next = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate()
  );
  next.setDate(next.getDate() + dayOffset);
  return toISODate(next);
}

/**
 * Generates sample MovingMate timeline tasks anchored around a target moving date.
 * Covers pre-move, moving-day, and post-move relocation activities.
 */
export function createSampleMovingTasks(
  moveDateISO = getDefaultMoveDate(18),
  now = new Date()
) {
  const createdBaseMs = now.getTime() - 2 * 24 * 60 * 60 * 1000;

  const definitions = [
    // Pre-Move (6 tasks)
    {
      id: 'sample-pre-declutter',
      title: 'Declutter closets & storage',
      description:
        'Sort clothes, books, and seasonal items into keep, donate, and recycle piles to reduce box volume.',
      category: TASK_CATEGORIES.PRE_MOVE,
      priority: TASK_PRIORITIES.MEDIUM,
      assignedMemberId: 'mem-alex',
      assignedTo: 'Alex Morgan',
      offsetDays: -14,
      isCompleted: true,
    },
    {
      id: 'sample-pre-book-movers',
      title: 'Book moving van or crew',
      description:
        'Confirm pickup window, parking access, insurance coverage, and final quote with the moving company.',
      category: TASK_CATEGORIES.PRE_MOVE,
      priority: TASK_PRIORITIES.HIGH,
      assignedMemberId: 'mem-alex',
      assignedTo: 'Alex Morgan',
      offsetDays: -12,
      isCompleted: true,
    },
    {
      id: 'sample-pre-supplies',
      title: 'Gather boxes, tape & labels',
      description:
        'Stock up on medium and heavy-duty boxes, packing paper, bubble wrap, markers, and room color stickers.',
      category: TASK_CATEGORIES.PRE_MOVE,
      priority: TASK_PRIORITIES.MEDIUM,
      assignedMemberId: 'mem-jordan',
      assignedTo: 'Jordan Lee',
      offsetDays: -10,
      isCompleted: false,
    },
    {
      id: 'sample-pre-utilities',
      title: 'Schedule utility transfers',
      description:
        'Set stop/start dates for electricity, gas, water, trash, and internet so the new home is ready on arrival.',
      category: TASK_CATEGORIES.PRE_MOVE,
      priority: TASK_PRIORITIES.HIGH,
      assignedMemberId: 'mem-jordan',
      assignedTo: 'Jordan Lee',
      offsetDays: -7,
      isCompleted: false,
    },
    {
      id: 'sample-pre-pack-kitchen',
      title: 'Pack kitchen & fragile items',
      description:
        'Wrap dishes, glassware, and small appliances carefully. Mark every fragile box on at least two sides.',
      category: TASK_CATEGORIES.PRE_MOVE,
      priority: TASK_PRIORITIES.HIGH,
      offsetDays: -4,
      isCompleted: false,
    },
    {
      id: 'sample-pre-address',
      title: 'Update mailing address',
      description:
        'Set up mail forwarding and notify banks, employers, subscriptions, and delivery apps of your new address.',
      category: TASK_CATEGORIES.PRE_MOVE,
      priority: TASK_PRIORITIES.LOW,
      assignedMemberId: 'mem-sam',
      assignedTo: 'Sam Patel',
      offsetDays: -2,
      isCompleted: false,
    },

    // Moving-Day (4 tasks)
    {
      id: 'sample-day-essentials',
      title: 'Keep essentials bag with you',
      description:
        'Pack passports, keys, chargers, medications, toiletries, snacks, and a change of clothes in a personal bag.',
      category: TASK_CATEGORIES.MOVING_DAY,
      priority: TASK_PRIORITIES.HIGH,
      offsetDays: 0,
      isCompleted: false,
    },
    {
      id: 'sample-day-meters',
      title: 'Take final meter readings & photos',
      description:
        'Photograph electricity, gas, and water meters and document the empty home condition before handing over keys.',
      category: TASK_CATEGORIES.MOVING_DAY,
      priority: TASK_PRIORITIES.MEDIUM,
      offsetDays: 0,
      isCompleted: false,
    },
    {
      id: 'sample-day-inventory',
      title: 'Supervise loading & check box count',
      description:
        'Guide movers on fragile stacks, verify every labeled box against your inventory, and confirm the drop-off address.',
      category: TASK_CATEGORIES.MOVING_DAY,
      priority: TASK_PRIORITIES.HIGH,
      assignedMemberId: 'mem-crew',
      assignedTo: 'CityMove Crew',
      offsetDays: 0,
      isCompleted: false,
    },
    {
      id: 'sample-day-new-home',
      title: 'Direct unloading at the new home',
      description:
        'Place boxes directly into matching rooms, assemble bed frames, and double-check all locks before nightfall.',
      category: TASK_CATEGORIES.MOVING_DAY,
      priority: TASK_PRIORITIES.HIGH,
      offsetDays: 0,
      isCompleted: false,
    },

    // Post-Move (4 tasks)
    {
      id: 'sample-post-unpack-core',
      title: 'Unpack kitchen & bedroom basics',
      description:
        'Set up bedding, coffee/tea station, daily cookware, and bathroom towels so your first night feels calm.',
      category: TASK_CATEGORIES.POST_MOVE,
      priority: TASK_PRIORITIES.HIGH,
      offsetDays: 1,
      isCompleted: false,
    },
    {
      id: 'sample-post-verify-services',
      title: 'Confirm Wi-Fi & utility setup',
      description:
        'Test internet speed, hot water, heating/cooling, and breakers. Contact providers promptly if anything needs attention.',
      category: TASK_CATEGORIES.POST_MOVE,
      priority: TASK_PRIORITIES.MEDIUM,
      offsetDays: 2,
      isCompleted: false,
    },
    {
      id: 'sample-post-safety',
      title: 'Test smoke detectors & check locks',
      description:
        'Check smoke and carbon monoxide alarms, locate the main water shut-off valve, and consider rekeying exterior doors.',
      category: TASK_CATEGORIES.POST_MOVE,
      priority: TASK_PRIORITIES.MEDIUM,
      offsetDays: 4,
      isCompleted: false,
    },
    {
      id: 'sample-post-records',
      title: 'Update ID, insurance & local services',
      description:
        'Update driver’s license, vehicle registration, home/renter insurance policy, and register with nearby clinics or schools.',
      category: TASK_CATEGORIES.POST_MOVE,
      priority: TASK_PRIORITIES.LOW,
      offsetDays: 7,
      isCompleted: false,
    },
  ];

  return definitions.map((item, index) => {
    const createdAt = new Date(createdBaseMs + index * 10 * 60 * 1000).toISOString();
    const completedAt = item.isCompleted
      ? new Date(createdBaseMs + (index + 6) * 60 * 60 * 1000).toISOString()
      : null;

    return createMovingTask({
      id: item.id,
      title: item.title,
      description: item.description,
      category: item.category,
      priority: item.priority || TASK_PRIORITIES.MEDIUM,
      dueDate: offsetISODate(moveDateISO, item.offsetDays),
      assignedMemberId: item.assignedMemberId || null,
      assignedTo: item.assignedTo || '',
      isCompleted: item.isCompleted,
      completedAt,
      createdAt,
      updatedAt: completedAt || createdAt,
    });
  });
}

/**
 * Default pre-built sample dataset covering pre-move, moving-day, and post-move tasks.
 */
export const SAMPLE_MOVING_TASKS = createSampleMovingTasks();

export default SAMPLE_MOVING_TASKS;
