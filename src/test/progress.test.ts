import { beforeEach, describe, expect, it } from "vitest";
import { progress, type Store } from "@/lib/progress";

function savedProgress(): Store {
  return JSON.parse(localStorage.getItem("bsa-progress-v1") ?? "{}") as Store;
}

describe("problem completion control", () => {
  beforeEach(() => progress.reset());

  it("marks an unstarted problem complete and persists the result", () => {
    progress.toggleCompletion("binary-search");
    expect(savedProgress().q["binary-search"]?.status).toBe("completed");
  });

  it("allows undoing completion without clearing hints or changing answer accuracy", () => {
    progress.useHint("binary-search", 2);
    progress.answer(true);
    progress.complete("binary-search");
    progress.toggleCompletion("binary-search");
    const saved = savedProgress();
    expect(saved.q["binary-search"]).toEqual({ status: "in-progress", hints: 2, solution: false });
    expect(saved.correct).toBe(1);
    expect(saved.answered).toBe(1);
  });
});
