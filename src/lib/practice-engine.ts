// Adaptive practice scheduling and analytics. Pure functions so they can be tested.
import type { AnswerValue } from "@/data/practice";

export const REPEAT_GAP = 4; // a missed or slow question comes back after this many other questions
export const SLOW_FACTOR = 1.75; // slower than 1.75× the learner's average counts as "struggled"
export const MIN_SLOW_MS = 20_000; // ...but never flag answers under 20 seconds as slow

export interface Attempt {
  id: string;
  correct: boolean;
  ms: number;
  hints: number;
  repeat: boolean;
  at: number;
  level: number;
  tag: string;
}
export interface Pending {
  id: string;
  reason: "wrong" | "slow";
  dueAt: number;
  prevMs: number;
}
export interface Session {
  attempts: Attempt[];
  pending: Pending[];
  mastered: string[];
}

export const EMPTY_SESSION: Session = { attempts: [], pending: [], mastered: [] };

export function normalize(v: unknown): string {
  if (typeof v === "boolean") return v ? "true" : "false";
  if (typeof v === "number") return String(v);
  const s = String(v ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
  if (s === "yes") return "true";
  if (s === "no") return "false";
  const n = Number(s);
  return s !== "" && !Number.isNaN(n) ? String(n) : s;
}

/** Returns the keys the learner got wrong ([] = fully correct). For scalar answers the key is "value". */
export function grade(
  expected: AnswerValue | Record<string, AnswerValue>,
  given: Record<string, string>,
): string[] {
  if (typeof expected !== "object")
    return normalize(given["value"]) === normalize(expected) ? [] : ["value"];
  return Object.keys(expected).filter((k) => normalize(given[k]) !== normalize(expected[k]));
}

export function averageMs(s: Session): number {
  if (s.attempts.length === 0) return 0;
  return s.attempts.reduce((t, a) => t + a.ms, 0) / s.attempts.length;
}

/** Pick the next question: a due repeat first, otherwise the next unseen question in order. */
export function nextQuestionId(
  s: Session,
  orderedIds: string[],
): { id: string; repeat: boolean } | null {
  const done = s.attempts.length;
  let earliest: Pending | undefined;
  for (const pending of s.pending) {
    if (!earliest || pending.dueAt < earliest.dueAt) earliest = pending;
  }
  const due = earliest && earliest.dueAt <= done ? earliest : undefined;
  if (due) return { id: due.id, repeat: true };
  const seen = new Set(s.attempts.map((a) => a.id));
  const fresh = orderedIds.find((id) => !seen.has(id));
  if (fresh) return { id: fresh, repeat: false };
  return earliest ? { id: earliest.id, repeat: true } : null;
}

/** Record an attempt and update the repeat schedule. */
export function recordAttempt(
  s: Session,
  a: Omit<Attempt, "repeat" | "at">,
  now: number,
): { session: Session; scheduled: Pending | null; improved: boolean | null } {
  const avg = averageMs(s);
  const wasPending = s.pending.find((p) => p.id === a.id);
  const attempt: Attempt = { ...a, repeat: s.attempts.some((x) => x.id === a.id), at: now };
  const attempts = [...s.attempts, attempt];
  let pending = s.pending.filter((p) => p.id !== a.id);
  let mastered = s.mastered.filter((m) => m !== a.id);
  let scheduled: Pending | null = null;
  const slow = s.attempts.length >= 2 && a.ms > Math.max(MIN_SLOW_MS, avg * SLOW_FACTOR);
  const improved = wasPending ? a.correct && a.ms < wasPending.prevMs : null;

  if (!a.correct)
    scheduled = { id: a.id, reason: "wrong", dueAt: attempts.length + REPEAT_GAP, prevMs: a.ms };
  else if (wasPending && wasPending.reason === "slow" && !improved)
    scheduled = { id: a.id, reason: "slow", dueAt: attempts.length + REPEAT_GAP, prevMs: a.ms };
  else if (!wasPending && slow)
    scheduled = { id: a.id, reason: "slow", dueAt: attempts.length + REPEAT_GAP, prevMs: a.ms };

  if (scheduled) pending = [...pending, scheduled];
  else mastered = [...mastered, a.id];
  return { session: { attempts, pending, mastered }, scheduled, improved };
}

export interface Analytics {
  done: number;
  total: number;
  attempts: number;
  wrong: number;
  repeats: number;
  mastered: number;
  avgMs: number;
  accuracy: number;
  byLevel: { level: number; done: number; correct: number; attempts: number; avgMs: number }[];
  weakTags: { tag: string; wrong: number }[];
  improvements: { id: string; firstMs: number; lastMs: number }[];
  pending: Pending[];
}

export function analytics(s: Session, total: number, levels: number[]): Analytics {
  const a = s.attempts;
  const correct = a.filter((x) => x.correct).length;
  const tags = new Map<string, number>();
  a.filter((x) => !x.correct).forEach((x) => tags.set(x.tag, (tags.get(x.tag) ?? 0) + 1));
  const byId = new Map<string, Attempt[]>();
  a.forEach((x) => byId.set(x.id, [...(byId.get(x.id) ?? []), x]));
  const improvements = [...byId.entries()]
    .filter(([, l]) => l.length > 1)
    .map(([id, l]) => ({ id, firstMs: l[0]?.ms ?? 0, lastMs: l[l.length - 1]?.ms ?? 0 }));
  return {
    done: byId.size,
    total,
    attempts: a.length,
    wrong: a.length - correct,
    repeats: a.filter((x) => x.repeat).length,
    mastered: s.mastered.length,
    avgMs: averageMs(s),
    accuracy: a.length ? correct / a.length : 0,
    byLevel: levels.map((level) => {
      const l = a.filter((x) => x.level === level);
      return {
        level,
        done: new Set(l.map((x) => x.id)).size,
        correct: l.filter((x) => x.correct).length,
        attempts: l.length,
        avgMs: l.length ? l.reduce((t, x) => t + x.ms, 0) / l.length : 0,
      };
    }),
    weakTags: [...tags.entries()]
      .map(([tag, wrong]) => ({ tag, wrong }))
      .sort((x, y) => y.wrong - x.wrong),
    improvements,
    pending: s.pending,
  };
}

export type LearnerLevel = "Beginner" | "Intermediate" | "Pro";
/** Beginner → Intermediate → Pro, from per-level accuracy (≥ 70%) and coverage (≥ half the level answered). */
export function learnerLevel(
  a: Analytics,
  levelCounts: Record<number, number>,
): { level: LearnerLevel | null; reason: string } {
  if (a.attempts < 5)
    return { level: null, reason: "Answer at least 5 questions to get your level." };
  const strong = a.byLevel
    .filter(
      (l) =>
        l.attempts > 0 &&
        l.correct / l.attempts >= 0.7 &&
        l.done >= Math.ceil((levelCounts[l.level] ?? 1) / 2),
    )
    .map((l) => l.level);
  const top = Math.max(0, ...strong);
  if (top >= 4)
    return { level: "Pro", reason: "Strong accuracy on advanced applications (Level 4)." };
  if (top >= 2)
    return {
      level: "Intermediate",
      reason: `Solid on Level ${top}. Push into ${top === 2 ? "full traces and edge cases" : "advanced applications"} to reach Pro.`,
    };
  return { level: "Beginner", reason: "Building foundations — keep going through Levels 1 and 2." };
}
