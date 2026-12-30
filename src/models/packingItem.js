import { colors } from '../theme/theme.js';
import { clampPercentage } from '../utils/dashboardHelpers.js';

/**
 * Household rooms for organizing packing inventory items.
 */
export const PACKING_ROOMS = {
  LIVING_ROOM: 'living-room',
  KITCHEN: 'kitchen',
  BEDROOM: 'bedroom',
  BATHROOM: 'bathroom',
  OFFICE: 'office',
  STORAGE: 'storage',
};

export const VALID_PACKING_ROOMS = Object.values(PACKING_ROOMS);

/**
 * Theme-aligned metadata for each room label.
 */
export const PACKING_ROOM_META = {
  [PACKING_ROOMS.LIVING_ROOM]: {
    id: PACKING_ROOMS.LIVING_ROOM,
    label: 'Living Room',
    code: 'LR',
    order: 0,
    bg: colors.categories.livingRoom.bg,
    text: colors.categories.livingRoom.text,
    dot: colors.categories.livingRoom.dot,
  },
  [PACKING_ROOMS.KITCHEN]: {
    id: PACKING_ROOMS.KITCHEN,
    label: 'Kitchen',
    code: 'KT',
    order: 1,
    bg: colors.categories.kitchen.bg,
    text: colors.categories.kitchen.text,
    dot: colors.categories.kitchen.dot,
  },
  [PACKING_ROOMS.BEDROOM]: {
    id: PACKING_ROOMS.BEDROOM,
    label: 'Bedroom',
    code: 'BR',
    order: 2,
    bg: colors.categories.bedroom.bg,
    text: colors.categories.bedroom.text,
    dot: colors.categories.bedroom.dot,
  },
  [PACKING_ROOMS.BATHROOM]: {
    id: PACKING_ROOMS.BATHROOM,
    label: 'Bathroom',
    code: 'BA',
    order: 3,
    bg: colors.categories.bathroom.bg,
    text: colors.categories.bathroom.text,
    dot: colors.categories.bathroom.dot,
  },
  [PACKING_ROOMS.OFFICE]: {
    id: PACKING_ROOMS.OFFICE,
    label: 'Office',
    code: 'OF',
    order: 4,
    bg: colors.categories.office.bg,
    text: colors.categories.office.text,
    dot: colors.categories.office.dot,
  },
  [PACKING_ROOMS.STORAGE]: {
    id: PACKING_ROOMS.STORAGE,
    label: 'Storage',
    code: 'ST',
    order: 5,
    bg: colors.categories.storage.bg,
    text: colors.categories.storage.text,
    dot: colors.categories.storage.dot,
  },
};

let packingIdCounter = 0;

export function generatePackingItemId(prefix = 'item') {
  packingIdCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${packingIdCounter.toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Validates input fields for creating or updating a packing inventory item.
 */
export function validatePackingItemInput(input = {}) {
  const errors = {};
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const quantityNum = Number(input.quantity);
  const room = input.room ?? PACKING_ROOMS.LIVING_ROOM;
  const boxNumber =
    typeof input.boxNumber === 'string' ? input.boxNumber.trim() : '';

  if (!name) {
    errors.name = 'Item name is required.';
  } else if (name.length < 2) {
    errors.name = 'Item name must be at least 2 characters.';
  } else if (name.length > 80) {
    errors.name = 'Item name must be 80 characters or fewer.';
  }

  if (
    !Number.isFinite(quantityNum) ||
    !Number.isInteger(quantityNum) ||
    quantityNum < 1 ||
    quantityNum > 999
  ) {
    errors.quantity = 'Quantity must be a whole number between 1 and 999.';
  }

  if (!VALID_PACKING_ROOMS.includes(room)) {
    errors.room = 'Please select a valid room.';
  }

  if (boxNumber.length > 20) {
    errors.boxNumber = 'Box number must be 20 characters or fewer.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Creates a normalized packing inventory item.
 */
export function createPackingItem(input = {}) {
  const validation = validatePackingItemInput({
    ...input,
    quantity: input.quantity ?? 1,
  });
  if (!validation.isValid) {
    const error = new Error(Object.values(validation.errors)[0]);
    error.code = 'INVALID_PACKING_ITEM';
    error.errors = validation.errors;
    throw error;
  }

  const nowISO = new Date().toISOString();
  const isPacked = Boolean(input.isPacked);
  const createdAt =
    typeof input.createdAt === 'string' && !Number.isNaN(Date.parse(input.createdAt))
      ? input.createdAt
      : nowISO;
  const updatedAt =
    typeof input.updatedAt === 'string' && !Number.isNaN(Date.parse(input.updatedAt))
      ? input.updatedAt
      : createdAt;

  return {
    id:
      typeof input.id === 'string' && input.id.trim()
        ? input.id.trim()
        : generatePackingItemId(),
    name: input.name.trim(),
    quantity: Number(input.quantity ?? 1),
    room: input.room ?? PACKING_ROOMS.LIVING_ROOM,
    boxNumber: typeof input.boxNumber === 'string' ? input.boxNumber.trim().toUpperCase() : '',
    isFragile: Boolean(input.isFragile),
    isPacked,
    packedAt: isPacked
      ? typeof input.packedAt === 'string' && !Number.isNaN(Date.parse(input.packedAt))
        ? input.packedAt
        : updatedAt
      : null,
    createdAt,
    updatedAt,
  };
}

/**
 * Runtime schema guard for a packing inventory item.
 */
export function isValidPackingItem(item) {
  if (!item || typeof item !== 'object') return false;
  if (typeof item.id !== 'string' || !item.id.trim()) return false;
  if (typeof item.name !== 'string' || !item.name.trim()) return false;
  if (!Number.isInteger(item.quantity) || item.quantity < 1) return false;
  if (!VALID_PACKING_ROOMS.includes(item.room)) return false;
  if (typeof item.boxNumber !== 'string') return false;
  if (typeof item.isFragile !== 'boolean') return false;
  if (typeof item.isPacked !== 'boolean') return false;
  return true;
}

/**
 * Updates an existing packing inventory item immutably while preserving id & createdAt.
 */
export function updatePackingItem(item, updates = {}) {
  if (!isValidPackingItem(item)) {
    throw new Error('Cannot update an invalid packing item.');
  }

  const nextPacked =
    updates.isPacked !== undefined ? Boolean(updates.isPacked) : item.isPacked;
  const nowISO = new Date().toISOString();

  let nextPackedAt = item.packedAt ?? null;
  if (nextPacked && !item.isPacked) {
    nextPackedAt = nowISO;
  } else if (!nextPacked) {
    nextPackedAt = null;
  }

  return createPackingItem({
    ...item,
    ...updates,
    id: item.id,
    createdAt: item.createdAt,
    isPacked: nextPacked,
    packedAt: nextPackedAt,
    updatedAt: nowISO,
  });
}

/**
 * Toggles an item's packed status immutably with synchronized timestamps.
 */
export function togglePackingItemPacked(item) {
  return updatePackingItem(item, { isPacked: !item.isPacked });
}

/**
 * Groups packing items into ordered room sections for SectionList rendering.
 */
export function groupPackingItemsByRoom(items = []) {
  return VALID_PACKING_ROOMS.map((roomKey) => {
    const meta = PACKING_ROOM_META[roomKey];
    const data = items.filter((item) => item.room === roomKey);
    const packedCount = data.filter((item) => item.isPacked).length;
    return {
      key: roomKey,
      title: meta.label,
      subtitle: `${packedCount}/${data.length} packed`,
      accentColor: meta.dot,
      data,
    };
  }).filter((section) => section.data.length > 0);
}

/**
 * Groups packing items into sorted box-number sections for SectionList rendering.
 */
export function groupPackingItemsByBox(items = []) {
  const buckets = new Map();

  for (const item of items) {
    const key = item.boxNumber?.trim() ? item.boxNumber.trim().toUpperCase() : 'UNASSIGNED';
    if (!buckets.has(key)) {
      buckets.set(key, []);
    }
    buckets.get(key).push(item);
  }

  return Array.from(buckets.entries())
    .sort(([a], [b]) => {
      if (a === 'UNASSIGNED') return 1;
      if (b === 'UNASSIGNED') return -1;
      return a.localeCompare(b, undefined, { numeric: true });
    })
    .map(([boxKey, data]) => {
      const packedCount = data.filter((item) => item.isPacked).length;
      const hasFragile = data.some((item) => item.isFragile);
      return {
        key: boxKey,
        title: boxKey === 'UNASSIGNED' ? 'Unassigned box' : `Box ${boxKey}`,
        subtitle: `${packedCount}/${data.length} packed${hasFragile ? ' · Fragile' : ''}`,
        accentColor: hasFragile ? colors.categories.fragile.dot : colors.primary.main,
        data,
      };
    });
}

/**
 * Computes aggregate packing inventory stats.
 */
export function getPackingSummary(items = []) {
  const totalItems = items.length;
  const packedItems = items.filter((item) => item.isPacked).length;
  const totalUnits = items.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const fragileCount = items.filter((item) => item.isFragile).length;
  const assignedBoxes = new Set(
    items.map((item) => item.boxNumber?.trim()).filter(Boolean)
  ).size;

  return {
    totalItems,
    packedItems,
    remainingItems: totalItems - packedItems,
    totalUnits,
    fragileCount,
    assignedBoxes,
    percentage:
      totalItems > 0 ? clampPercentage((packedItems / totalItems) * 100) : 0,
  };
}

/**
 * Starter packing inventory dataset covering all rooms, box labels, and fragile flags.
 */
export const SAMPLE_PACKING_ITEMS = [
  {
    id: 'pack-kt-plates',
    name: 'Dinner plates & bowls',
    quantity: 12,
    room: PACKING_ROOMS.KITCHEN,
    boxNumber: 'KT-01',
    isFragile: true,
    isPacked: true,
  },
  {
    id: 'pack-kt-glasses',
    name: 'Wine glasses & mugs',
    quantity: 8,
    room: PACKING_ROOMS.KITCHEN,
    boxNumber: 'KT-01',
    isFragile: true,
    isPacked: false,
  },
  {
    id: 'pack-kt-coffee',
    name: 'Espresso maker & kettle',
    quantity: 2,
    room: PACKING_ROOMS.KITCHEN,
    boxNumber: 'KT-02',
    isFragile: true,
    isPacked: false,
  },
  {
    id: 'pack-lr-books',
    name: 'Hardcover books',
    quantity: 18,
    room: PACKING_ROOMS.LIVING_ROOM,
    boxNumber: 'LR-01',
    isFragile: false,
    isPacked: true,
  },
  {
    id: 'pack-lr-frames',
    name: 'Framed wall art & photos',
    quantity: 5,
    room: PACKING_ROOMS.LIVING_ROOM,
    boxNumber: 'LR-02',
    isFragile: true,
    isPacked: false,
  },
  {
    id: 'pack-lr-throws',
    name: 'Cushions & throw blankets',
    quantity: 6,
    room: PACKING_ROOMS.LIVING_ROOM,
    boxNumber: 'LR-03',
    isFragile: false,
    isPacked: true,
  },
  {
    id: 'pack-br-linens',
    name: 'Bedsheets & duvet sets',
    quantity: 4,
    room: PACKING_ROOMS.BEDROOM,
    boxNumber: 'BR-01',
    isFragile: false,
    isPacked: true,
  },
  {
    id: 'pack-br-lamps',
    name: 'Ceramic bedside lamps',
    quantity: 2,
    room: PACKING_ROOMS.BEDROOM,
    boxNumber: 'BR-02',
    isFragile: true,
    isPacked: false,
  },
  {
    id: 'pack-ba-towels',
    name: 'Bath towels & toiletries',
    quantity: 8,
    room: PACKING_ROOMS.BATHROOM,
    boxNumber: 'BA-01',
    isFragile: false,
    isPacked: false,
  },
  {
    id: 'pack-of-monitor',
    name: 'Desktop monitor & cables',
    quantity: 1,
    room: PACKING_ROOMS.OFFICE,
    boxNumber: 'OF-01',
    isFragile: true,
    isPacked: false,
  },
  {
    id: 'pack-of-files',
    name: 'Important folders & binders',
    quantity: 5,
    room: PACKING_ROOMS.OFFICE,
    boxNumber: 'OF-02',
    isFragile: false,
    isPacked: true,
  },
  {
    id: 'pack-st-tools',
    name: 'Toolkit & furniture screws',
    quantity: 1,
    room: PACKING_ROOMS.STORAGE,
    boxNumber: 'ST-01',
    isFragile: false,
    isPacked: false,
  },
].map((item) => createPackingItem(item));
