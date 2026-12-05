import { useSyncExternalStore } from "react";
import { computeStreak } from "./engine";

export type Status = "not-started" | "in-progress" | "completed";
export interface QProgress {
  status: Status;
  hints: number;
  solution: boolean;
}
export interface Store {
  q: Record<string, QProgress>;
  bookmarks: string[];
  correct: number;
  answered: number;
  days: string[];
}

const KEY = "bsa-progress-v1";
const EMPTY: Store = { q: {}, bookmarks: [], correct: 0, answered: 0, days: [] };
let cache: Store | null = null;
const listeners = new Set<() => void>();

function load(): Store {
  if (cache) return cache;
  try {
    const raw = window.localStorage.getItem(KEY);
    cache = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<Store>) } : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function save(next: Store) {
  cache = next;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* storage full or blocked: keep in memory */
  }
  listeners.forEach((l) => l());
}

const today = () => new Date().toISOString().slice(0, 10);

function update(fn: (s: Store) => Store) {
  const s = fn(load());
  const d = today();
  save(s.days.includes(d) ? s : { ...s, days: [...s.days, d].slice(-400) });
}

export function useProgress(): Store {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    load,
    () => EMPTY,
  );
}

export const getQ = (s: Store, slug: string): QProgress =>
  s.q[slug] ?? { status: "not-started", hints: 0, solution: false };

function patchQ(slug: string, p: Partial<QProgress>) {
  update((s) => ({ ...s, q: { ...s.q, [slug]: { ...getQ(s, slug), ...p } } }));
}

export const progress = {
  start(slug: string) {
    if (getQ(load(), slug).status === "not-started") patchQ(slug, { status: "in-progress" });
  },
  useHint(slug: string, n: number) {
    patchQ(slug, { hints: Math.max(getQ(load(), slug).hints, n) });
  },
  showSolution(slug: string) {
    patchQ(slug, { solution: true });
  },
  complete(slug: string) {
    patchQ(slug, { status: "completed" });
  },
  toggleCompletion(slug: string) {
    patchQ(slug, {
      status: getQ(load(), slug).status === "completed" ? "in-progress" : "completed",
    });
  },
  answer(correct: boolean) {
    update((s) => ({ ...s, answered: s.answered + 1, correct: s.correct + (correct ? 1 : 0) }));
  },
  toggleBookmark(slug: string) {
    update((s) => ({
      ...s,
      bookmarks: s.bookmarks.includes(slug)
        ? s.bookmarks.filter((b) => b !== slug)
        : [...s.bookmarks, slug],
    }));
  },
  reset() {
    save(EMPTY);
  },
};

export function streakOf(s: Store) {
  return computeStreak(s.days, today());
}
