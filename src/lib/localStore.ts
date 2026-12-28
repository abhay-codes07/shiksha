/**
 * Shiksha's database: named records kept in this browser's localStorage. There is no server copy, so
 * they stay on the device, survive a refresh or restart, and update in every open tab.
 */
const PREFIX = "shiksha.";

type Store<T> = { read: () => T; set: (next: T) => void; subscribe: (listener: () => void) => () => void };

const stores = new Map<string, Store<unknown> & { forget: () => void }>();

const isRecord = (value: unknown) => typeof value === "object" && value !== null && !Array.isArray(value);

/** The store with this name. Every caller shares it, and the first one's `initial` is what an empty store holds. */
export function localStore<T>(name: string, initial: T): Store<T> {
  const existing = stores.get(name);
  if (existing) return existing as unknown as Store<T>;

  const key = PREFIX + name;
  const listeners = new Set<() => void>();
  let cached: T | undefined;

  function read(): T {
    if (cached !== undefined) return cached;
    try {
      const saved = JSON.parse(window.localStorage.getItem(key) ?? "null");
      // Fields added since the record was saved start at their initial value.
      cached = saved === null ? initial : isRecord(saved) && isRecord(initial) ? { ...initial, ...saved } : saved;
    } catch {
      cached = initial;
    }
    return cached as T;
  }

  function set(next: T) {
    cached = next;
    try {
      window.localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // Storage can be full or blocked; the app still works for this session.
    }
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  }

  /** Drops the copy in memory, so the next read comes from the browser. */
  function forget() {
    cached = undefined;
    listeners.forEach((listener) => listener());
  }

  // Another tab saved something (or, when there is no key, erased everything).
  if (typeof window !== "undefined") {
    window.addEventListener("storage", (event) => {
      if (event.key === key || event.key === null) forget();
    });
  }
  const store = { read, set, subscribe, forget };
  stores.set(name, store as unknown as Store<unknown> & { forget: () => void });
  return store;
}

/** Erases everything Shiksha has saved in this browser. */
export function eraseEverything() {
  try {
    Object.keys(window.localStorage).filter((key) => key.startsWith(PREFIX)).forEach((key) => window.localStorage.removeItem(key));
  } catch {
    // Storage is blocked, so there is nothing saved to erase.
  }
  stores.forEach((store) => store.forget());
}
