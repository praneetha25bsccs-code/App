import { clampPercentage } from '../utils/dashboardHelpers.js';
import { PACKING_ROOM_META, PACKING_ROOMS, VALID_PACKING_ROOMS } from './packingItem.js';

/**
 * Generates a unique, human-readable MovingMate box ID (e.g. BOX-KT-01).
 */
export function generateBoxId(originRoom = PACKING_ROOMS.LIVING_ROOM, existingBoxes = []) {
  const code = PACKING_ROOM_META[originRoom]?.code || 'BX';
  const prefix = `BOX-${code}-`;
  const usedNumbers = new Set();

  for (const box of existingBoxes) {
    if (typeof box?.id === 'string' && box.id.toUpperCase().startsWith(prefix)) {
      const suffix = box.id.slice(prefix.length);
      const parsed = Number.parseInt(suffix, 10);
      if (Number.isFinite(parsed) && parsed > 0) {
        usedNumbers.add(parsed);
      }
    }
  }

  let next = 1;
  while (usedNumbers.has(next)) {
    next += 1;
  }

  return `${prefix}${String(next).padStart(2, '0')}`;
}

/**
 * Parses comma- or newline-separated content text into a clean list of items.
 */
export function parseBoxContents(raw) {
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw !== 'string') return [];
  return raw
    .split(/[\n,]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

/**
 * Validates input fields when creating or updating a moving box.
 */
export function validateMovingBoxInput(input = {}, existingBoxes = []) {
  const errors = {};
  const originRoom = input.originRoom ?? '';
  const destinationRoom = input.destinationRoom ?? '';
  const contents = parseBoxContents(input.contents);
  const id = typeof input.id === 'string' ? input.id.trim().toUpperCase() : '';

  if (id) {
    if (id.length < 3 || id.length > 24) {
      errors.id = 'Box ID must be between 3 and 24 characters.';
    } else if (existingBoxes.some((box) => box.id.toUpperCase() === id)) {
      errors.id = 'This Box ID is already in use. Choose a unique ID.';
    }
  }

  if (!VALID_PACKING_ROOMS.includes(originRoom)) {
    errors.originRoom = 'Please select the room this box is packed from.';
  }

  if (!VALID_PACKING_ROOMS.includes(destinationRoom)) {
    errors.destinationRoom = 'Please select a destination room.';
  }

  if (contents.length === 0) {
    errors.contents = 'Add at least one item to describe the box contents.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

/**
 * Creates a normalized MovingBox record with a unique ID and ISO timestamps.
 */
export function createMovingBox(input = {}, existingBoxes = []) {
  const originRoom = input.originRoom ?? PACKING_ROOMS.LIVING_ROOM;
  const destinationRoom = input.destinationRoom ?? originRoom;
  const validation = validateMovingBoxInput(
    {
      ...input,
      originRoom,
      destinationRoom,
    },
    existingBoxes
  );

  if (!validation.isValid) {
    const error = new Error(Object.values(validation.errors)[0]);
    error.code = 'INVALID_BOX';
    error.errors = validation.errors;
    throw error;
  }

  const nowISO = new Date().toISOString();
  const isPacked = Boolean(input.isPacked);
  const id =
    typeof input.id === 'string' && input.id.trim()
      ? input.id.trim().toUpperCase()
      : generateBoxId(originRoom, existingBoxes);
  const createdAt =
    typeof input.createdAt === 'string' && !Number.isNaN(Date.parse(input.createdAt))
      ? input.createdAt
      : nowISO;
  const updatedAt =
    typeof input.updatedAt === 'string' && !Number.isNaN(Date.parse(input.updatedAt))
      ? input.updatedAt
      : createdAt;

  return {
    id,
    originRoom,
    destinationRoom,
    contents: parseBoxContents(input.contents),
    isFragile: Boolean(input.isFragile),
    isPacked,
    packedAt: isPacked
      ? typeof input.packedAt === 'string' && !Number.isNaN(Date.parse(input.packedAt))
        ? input.packedAt
        : updatedAt
      : null,
    notes: typeof input.notes === 'string' ? input.notes.trim() : '',
    createdAt,
    updatedAt,
  };
}

/**
 * Updates an existing MovingBox immutably while preserving createdAt.
 */
export function updateMovingBox(box, updates = {}, existingBoxes = []) {
  if (!isValidMovingBox(box)) {
    throw new Error('Cannot update an invalid moving box.');
  }

  const others = existingBoxes.filter((item) => item.id !== box.id);
  const nextPacked =
    updates.isPacked !== undefined ? Boolean(updates.isPacked) : Boolean(box.isPacked);
  const nowISO = new Date().toISOString();

  let nextPackedAt = box.packedAt ?? null;
  if (nextPacked && !box.isPacked) {
    nextPackedAt = nowISO;
  } else if (!nextPacked) {
    nextPackedAt = null;
  }

  return createMovingBox(
    {
      ...box,
      ...updates,
      id: updates.id !== undefined ? updates.id : box.id,
      createdAt: box.createdAt,
      isPacked: nextPacked,
      packedAt: nextPackedAt,
      updatedAt: nowISO,
    },
    others
  );
}

/**
 * Toggles a moving box's packed status immutably.
 */
export function toggleBoxPacked(box) {
  return updateMovingBox(box, { isPacked: !box.isPacked });
}

/**
 * Computes aggregate completion metrics for moving boxes.
 */
export function getBoxesSummary(boxes = []) {
  const totalBoxes = boxes.length;
  const packedBoxes = boxes.filter((box) => Boolean(box.isPacked)).length;
  const fragileCount = boxes.filter((box) => box.isFragile).length;
  const totalContents = boxes.reduce(
    (sum, box) => sum + (box.contents?.length || 0),
    0
  );

  return {
    totalBoxes,
    packedBoxes,
    remainingBoxes: totalBoxes - packedBoxes,
    fragileCount,
    totalContents,
    percentage:
      totalBoxes > 0 ? clampPercentage((packedBoxes / totalBoxes) * 100) : 0,
  };
}

/**
 * Runtime schema guard for a MovingBox object.
 */
export function isValidMovingBox(box) {
  if (!box || typeof box !== 'object') return false;
  if (typeof box.id !== 'string' || !box.id.trim()) return false;
  if (!VALID_PACKING_ROOMS.includes(box.originRoom)) return false;
  if (!VALID_PACKING_ROOMS.includes(box.destinationRoom)) return false;
  if (!Array.isArray(box.contents) || box.contents.length === 0) return false;
  if (typeof box.isFragile !== 'boolean') return false;
  return true;
}

/**
 * Searches boxes by ID, origin room, destination room, contents, notes, or "fragile".
 */
export function searchBoxes(boxes = [], query = '') {
  const normalized = String(query || '').trim().toLowerCase();
  if (!normalized) return [...boxes];

  return boxes.filter((box) => {
    const originLabel = (PACKING_ROOM_META[box.originRoom]?.label || '').toLowerCase();
    const destLabel = (PACKING_ROOM_META[box.destinationRoom]?.label || '').toLowerCase();
    const contentsText = (box.contents || []).join(' ').toLowerCase();
    const notesText = (box.notes || '').toLowerCase();
    const fragileMatch =
      box.isFragile && ('fragile'.includes(normalized) || normalized === 'break');

    return (
      box.id.toLowerCase().includes(normalized) ||
      originLabel.includes(normalized) ||
      destLabel.includes(normalized) ||
      contentsText.includes(normalized) ||
      notesText.includes(normalized) ||
      fragileMatch
    );
  });
}

function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Formats a clean plain-text printable label for sharing or printing fallback.
 */
export function formatPrintableLabelText(box) {
  const origin = PACKING_ROOM_META[box.originRoom]?.label || box.originRoom;
  const destination =
    PACKING_ROOM_META[box.destinationRoom]?.label || box.destinationRoom;

  const lines = [
    '==============================',
    'MOVINGMATE BOX LABEL',
    '==============================',
    `BOX ID:      ${box.id}`,
    `FROM ROOM:   ${origin}`,
    `TO ROOM:     ${destination.toUpperCase()}`,
    `STATUS:      ${box.isFragile ? 'FRAGILE — HANDLE WITH CARE' : 'STANDARD'}`,
    '------------------------------',
    'CONTENTS:',
    ...box.contents.map((item) => `  • ${item}`),
  ];

  if (box.notes) {
    lines.push('------------------------------');
    lines.push(`NOTES: ${box.notes}`);
  }

  lines.push('==============================');
  return lines.join('\n');
}

/**
 * Builds a print-ready HTML/CSS moving box label for Expo Print / PDF export.
 */
export function buildPrintableLabelHtml(box) {
  const origin = escapeHtml(
    PACKING_ROOM_META[box.originRoom]?.label || box.originRoom
  );
  const destination = escapeHtml(
    (PACKING_ROOM_META[box.destinationRoom]?.label || box.destinationRoom).toUpperCase()
  );
  const contentsHtml = box.contents
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join('');

  const fragileBanner = box.isFragile
    ? `<div class="fragile-banner">FRAGILE &bull; HANDLE WITH CARE &bull; THIS SIDE UP</div>`
    : '';

  const notesBlock = box.notes
    ? `<div class="notes"><strong>Notes:</strong> ${escapeHtml(box.notes)}</div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(box.id)} Label</title>
  <style>
    @page { margin: 16px; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #22282B;
      background: #FFFFFF;
      margin: 0;
      padding: 20px;
    }
    .label {
      max-width: 560px;
      margin: 0 auto;
      border: 4px solid #22282B;
      border-radius: 14px;
      overflow: hidden;
    }
    .top {
      background: #2F6F6D;
      color: #FFFFFF;
      padding: 14px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .brand {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
    }
    .box-id {
      font-size: 28px;
      font-weight: 800;
      letter-spacing: 1px;
    }
    .fragile-banner {
      background: #C4574F;
      color: #FFFFFF;
      text-align: center;
      font-size: 14px;
      font-weight: 800;
      letter-spacing: 1.2px;
      padding: 10px 14px;
    }
    .rooms {
      display: flex;
      border-bottom: 2px solid #22282B;
    }
    .room-cell {
      flex: 1;
      padding: 14px 20px;
    }
    .room-cell.dest {
      background: #F7F5F2;
      border-left: 2px solid #22282B;
    }
    .caption {
      font-size: 11px;
      font-weight: 700;
      color: #5E686D;
      letter-spacing: 1px;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .room-name {
      font-size: 20px;
      font-weight: 800;
      color: #22282B;
    }
    .contents {
      padding: 16px 20px;
    }
    ul {
      margin: 8px 0 0;
      padding-left: 20px;
      font-size: 15px;
      line-height: 1.6;
    }
    .notes {
      border-top: 2px dashed #C9C1B6;
      padding: 12px 20px;
      font-size: 13px;
      color: #5E686D;
    }
  </style>
</head>
<body>
  <div class="label">
    <div class="top">
      <div class="brand">MovingMate</div>
      <div class="box-id">${escapeHtml(box.id)}</div>
    </div>
    ${fragileBanner}
    <div class="rooms">
      <div class="room-cell">
        <div class="caption">From Room</div>
        <div class="room-name">${origin}</div>
      </div>
      <div class="room-cell dest">
        <div class="caption">Destination Room</div>
        <div class="room-name">${destination}</div>
      </div>
    </div>
    <div class="contents">
      <div class="caption">Contents (${box.contents.length})</div>
      <ul>${contentsHtml}</ul>
    </div>
    ${notesBlock}
  </div>
</body>
</html>`;
}

/**
 * Starter sample boxes demonstrating unique IDs, room routing, contents, and fragile labels.
 */
export const SAMPLE_MOVING_BOXES = (() => {
  const created = [];
  const seeds = [
    {
      originRoom: PACKING_ROOMS.KITCHEN,
      destinationRoom: PACKING_ROOMS.KITCHEN,
      contents: ['Dinner plates', 'Ceramic bowls', 'Wine glasses', 'Coffee mugs'],
      isFragile: true,
      isPacked: true,
      notes: 'Keep upright — wrapped in packing paper.',
    },
    {
      originRoom: PACKING_ROOMS.KITCHEN,
      destinationRoom: PACKING_ROOMS.KITCHEN,
      contents: ['Espresso maker', 'Electric kettle', 'Toaster'],
      isFragile: true,
      isPacked: false,
      notes: 'Do not stack heavy boxes on top.',
    },
    {
      originRoom: PACKING_ROOMS.LIVING_ROOM,
      destinationRoom: PACKING_ROOMS.LIVING_ROOM,
      contents: ['Framed art prints', 'Family photo frames', 'Decorative vase'],
      isFragile: true,
      isPacked: false,
      notes: 'Bubble-wrapped corners inside.',
    },
    {
      originRoom: PACKING_ROOMS.LIVING_ROOM,
      destinationRoom: PACKING_ROOMS.STORAGE,
      contents: ['Hardcover books', 'Board games', 'Winter throw blankets'],
      isFragile: false,
      isPacked: true,
      notes: 'Heavy box — place on bottom row.',
    },
    {
      originRoom: PACKING_ROOMS.BEDROOM,
      destinationRoom: PACKING_ROOMS.BEDROOM,
      contents: ['Bedsheets', 'Duvet cover', 'Pillowcases', 'Bedside lamps'],
      isFragile: true,
      isPacked: false,
      notes: 'Unpack first night.',
    },
    {
      originRoom: PACKING_ROOMS.OFFICE,
      destinationRoom: PACKING_ROOMS.OFFICE,
      contents: ['Monitor cables', 'Desk lamp', 'Binders', 'Important folders'],
      isFragile: false,
      isPacked: false,
      notes: 'Keep close to essentials bag.',
    },
  ];

  for (const seed of seeds) {
    created.push(createMovingBox(seed, created));
  }

  return created;
})();
