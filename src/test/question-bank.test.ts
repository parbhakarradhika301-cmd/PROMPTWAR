import { describe, expect, it } from "vitest";
import { QUESTIONS } from "@/data/questions";
import { PRACTICE } from "@/data/practice";

describe("question library", () => {
  it("keeps 47 guided problems split into the three advertised difficulty levels", () => {
    expect(QUESTIONS).toHaveLength(47);
    expect(QUESTIONS.filter((q) => q.difficulty === "Easy")).toHaveLength(14);
    expect(QUESTIONS.filter((q) => q.difficulty === "Medium")).toHaveLength(21);
    expect(QUESTIONS.filter((q) => q.difficulty === "Hard")).toHaveLength(12);
  });

  it("keeps all 50 adaptive practice questions available", () => {
    expect(PRACTICE).toHaveLength(50);
    expect(new Set(QUESTIONS.map((q) => q.slug)).size).toBe(QUESTIONS.length);
  });
});
