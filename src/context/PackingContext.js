import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createMovingBox,
  createPackingItem,
  getBoxesSummary,
  getPackingSummary,
  SAMPLE_MOVING_BOXES,
  SAMPLE_PACKING_ITEMS,
} from '../models';
import { clampPercentage } from '../utils/dashboardHelpers';
import {
  loadUserPackingData,
  saveUserPackingData,
} from '../utils/packingStorage';
import { useAuth } from './AuthContext';
import { PACKING_ACTIONS, packingReducer } from './packingReducer';

const PackingContext = createContext(null);

/**
 * PackingProvider
 *
 * Manages inventory items and moving boxes via useReducer, persists all
 * packing data per user in AsyncStorage, restores it on launch, and
 * exposes combined packing completion progress.
 */
export function PackingProvider({
  children,
  initialItems = SAMPLE_PACKING_ITEMS,
  initialBoxes = SAMPLE_MOVING_BOXES,
}) {
  const { user, isLoading: isAuthLoading } = useAuth();
  const userId = user?.id || null;

  const [state, dispatch] = useReducer(packingReducer, {
    items: [],
    boxes: [],
  });
  const [isHydrated, setIsHydrated] = useState(false);
  const [storageError, setStorageError] = useState(null);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const hydratedUserIdRef = useRef(null);
  const skipNextPersistRef = useRef(false);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // Hydrate per-user packing data whenever authenticated user changes
  useEffect(() => {
    if (isAuthLoading) return undefined;

    let cancelled = false;

    async function hydrate() {
      setStorageError(null);

      if (!userId) {
        hydratedUserIdRef.current = null;
        dispatch({
          type: PACKING_ACTIONS.SET_PACKING_DATA,
          payload: { items: [], boxes: [] },
        });
        setLastSyncedAt(null);
        setIsHydrated(true);
        return;
      }

      setIsHydrated(false);

      const result = await loadUserPackingData(AsyncStorage, userId, {
        items: initialItems,
        boxes: initialBoxes,
      });
      if (cancelled || !isMountedRef.current) return;

      dispatch({
        type: PACKING_ACTIONS.SET_PACKING_DATA,
        payload: { items: result.items, boxes: result.boxes },
      });

      if (result.error) {
        setStorageError(result.error);
      }

      skipNextPersistRef.current = !result.needsSeed;
      hydratedUserIdRef.current = userId;
      setIsHydrated(true);

      if (result.needsSeed) {
        const seedResult = await saveUserPackingData(AsyncStorage, userId, {
          items: result.items,
          boxes: result.boxes,
        });
        if (!cancelled && isMountedRef.current) {
          if (seedResult.ok) {
            setLastSyncedAt(seedResult.savedAt);
          } else if (seedResult.error) {
            setStorageError(seedResult.error);
          }
        }
      }
    }

    hydrate();

    return () => {
      cancelled = true;
    };
  }, [userId, isAuthLoading, initialItems, initialBoxes]);

  // Persist changes to AsyncStorage automatically after hydration
  useEffect(() => {
    if (!isHydrated || !userId || hydratedUserIdRef.current !== userId) {
      return undefined;
    }

    if (skipNextPersistRef.current) {
      skipNextPersistRef.current = false;
      return undefined;
    }

    let cancelled = false;

    async function persist() {
      const result = await saveUserPackingData(AsyncStorage, userId, {
        items: state.items,
        boxes: state.boxes,
      });
      if (cancelled || !isMountedRef.current) return;

      if (result.ok) {
        setLastSyncedAt(result.savedAt);
      } else if (result.error) {
        setStorageError(result.error);
      }
    }

    persist();

    return () => {
      cancelled = true;
    };
  }, [state.items, state.boxes, userId, isHydrated]);

  const itemSummary = useMemo(
    () => getPackingSummary(state.items),
    [state.items]
  );

  const boxSummary = useMemo(
    () => getBoxesSummary(state.boxes),
    [state.boxes]
  );

  const overallProgress = useMemo(() => {
    const total = itemSummary.totalItems + boxSummary.totalBoxes;
    const completed = itemSummary.packedItems + boxSummary.packedBoxes;
    return {
      total,
      completed,
      remaining: total - completed,
      percentage: total > 0 ? clampPercentage((completed / total) * 100) : 0,
    };
  }, [itemSummary, boxSummary]);

  // Item Actions
  const addItem = useCallback((itemInput) => {
    const nextItem = createPackingItem(itemInput);
    dispatch({ type: PACKING_ACTIONS.ADD_ITEM, payload: nextItem });
    return nextItem;
  }, []);

  const updateItem = useCallback((id, updates) => {
    dispatch({
      type: PACKING_ACTIONS.UPDATE_ITEM,
      payload: { id, updates },
    });
  }, []);

  const deleteItem = useCallback((id) => {
    dispatch({
      type: PACKING_ACTIONS.DELETE_ITEM,
      payload: { id },
    });
  }, []);

  const toggleItemPacked = useCallback((id) => {
    dispatch({
      type: PACKING_ACTIONS.TOGGLE_ITEM_PACKED,
      payload: { id },
    });
  }, []);

  // Box Actions
  const addBox = useCallback(
    (boxInput) => {
      const nextBox = createMovingBox(boxInput, state.boxes);
      dispatch({ type: PACKING_ACTIONS.ADD_BOX, payload: nextBox });
      return nextBox;
    },
    [state.boxes]
  );

  const updateBox = useCallback((id, updates) => {
    dispatch({
      type: PACKING_ACTIONS.UPDATE_BOX,
      payload: { id, updates },
    });
  }, []);

  const deleteBox = useCallback((id) => {
    dispatch({
      type: PACKING_ACTIONS.DELETE_BOX,
      payload: { id },
    });
  }, []);

  const toggleBoxPacked = useCallback((id) => {
    dispatch({
      type: PACKING_ACTIONS.TOGGLE_BOX_PACKED,
      payload: { id },
    });
  }, []);

  const resetPackingData = useCallback(() => {
    dispatch({
      type: PACKING_ACTIONS.RESET_PACKING_DATA,
      payload: { items: initialItems, boxes: initialBoxes },
    });
  }, [initialItems, initialBoxes]);

  const clearStorageError = useCallback(() => {
    setStorageError(null);
  }, []);

  const value = useMemo(
    () => ({
      items: state.items,
      boxes: state.boxes,
      itemSummary,
      boxSummary,
      overallProgress,
      isLoading: !isHydrated,
      isHydrated,
      storageError,
      lastSyncedAt,
      dispatch,
      addItem,
      updateItem,
      deleteItem,
      toggleItemPacked,
      addBox,
      updateBox,
      deleteBox,
      toggleBoxPacked,
      resetPackingData,
      clearStorageError,
    }),
    [
      state.items,
      state.boxes,
      itemSummary,
      boxSummary,
      overallProgress,
      isHydrated,
      storageError,
      lastSyncedAt,
      addItem,
      updateItem,
      deleteItem,
      toggleItemPacked,
      addBox,
      updateBox,
      deleteBox,
      toggleBoxPacked,
      resetPackingData,
      clearStorageError,
    ]
  );

  return (
    <PackingContext.Provider value={value}>{children}</PackingContext.Provider>
  );
}

export function usePacking() {
  const context = useContext(PackingContext);
  if (!context) {
    throw new Error('usePacking must be used within a PackingProvider.');
  }
  return context;
}

export { PACKING_ACTIONS };
export default PackingContext;
