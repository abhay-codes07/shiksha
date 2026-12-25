/**
 * A tiny localStorage-backed store. Everything a child does stays in their own
 * browser: there are no accounts and no server-side database.
 */
export type LocalStore<T> = {
  get: () => T;
  getInitial: () => T;
  set: (next: T | ((current: T) => T)) => void;
  subscribe: (listener: () => void) => () => void;
};

export function createLocalStore<T>(key: string, initial: T): LocalStore<T> {
  const listeners = new Set<() => void>();
  let cached: T | undefined;

  function read(): T {
    if (cached !== undefined) return cached;
    try {
      const raw = window.localStorage.getItem(key);
      cached = raw ? { ...initial, ...JSON.parse(raw) } : initial;
    } catch {
      cached = initial;
    }
    return cached as T;
  }

  return {
    get: read,
    getInitial: () => initial,
    set(next) {
      const value = typeof next === "function" ? (next as (current: T) => T)(read()) : next;
      cached = value;
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Storage can be full or blocked; the app still works for this session.
      }
      listeners.forEach((listener) => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
