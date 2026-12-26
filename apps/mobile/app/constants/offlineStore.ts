import { useEffect, useState } from "react";
import { Platform } from "react-native";

export type OfflineAction = {
  id: string;
  type: "ORDER_SUBMIT";
  payload: Record<string, unknown>;
  createdAt: number;
};

const memoryFallback = new Map<string, string>();
const QUEUE_KEY = "ctc_offline_queue_v2";

export function saveCache<T>(key: string, value: T): void {
  try {
    const raw = JSON.stringify(value);
    if (Platform.OS === "web" && typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(key, raw);
      return;
    }
    memoryFallback.set(key, raw);
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCache<T>(key: string, fallback: T): T {
  try {
    let raw: string | null = null;
    if (Platform.OS === "web" && typeof window !== "undefined" && window.localStorage) {
      raw = window.localStorage.getItem(key);
    } else {
      raw = memoryFallback.get(key) ?? null;
    }
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function getOfflineQueue(): OfflineAction[] {
  const items = loadCache<OfflineAction[]>(QUEUE_KEY, []);
  return Array.isArray(items) ? items.filter((item) => item?.type === "ORDER_SUBMIT") : [];
}

export function enqueueOfflineOrder(payload: Record<string, unknown>): OfflineAction[] {
  const next: OfflineAction[] = [
    ...getOfflineQueue(),
    { id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, type: "ORDER_SUBMIT", payload, createdAt: Date.now() },
  ];
  saveCache(QUEUE_KEY, next);
  return next;
}

export function useNetworkAndQueue(apiBaseUrl = "http://localhost:4000/api") {
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    if (Platform.OS === "web" && typeof navigator !== "undefined") {
      return navigator.onLine !== false;
    }
    return true;
  });
  const [queue, setQueue] = useState<OfflineAction[]>(() => getOfflineQueue());
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return;
    window.localStorage?.removeItem("ctc_offline_queue_v1");
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  useEffect(() => {
    if (!isOnline || queue.length === 0 || syncing) return;
    let cancelled = false;
    setSyncing(true);

    const flush = async () => {
      const remaining: OfflineAction[] = [];
      for (const item of queue) {
        try {
          const res = await fetch(`${apiBaseUrl}/orders`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(item.payload),
          });
          if (!res.ok) remaining.push(item);
        } catch {
          remaining.push(item);
        }
      }
      if (!cancelled) {
        saveCache(QUEUE_KEY, remaining);
        setQueue(remaining);
        setSyncing(false);
      }
    };

    flush();
    return () => {
      cancelled = true;
    };
  }, [isOnline, queue, syncing, apiBaseUrl]);

  const queueOfflineOrder = (payload: Record<string, unknown>) => {
    const updated = enqueueOfflineOrder(payload);
    setQueue(updated);
  };

  return { isOnline, queueCount: queue.length, syncing, queueOfflineOrder };
}
