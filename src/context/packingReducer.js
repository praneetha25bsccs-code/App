import {
  createMovingBox,
  isValidMovingBox,
  toggleBoxPacked,
  updateMovingBox,
} from '../models/movingBox.js';
import {
  createPackingItem,
  isValidPackingItem,
  SAMPLE_PACKING_ITEMS,
  togglePackingItemPacked,
  updatePackingItem,
} from '../models/packingItem.js';
import { SAMPLE_MOVING_BOXES } from '../models/movingBox.js';

export const PACKING_ACTIONS = {
  // Inventory item actions
  ADD_ITEM: 'ADD_ITEM',
  UPDATE_ITEM: 'UPDATE_ITEM',
  DELETE_ITEM: 'DELETE_ITEM',
  TOGGLE_ITEM_PACKED: 'TOGGLE_ITEM_PACKED',

  // Box actions
  ADD_BOX: 'ADD_BOX',
  UPDATE_BOX: 'UPDATE_BOX',
  DELETE_BOX: 'DELETE_BOX',
  TOGGLE_BOX_PACKED: 'TOGGLE_BOX_PACKED',

  // Bulk / hydration actions
  SET_PACKING_DATA: 'SET_PACKING_DATA',
  RESET_PACKING_DATA: 'RESET_PACKING_DATA',
};

export const initialPackingState = {
  items: SAMPLE_PACKING_ITEMS,
  boxes: SAMPLE_MOVING_BOXES,
};

/**
 * Pure reducer managing MovingMate packing inventory items and moving boxes.
 */
export function packingReducer(state = initialPackingState, action) {
  if (!action || !action.type) {
    return state;
  }

  switch (action.type) {
    // --- Items ---
    case PACKING_ACTIONS.ADD_ITEM: {
      const payload = action.payload;
      if (!payload) return state;

      const nextItem = isValidPackingItem(payload)
        ? payload
        : createPackingItem(payload);

      if (state.items.some((item) => item.id === nextItem.id)) {
        return state;
      }

      return {
        ...state,
        items: [nextItem, ...state.items],
      };
    }

    case PACKING_ACTIONS.UPDATE_ITEM: {
      const targetId = action.payload?.id;
      if (!targetId) return state;
      const updates = action.payload.updates ?? action.payload;

      let changed = false;
      const nextItems = state.items.map((item) => {
        if (item.id !== targetId) return item;
        changed = true;
        return updatePackingItem(item, updates);
      });

      return changed ? { ...state, items: nextItems } : state;
    }

    case PACKING_ACTIONS.DELETE_ITEM: {
      const targetId =
        typeof action.payload === 'string'
          ? action.payload
          : action.payload?.id;
      if (!targetId) return state;

      const nextItems = state.items.filter((item) => item.id !== targetId);
      return nextItems.length === state.items.length
        ? state
        : { ...state, items: nextItems };
    }

    case PACKING_ACTIONS.TOGGLE_ITEM_PACKED: {
      const targetId =
        typeof action.payload === 'string'
          ? action.payload
          : action.payload?.id;
      if (!targetId) return state;

      let changed = false;
      const nextItems = state.items.map((item) => {
        if (item.id !== targetId) return item;
        changed = true;
        return togglePackingItemPacked(item);
      });

      return changed ? { ...state, items: nextItems } : state;
    }

    // --- Boxes ---
    case PACKING_ACTIONS.ADD_BOX: {
      const payload = action.payload;
      if (!payload) return state;

      const nextBox = isValidMovingBox(payload)
        ? { ...payload, isPacked: Boolean(payload.isPacked) }
        : createMovingBox(payload, state.boxes);

      if (state.boxes.some((box) => box.id === nextBox.id)) {
        return state;
      }

      return {
        ...state,
        boxes: [nextBox, ...state.boxes],
      };
    }

    case PACKING_ACTIONS.UPDATE_BOX: {
      const targetId = action.payload?.id;
      if (!targetId) return state;
      const updates = action.payload.updates ?? action.payload;

      let changed = false;
      const nextBoxes = state.boxes.map((box) => {
        if (box.id !== targetId) return box;
        changed = true;
        return updateMovingBox(box, updates, state.boxes);
      });

      return changed ? { ...state, boxes: nextBoxes } : state;
    }

    case PACKING_ACTIONS.DELETE_BOX: {
      const targetId =
        typeof action.payload === 'string'
          ? action.payload
          : action.payload?.id;
      if (!targetId) return state;

      const nextBoxes = state.boxes.filter((box) => box.id !== targetId);
      return nextBoxes.length === state.boxes.length
        ? state
        : { ...state, boxes: nextBoxes };
    }

    case PACKING_ACTIONS.TOGGLE_BOX_PACKED: {
      const targetId =
        typeof action.payload === 'string'
          ? action.payload
          : action.payload?.id;
      if (!targetId) return state;

      let changed = false;
      const nextBoxes = state.boxes.map((box) => {
        if (box.id !== targetId) return box;
        changed = true;
        return toggleBoxPacked(box);
      });

      return changed ? { ...state, boxes: nextBoxes } : state;
    }

    // --- Bulk ---
    case PACKING_ACTIONS.SET_PACKING_DATA: {
      const incomingItems = Array.isArray(action.payload?.items)
        ? action.payload.items.filter((item) => isValidPackingItem(item))
        : [];
      const incomingBoxes = Array.isArray(action.payload?.boxes)
        ? action.payload.boxes
            .filter((box) => isValidMovingBox(box))
            .map((box) => ({ ...box, isPacked: Boolean(box.isPacked) }))
        : [];

      return {
        items: incomingItems,
        boxes: incomingBoxes,
      };
    }

    case PACKING_ACTIONS.RESET_PACKING_DATA: {
      return {
        items: Array.isArray(action.payload?.items)
          ? [...action.payload.items]
          : [...SAMPLE_PACKING_ITEMS],
        boxes: Array.isArray(action.payload?.boxes)
          ? [...action.payload.boxes]
          : [...SAMPLE_MOVING_BOXES],
      };
    }

    default:
      return state;
  }
}

export default packingReducer;
