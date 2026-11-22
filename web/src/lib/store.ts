"use client";

import { useSyncExternalStore } from "react";

type Listener = () => void;

export interface Store<T> {
  get: () => T;
  set: (next: T) => void;
  update: (fn: (prev: T) => T) => void;
  subscribe: (listener: Listener) => () => void;
  getServerSnapshot: () => T;
}

/**
 * Tiny persisted store on top of localStorage.
 * - Referentially stable snapshots (required by useSyncExternalStore)
 * - Survives disabled/blocked storage (falls back to memory)
 * - Syncs across browser tabs via the `storage` event
 */
export function createLocalStore<T>(
  key: string,
  fallback: T,
  isValid: (value: unknown) => value is T,
): Store<T> {
  const listeners = new Set<Listener>();
  let memory: string | null = null;
  let cache: { raw: string | null; value: T } | null = null;

  const readRaw = (): string | null => {
    try {
      return window.localStorage.getItem(key) ?? memory;
    } catch {
      return memory;
    }
  };

  const get = (): T => {
    const raw = readRaw();
    if (cache && cache.raw === raw) return cache.value;
    let value = fallback;
    if (raw) {
      try {
        const parsed: unknown = JSON.parse(raw);
        if (isValid(parsed)) value = parsed;
      } catch {
        /* corrupted entry → fallback */
      }
    }
    cache = { raw, value };
    return value;
  };

  const set = (next: T) => {
    const raw = JSON.stringify(next);
    memory = raw;
    try {
      window.localStorage.setItem(key, raw);
    } catch {
      /* storage full or blocked → keep in memory */
    }
    cache = { raw, value: next };
    listeners.forEach((l) => l());
  };

  const subscribe = (listener: Listener) => {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key === key) listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  return {
    get,
    set,
    update: (fn) => set(fn(get())),
    subscribe,
    getServerSnapshot: () => fallback,
  };
}

export function useStore<T>(store: Store<T>): T {
  return useSyncExternalStore(store.subscribe, store.get, store.getServerSnapshot);
}
