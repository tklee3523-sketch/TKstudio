import { useCallback, useEffect, useRef, useState } from 'react';
import { PORTFOLIO_ITEMS, TRACK_MAP } from '../data/portfolio';
import type { PortfolioCategory, PortfolioItem } from '../types/portfolio';

const STORAGE_KEY = 'tk_studio_portfolio_items_v2';

export type AdminAuthMode = 'setup' | 'login' | 'local';
export type StorageMode = 'server' | 'local';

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

function loadLocalItems(): { items: PortfolioItem[]; isCustomized: boolean } {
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
  const initial = loadLocalItems();
  const [items, setItems] = useState<PortfolioItem[]>(initial.items);
  const [isCustomized, setIsCustomized] = useState<boolean>(
    initial.isCustomized,
  );
  const [storageMode, setStorageMode] = useState<StorageMode>('local');
  const [adminMode, setAdminMode] = useState<AdminAuthMode>('local');
  const [adminEnabled, setAdminEnabled] = useState<boolean>(
    import.meta.env.VITE_ENABLE_ADMIN !== 'false',
  );
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const itemsRef = useRef(items);
  itemsRef.current = items;
  const authTokenRef = useRef(authToken);
  authTokenRef.current = authToken;
  const storageModeRef = useRef(storageMode);
  storageModeRef.current = storageMode;

  // Probe server portfolio + admin status on mount
  useEffect(() => {
    let active = true;

    async function hydrateFromServer() {
      try {
        const [portfolioRes, statusRes] = await Promise.all([
          fetch('/api/portfolio', { cache: 'no-store' }),
          fetch('/api/admin/status', { cache: 'no-store' }),
        ]);

        if (!active) return;

        if (portfolioRes.ok && statusRes.ok) {
          const portfolioData = (await portfolioRes.json()) as {
            items?: unknown;
            source?: string;
          };
          const statusData = (await statusRes.json()) as {
            enabled?: boolean;
            mode?: 'setup' | 'login';
          };

          setStorageMode('server');
          if (typeof statusData.enabled === 'boolean') {
            setAdminEnabled(
              import.meta.env.VITE_ENABLE_ADMIN !== 'false' &&
                statusData.enabled,
            );
          }
          if (statusData.mode === 'setup' || statusData.mode === 'login') {
            setAdminMode(statusData.mode);
          }

          if (
            Array.isArray(portfolioData.items) &&
            portfolioData.items.every(isValidItem)
          ) {
            setItems(portfolioData.items);
            setIsCustomized(true);
          } else {
            setItems(PORTFOLIO_ITEMS);
            setIsCustomized(false);
          }
        }
      } catch {
        // Static-only environment: keep localStorage mode silently
      }
    }

    void hydrateFromServer();
    return () => {
      active = false;
    };
  }, []);

  // Persist locally only when running in pure static local mode
  useEffect(() => {
    if (storageMode !== 'local' || !isCustomized) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota errors
    }
  }, [items, isCustomized, storageMode]);

  const persistServerItems = useCallback(async (nextItems: PortfolioItem[]) => {
    if (storageModeRef.current !== 'server') return true;
    const token = authTokenRef.current;
    if (!token) {
      setSyncError('관리자 인증이 만료되었습니다. 다시 로그인해 주세요.');
      return false;
    }

    try {
      const response = await fetch('/api/portfolio', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ items: nextItems }),
      });

      if (response.status === 401) {
        setAuthToken(null);
        setSyncError('관리자 세션이 만료되었습니다. 다시 로그인해 주세요.');
        return false;
      }

      if (!response.ok) {
        const err = (await response.json().catch(() => ({}))) as {
          error?: string;
        };
        setSyncError(err.error ?? '서버 저장 중 오류가 발생했습니다.');
        return false;
      }

      setSyncError(null);
      return true;
    } catch {
      setSyncError('서버에 연결할 수 없습니다.');
      return false;
    }
  }, []);

  const setupAdmin = useCallback(async (password: string) => {
    const response = await fetch('/api/admin/setup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = (await response.json().catch(() => ({}))) as {
      token?: string;
      error?: string;
    };
    if (!response.ok || !data.token) {
      throw new Error(data.error ?? '관리자 설정에 실패했습니다.');
    }
    setAuthToken(data.token);
    setAdminMode('login');
    setSyncError(null);
  }, []);

  const loginAdmin = useCallback(async (password: string) => {
    const response = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });
    const data = (await response.json().catch(() => ({}))) as {
      token?: string;
      error?: string;
    };
    if (!response.ok || !data.token) {
      throw new Error(data.error ?? '로그인에 실패했습니다.');
    }
    setAuthToken(data.token);
    setSyncError(null);
  }, []);

  const logoutAdmin = useCallback(() => {
    setAuthToken(null);
    setSyncError(null);
  }, []);

  const applyUpdate = useCallback(
    (updater: (prev: PortfolioItem[]) => PortfolioItem[]) => {
      const prevItems = itemsRef.current;
      const nextItems = updater(prevItems);
      setItems(nextItems);
      setIsCustomized(true);

      if (storageModeRef.current === 'server') {
        void persistServerItems(nextItems).then((ok) => {
          if (!ok) {
            setItems(prevItems);
          }
        });
      }
    },
    [persistServerItems],
  );

  const addItem = useCallback(
    (newItem: Omit<PortfolioItem, 'id'>) => {
      const id = `${newItem.category}-${Date.now().toString(36)}`;
      applyUpdate((prev) => [...prev, { ...newItem, id }]);
    },
    [applyUpdate],
  );

  const updateItem = useCallback(
    (updated: PortfolioItem) => {
      applyUpdate((prev) =>
        prev.map((item) => (item.id === updated.id ? updated : item)),
      );
    },
    [applyUpdate],
  );

  const deleteItem = useCallback(
    (id: string) => {
      applyUpdate((prev) => prev.filter((item) => item.id !== id));
    },
    [applyUpdate],
  );

  const moveItem = useCallback(
    (
      id: string,
      direction: -1 | 1,
      scopedCategory: PortfolioCategory = 'all',
    ) => {
      applyUpdate((prev) => {
        const index = prev.findIndex((item) => item.id === id);
        if (index < 0) return prev;

        let targetIndex = -1;
        if (scopedCategory === 'all') {
          targetIndex = index + direction;
        } else {
          for (
            let i = index + direction;
            i >= 0 && i < prev.length;
            i += direction
          ) {
            if (prev[i].category === scopedCategory) {
              targetIndex = i;
              break;
            }
          }
        }

        if (targetIndex < 0 || targetIndex >= prev.length) return prev;
        const copy = [...prev];
        const [moved] = copy.splice(index, 1);
        copy.splice(targetIndex, 0, moved);
        return copy;
      });
    },
    [applyUpdate],
  );

  const resetItems = useCallback(() => {
    const prevItems = itemsRef.current;
    setItems(PORTFOLIO_ITEMS);
    setIsCustomized(false);

    if (storageModeRef.current === 'server') {
      const token = authTokenRef.current;
      if (!token) {
        setItems(prevItems);
        setSyncError('관리자 인증이 만료되었습니다. 다시 로그인해 주세요.');
        return;
      }
      void fetch('/api/portfolio', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
        .then(async (res) => {
          if (!res.ok) {
            setItems(prevItems);
            setIsCustomized(true);
            setSyncError('초기화 중 오류가 발생했습니다.');
          } else {
            setSyncError(null);
          }
        })
        .catch(() => {
          setItems(prevItems);
          setIsCustomized(true);
          setSyncError('서버에 연결할 수 없습니다.');
        });
      return;
    }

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
    storageMode,
    adminMode,
    adminEnabled,
    isAuthenticated: storageMode === 'local' || Boolean(authToken),
    syncError,
    clearSyncError: useCallback(() => setSyncError(null), []),
    setupAdmin,
    loginAdmin,
    logoutAdmin,
    addItem,
    updateItem,
    deleteItem,
    moveItem,
    resetItems,
    exportJson,
  };
}
