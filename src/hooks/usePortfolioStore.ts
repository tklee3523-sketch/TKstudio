import { useCallback, useEffect, useState } from 'react';
import { PORTFOLIO_ITEMS, TRACK_MAP } from '../data/portfolio';
import type { PortfolioItem } from '../types/portfolio';

const STORAGE_KEY = 'tk_studio_portfolio_items_v1';

function isValidItem(candidate: unknown): candidate is PortfolioItem {
  if (!candidate || typeof candidate !== 'object') return false;
  const item = candidate as Partial<PortfolioItem>;
  return (
    typeof item.id === 'string' &&
    typeof item.title === 'string' &&
    typeof item.youtubeId === 'string' &&
    typeof item.category === 'string' &&
    item.category in TRACK_MAP &&
    (item.aspect === '16:9' || item.aspect === '9:16')
  );
}

function loadInitialItems(): { items: PortfolioItem[]; isCustomized: boolean } {
  if (typeof window === 'undefined') {
    return { items: PORTFOLIO_ITEMS, isCustomized: false };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { items: PORTFOLIO_ITEMS, isCustomized: false };
    }
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every(isValidItem)) {
      return { items: parsed, isCustomized: true };
    }
  } catch {
    // Fall back to default items when storage is unavailable or corrupted
  }

  return { items: PORTFOLIO_ITEMS, isCustomized: false };
}

export function usePortfolioStore() {
  const initial = loadInitialItems();
  const [items, setItems] = useState<PortfolioItem[]>(initial.items);
  const [isCustomized, setIsCustomized] = useState<boolean>(
    initial.isCustomized,
  );

  useEffect(() => {
    if (!isCustomized) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, isCustomized]);

  const addItem = useCallback((newItem: Omit<PortfolioItem, 'id'>) => {
    const id = `${newItem.category}-${Date.now().toString(36)}`;
    setItems((prev) => [...prev, { ...newItem, id }]);
    setIsCustomized(true);
  }, []);

  const updateItem = useCallback((updated: PortfolioItem) => {
    setItems((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
    setIsCustomized(true);
  }, []);

  const deleteItem = useCallback((id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setIsCustomized(true);
  }, []);

  const resetItems = useCallback(() => {
    setItems(PORTFOLIO_ITEMS);
    setIsCustomized(false);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
  }, []);

  const exportJson = useCallback(() => {
    return JSON.stringify(items, null, 2);
  }, [items]);

  return {
    items,
    isCustomized,
    addItem,
    updateItem,
    deleteItem,
    resetItems,
    exportJson,
  };
}
