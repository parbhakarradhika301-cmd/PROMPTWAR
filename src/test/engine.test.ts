import { describe, expect, it } from "vitest";
import { runArray, runAnswer, computeStreak, type ArrayMode } from "@/lib/engine";
import { EMPTY_SESSION, grade, nextQuestionId, recordAttempt } from "@/lib/practice-engine";
import { QUESTIONS } from "@/data/questions";
import { PRACTICE } from "@/data/practice";

const rnd = (n: number, dup: boolean) => {
  const a: number[] = [];
  let v = -5;
  for (let i = 0; i < n; i++) {
    v += dup ? Math.floor(Math.random() * 2) : 1 + Math.floor(Math.random() * 3);
    a.push(v);
  }
  return a;
};

describe("array dry-run engine matches brute force", () => {
  it("classic/lower/upper/floor/first/last", () => {
    for (let t = 0; t < 300; t++) {
      const a = rnd(1 + (t % 12), t % 2 === 0);
      const x = -6 + Math.floor(Math.random() * 30);
      const brute: Record<string, number> = {
        lower: a.findIndex((v) => v >= x) === -1 ? a.length : a.findIndex((v) => v >= x),
        upper: a.findIndex((v) => v > x) === -1 ? a.length : a.findIndex((v) => v > x),
        floor: a.map((v, i) => (v <= x ? i : -1)).reduce((m, i) => Math.max(m, i), -1),
        first: a.indexOf(x),
        last: a.lastIndexOf(x),
      };
      for (const m of Object.keys(brute))
        expect(runArray(m as ArrayMode, a, x).result).toBe(brute[m]);
      const c = runArray("classic", a, x).result;
      expect(c === -1 ? !a.includes(x) : a[c] === x).toBe(true);
    }
  });
  it("rotated, min of rotated, peak", () => {
    for (let t = 0; t < 200; t++) {
      const base = rnd(1 + (t % 10), t % 3 === 0);
      const k = Math.floor(Math.random() * base.length);
      const r = [...base.slice(k), ...base.slice(0, k)];
      const x = base[Math.floor(Math.random() * base.length)] ?? 0;
      const f = runArray("rotated", r, x).result;
      expect(r[f]).toBe(x);
      expect(r[runArray("minRotated", r, 0).result]).toBe(Math.min(...r));
    }
    const p = [1, 2, 1, 3, 5, 6, 4];
    const i = runArray("peak", p, 0).result;
    expect((p[i] ?? 0) > (p[i - 1] ?? -Infinity) && (p[i] ?? 0) > (p[i + 1] ?? -Infinity)).toBe(
      true,
    );
  });
  it("answer search finds min and max feasible", () => {
    expect(
      runAnswer(
        1,
        11,
        "min",
        (k) => [3, 6, 7, 11].reduce((h, p) => h + Math.ceil(p / k), 0) <= 8,
        () => "",
      ).result,
    ).toBe(4);
    expect(
      runAnswer(
        0,
        20,
        "max",
        (r) => r * r <= 20,
        () => "",
      ).result,
    ).toBe(4);
  });
});

describe("every problem's dry run reaches a final step", () => {
  it.each(QUESTIONS.map((q) => [q.slug, q] as const))("%s", (_s, q) => {
    expect(q.hints).toHaveLength(2);
    expect(q.assess.length).toBeGreaterThanOrEqual(1);
    if (q.dryRun.type === "array")
      expect(runArray(q.dryRun.mode, q.dryRun.arr, q.dryRun.target).steps.at(-1)?.final).toBe(true);
  });
});

describe("streak", () => {
  it("counts consecutive days ending today or yesterday", () => {
    expect(computeStreak(["2026-12-03", "2026-12-04", "2026-12-05"], "2026-12-05")).toBe(3);
    expect(computeStreak(["2026-12-03", "2026-12-04"], "2026-12-05")).toBe(2);
    expect(computeStreak(["2026-12-01"], "2026-12-05")).toBe(0);
  });
});

describe("adaptive practice", () => {
  const ids = ["q1", "q2", "q3", "q4", "q5", "q6", "q7", "q8"];
  const base = { hints: 0, level: 1, tag: "X" };
  it("a wrong answer comes back after 4 other questions", () => {
    let s = EMPTY_SESSION;
    s = recordAttempt(s, { id: "q1", correct: true, ms: 5000, ...base }, 0).session;
    s = recordAttempt(s, { id: "q2", correct: true, ms: 5000, ...base }, 0).session;
    s = recordAttempt(s, { id: "q3", correct: false, ms: 5000, ...base }, 0).session;
    const seq: string[] = [];
    for (let i = 0; i < 5; i++) {
      const n = nextQuestionId(s, ids)!;
      seq.push(n.id);
      s = recordAttempt(s, { id: n.id, correct: true, ms: 5000, ...base }, 0).session;
    }
    expect(seq).toEqual(["q4", "q5", "q6", "q7", "q3"]);
    expect(s.pending).toHaveLength(0);
  });
  it("a slow question is repeated and cleared once answered faster", () => {
    let s = EMPTY_SESSION;
    s = recordAttempt(s, { id: "q1", correct: true, ms: 10000, ...base }, 0).session;
    s = recordAttempt(s, { id: "q2", correct: true, ms: 10000, ...base }, 0).session;
    const r = recordAttempt(s, { id: "q3", correct: true, ms: 90000, ...base }, 0);
    expect(r.scheduled?.reason).toBe("slow");
    const again = recordAttempt(r.session, { id: "q3", correct: true, ms: 30000, ...base }, 0);
    expect(again.improved).toBe(true);
    expect(again.session.pending).toHaveLength(0);
  });
  it("grades object answers per field", () => {
    expect(grade({ low: 0, high: 6 }, { low: "0", high: "6" })).toEqual([]);
    expect(grade({ isFirst: false, n: 3 }, { isFirst: "no", n: "4" })).toEqual(["n"]);
    expect(grade("B", { value: "b" })).toEqual([]);
  });
  it("every bank question's answer grades correct against itself", () => {
    expect(PRACTICE).toHaveLength(50);
    for (const q of PRACTICE) {
      const given =
        typeof q.answer === "object"
          ? Object.fromEntries(Object.entries(q.answer).map(([k, v]) => [k, String(v)]))
          : { value: String(q.answer) };
      expect(grade(q.answer, given)).toEqual([]);
    }
  });
});

import { analytics, learnerLevel } from "@/lib/practice-engine";
describe("learner level", () => {
  const counts = { 1: 4, 2: 4, 3: 4, 4: 4 };
  const mk = (level: number, n: number, correct: boolean) =>
    Array.from({ length: n }, (_, i) => ({
      id: `L${level}-${i}`,
      correct,
      ms: 5000,
      hints: 0,
      repeat: false,
      at: 0,
      level,
      tag: "X",
    }));
  it("is null with fewer than 5 attempts", () => {
    expect(
      learnerLevel(
        analytics({ attempts: mk(1, 3, true), pending: [], mastered: [] }, 16, [1, 2, 3, 4]),
        counts,
      ).level,
    ).toBeNull();
  });
  it("Beginner, Intermediate, Pro", () => {
    expect(
      learnerLevel(
        analytics({ attempts: mk(1, 5, false), pending: [], mastered: [] }, 16, [1, 2, 3, 4]),
        counts,
      ).level,
    ).toBe("Beginner");
    expect(
      learnerLevel(
        analytics(
          { attempts: [...mk(1, 4, true), ...mk(2, 3, true)], pending: [], mastered: [] },
          16,
          [1, 2, 3, 4],
        ),
        counts,
      ).level,
    ).toBe("Intermediate");
    expect(
      learnerLevel(
        analytics(
          { attempts: [...mk(3, 3, true), ...mk(4, 3, true)], pending: [], mastered: [] },
          16,
          [1, 2, 3, 4],
        ),
        counts,
      ).level,
    ).toBe("Pro");
  });
});
