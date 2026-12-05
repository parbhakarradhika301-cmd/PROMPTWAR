import type { DryRun } from "@/data/types";
import type { PracticeQ } from "@/data/practice";
import { runAnswer, runArray } from "./engine";

export interface ReviewFrame {
  title: string;
  note: string;
  array?: number[];
  low?: number;
  high?: number;
  mid?: number | null;
  found?: number | null;
  range?: { lo: number; hi: number; ok: boolean | null; ans: number };
}

/** Use the same engine as the lesson, never infer an algorithm from a title. */
export function dryRunFrames(spec: DryRun): ReviewFrame[] {
  if (spec.type === "array")
    return runArray(spec.mode, spec.arr, spec.target).steps.map((s, i) => ({
      title: s.final ? "The result" : i === 0 ? "Start with the search space" : `Decision ${i}`,
      note: s.note,
      array: spec.arr,
      low: s.low,
      high: s.high,
      mid: s.mid,
      found: s.final && s.ans !== null && s.ans >= 0 && s.ans < spec.arr.length ? s.ans : null,
    }));
  if (spec.type === "answer")
    return runAnswer(spec.lo, spec.hi, spec.goal, spec.pred, spec.describe).steps.map((s, i) => ({
      title: s.final ? "The result" : i === 0 ? "Possible answers" : `Test ${i}`,
      note: s.note,
      low: s.low,
      high: s.high,
      mid: s.mid,
      range: { lo: spec.lo, hi: spec.hi, ok: s.ok, ans: s.ans },
    }));
  return spec.steps.map((note, i) => ({ title: `Decision ${i + 1}`, note }));
}

/** Authored practice traces are authoritative, including non-classic searches. */
export function practiceFrames(q: PracticeQ): ReviewFrame[] {
  const start: ReviewFrame = {
    title: "What are we trying to find?",
    note: q.question,
    ...(q.array ? { array: q.array, low: 0, high: q.array.length - 1, mid: null } : {}),
  };
  const decisions: ReviewFrame[] =
    q.trace?.map((t) => ({
      title: `Check ${t.step}: ${t.value}`,
      note: `${t.comparison}. ${t.action}`,
      ...(q.array ? { array: q.array, low: t.low, high: t.high, mid: t.mid } : {}),
    })) ?? q.hints.map((note, i) => ({ title: `Reason it through: ${i + 1}`, note }));
  return [start, ...decisions, { title: "Why this answer works", note: q.explanation }];
}
