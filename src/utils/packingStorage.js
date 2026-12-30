import { isValidMovingBox, SAMPLE_MOVING_BOXES } from '../models/movingBox.js';
import { isValidPackingItem, SAMPLE_PACKING_ITEMS } from '../models/packingItem.js';

export const PACKING_STORAGE_PREFIX = '@movingmate/packing:';

/**
 * Builds a deterministic, user-specific AsyncStorage key for packing data.
 */
export function getPackingStorageKey(userId) {
  if (typeof userId !== 'string') return null;
  const trimmed = userId.trim();
  if (!trimmed) return null;
  const safeId = trimmed.replace(/[^a-zA-Z0-9._-]/g, '_');
  return `${PACKING_STORAGE_PREFIX}${safeId}`;
}

/**
 * Safely loads a user's packing inventory items and boxes from storage.
 */
export async function loadUserPackingData(
  storage,
  userId,
  fallback = { items: SAMPLE_PACKING_ITEMS, boxes: SAMPLE_MOVING_BOXES }
) {
  const key = getPackingStorageKey(userId);
  if (!key) {
    return {
      items: [...(fallback.items || [])],
      boxes: [...(fallback.boxes || [])],
      fromStorage: false,
      needsSeed: false,
      error: null,
    };
  }

  try {
    const raw = await storage.getItem(key);

    if (raw === null || raw === undefined) {
      return {
        items: [...(fallback.items || [])],
        boxes: [...(fallback.boxes || [])],
        fromStorage: false,
        needsSeed: true,
        error: null,
      };
    }

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') {
      return {
        items: [...(fallback.items || [])],
        boxes: [...(fallback.boxes || [])],
        fromStorage: false,
        needsSeed: false,
        error: 'Saved packing data looked corrupted. Loaded starter list instead.',
      };
    }

    const rawItems = Array.isArray(parsed.items) ? parsed.items : [];
    const rawBoxes = Array.isArray(parsed.boxes) ? parsed.boxes : [];

    const validItems = rawItems.filter((item) => isValidPackingItem(item));
    const validBoxes = rawBoxes
      .filter((box) => isValidMovingBox(box))
      .map((box) => ({ ...box, isPacked: Boolean(box.isPacked) }));

    const skippedCount =
      rawItems.length - validItems.length + (rawBoxes.length - validBoxes.length);

    return {
      items: validItems,
      boxes: validBoxes,
      fromStorage: true,
      needsSeed: false,
      error:
        skippedCount > 0
          ? `${skippedCount} unreadable packing ${
              skippedCount === 1 ? 'record was' : 'records were'
            } skipped while restoring.`
          : null,
    };
  } catch (err) {
    return {
      items: [...(fallback.items || [])],
      boxes: [...(fallback.boxes || [])],
      fromStorage: false,
      needsSeed: false,
      error:
        err instanceof SyntaxError
          ? 'Saved packing data could not be read. Showing starter inventory.'
          : 'Could not load saved packing data from device storage.',
    };
  }
}

/**
 * Safely persists a user's packing items and boxes under their user-specific key.
 */
export async function saveUserPackingData(storage, userId, { items = [], boxes = [] }) {
  const key = getPackingStorageKey(userId);
  if (!key) {
    return { ok: false, error: null, savedAt: null };
  }

  try {
    const validItems = Array.isArray(items)
      ? items.filter((item) => isValidPackingItem(item))
      : [];
    const validBoxes = Array.isArray(boxes)
      ? boxes.filter((box) => isValidMovingBox(box))
      : [];
    const savedAt = new Date().toISOString();

    await storage.setItem(
      key,
      JSON.stringify({
        version: 1,
        userId,
        savedAt,
        items: validItems,
        boxes: validBoxes,
      })
    );

    return { ok: true, error: null, savedAt };
  } catch {
    return {
      ok: false,
      error: 'Unable to save packing changes locally. Please check device storage.',
      savedAt: null,
    };
  }
}

/**
 * Safely deletes a user's persisted packing data key from storage.
 */
export async function clearUserPackingData(storage, userId) {
  const key = getPackingStorageKey(userId);
  if (!key) {
    return { ok: false, error: null };
  }

  try {
    await storage.removeItem(key);
    return { ok: true, error: null };
  } catch {
    return {
      ok: false,
      error: 'Unable to clear saved packing data from device storage.',
    };
  }
}
