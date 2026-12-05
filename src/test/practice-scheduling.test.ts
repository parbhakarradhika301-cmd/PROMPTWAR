import { describe, expect, it } from "vitest";
import { nextQuestionId, type Pending, type Session } from "@/lib/practice-engine";
import { fmtTime } from "@/lib/utils";

/** Previous sort-based implementation: regression oracle for the linear scan. */
function previousNext(s: Session, ids: string[]) {
  const due = s.pending
    .filter((p) => p.dueAt <= s.attempts.length)
    .sort((a, b) => a.dueAt - b.dueAt)[0];
  if (due) return { id: due.id, repeat: true };
  const seen = new Set(s.attempts.map((a) => a.id));
  const fresh = ids.find((id) => !seen.has(id));
  if (fresh) return { id: fresh, repeat: false };
  const earliest = s.pending.slice().sort((a, b) => a.dueAt - b.dueAt)[0];
  return earliest ? { id: earliest.id, repeat: true } : null;
}

function session(count: number, pending: Pending[]): Session {
  return {
    attempts: Array.from({ length: count }, (_, i) => ({
      id: `Q${i}`,
      correct: true,
      ms: 1000,
      hints: 0,
      repeat: false,
      at: i,
      level: 1,
      tag: "test",
    })),
    pending,
    mastered: [],
  };
}

describe("repeat selection regression", () => {
  it("preserves due repeats, unseen questions, exhausted banks and stable ties", () => {
    const ids = ["Q0", "Q1", "Q2", "Q3", "Q4"];
    for (let done = 0; done <= 7; done++) {
      for (let firstDue = 0; firstDue <= 8; firstDue++) {
        for (let secondDue = 0; secondDue <= 8; secondDue++) {
          const s = session(done, [
            { id: "Q1", dueAt: firstDue, reason: "wrong", prevMs: 30000 },
            { id: "Q0", dueAt: secondDue, reason: "slow", prevMs: 40000 },
          ]);
          expect(nextQuestionId(s, ids)).toEqual(previousNext(s, ids));
        }
      }
    }
  });

  it("does not mutate pending order or the supplied question list", () => {
    const s = session(4, [
      { id: "Q2", dueAt: 3, reason: "wrong", prevMs: 30000 },
      { id: "Q1", dueAt: 1, reason: "slow", prevMs: 40000 },
    ]);
    const ids = ["Q0", "Q1", "Q2"];
    const before = structuredClone({ s, ids });
    expect(nextQuestionId(s, ids)).toEqual({ id: "Q1", repeat: true });
    expect({ s, ids }).toEqual(before);
  });

  it("returns null only when no fresh questions or repeats remain", () => {
    expect(nextQuestionId(session(0, []), ["Q0"])).toEqual({ id: "Q0", repeat: false });
    expect(nextQuestionId(session(1, []), ["Q0"])).toBeNull();
    expect(nextQuestionId(session(0, []), [])).toBeNull();
  });
});

it("preserves the existing timer formatting around the minute boundary", () => {
  expect(fmtTime(0)).toBe("0s");
  expect(fmtTime(59000)).toBe("59s");
  expect(fmtTime(59500)).toBe("1m 0s");
  expect(fmtTime(125000)).toBe("2m 5s");
});
