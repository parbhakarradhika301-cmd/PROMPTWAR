import { describe, expect, it } from "vitest";
import { QUESTIONS } from "@/data/questions";
import { PRACTICE } from "@/data/practice";
import { dryRunFrames, practiceFrames } from "@/lib/walkthrough";
import { runArray, runAnswer } from "@/lib/engine";

describe("Every-question animated review", () => {
  it("covers all 47 guided problems using their own algorithm or authored walkthrough", () => {
    expect(QUESTIONS).toHaveLength(47);
    for (const q of QUESTIONS) {
      const frames = dryRunFrames(q.dryRun);
      expect(frames.length, q.slug).toBeGreaterThan(1);
      expect(
        frames.every((f) => f.note.trim().length > 0),
        q.slug,
      ).toBe(true);
      if (q.dryRun.type === "array") {
        const run = runArray(q.dryRun.mode, q.dryRun.arr, q.dryRun.target);
        expect(frames.map((f) => f.mid)).toEqual(run.steps.map((s) => s.mid));
        expect(frames.at(-1)?.note).toBe(run.steps.at(-1)?.note);
      } else if (q.dryRun.type === "answer") {
        const run = runAnswer(
          q.dryRun.lo,
          q.dryRun.hi,
          q.dryRun.goal,
          q.dryRun.pred,
          q.dryRun.describe,
        );
        expect(frames.at(-1)?.range?.ans).toBe(run.result);
      } else expect(frames.map((f) => f.note)).toEqual(q.dryRun.steps);
    }
  });
  it("covers all 50 practice questions without inventing classic-search traces", () => {
    expect(PRACTICE).toHaveLength(50);
    for (const q of PRACTICE) {
      const frames = practiceFrames(q);
      expect(frames.length, q.id).toBeGreaterThan(1);
      expect(frames.at(-1)?.note, q.id).toBe(q.explanation);
      if (q.trace) {
        expect(frames.slice(1, -1).map((f) => f.mid)).toEqual(
          q.trace.map((t) => (q.array ? t.mid : undefined)),
        );
        expect(frames.slice(1, -1).map((f) => f.note)).toEqual(
          q.trace.map((t) => `${t.comparison}. ${t.action}`),
        );
      } else expect(frames.slice(1, -1).map((f) => f.note)).toEqual(q.hints);
    }
  });
});
