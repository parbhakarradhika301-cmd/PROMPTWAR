import { useSyncExternalStore } from "react";
import { EMPTY_SESSION, type Session } from "./practice-engine";

const KEY = "bsa-practice-v1";
let cache: Session | null = null;
const listeners = new Set<() => void>();

function load(): Session {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? { ...EMPTY_SESSION, ...(JSON.parse(raw) as Partial<Session>) } : EMPTY_SESSION;
  } catch {
    cache = EMPTY_SESSION;
  }
  return cache;
}

export function saveSession(s: Session) {
  cache = s;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s));
  } catch {
    /* keep in memory */
  }
  listeners.forEach((l) => l());
}

export const getSession = load;

export function useSession(): Session {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    load,
    () => EMPTY_SESSION,
  );
}
