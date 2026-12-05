import type { ArrayMode } from "@/lib/engine";

export type Difficulty = "Easy" | "Medium" | "Hard";
export type PatternId =
  | "classic"
  | "bounds"
  | "occurrence"
  | "reduction"
  | "answer"
  | "firsttrue"
  | "rotated"
  | "peak"
  | "matrix"
  | "infinite"
  | "floating"
  | "partition"
  | "nearly"
  | "monotonic";

/** One multiple-choice question. o = [option text, why it is right/wrong]; a = index of the correct option; c = rephrased clarification. */
export interface MCQ {
  q: string;
  o: [string, string][];
  a: number;
  c?: string;
}

export interface Approach {
  name: string;
  intuition: string;
  steps: string[];
  time: string;
  space: string;
  verdict: string;
}

export type DryRun =
  | { type: "array"; mode: ArrayMode; arr: number[]; target: number; caption: string }
  | {
      type: "answer";
      lo: number;
      hi: number;
      goal: "min" | "max";
      pred: (x: number) => boolean;
      describe: (x: number) => string;
      caption: string;
    }
  | { type: "text"; caption: string; steps: string[] };

export interface Question {
  slug: string;
  title: string;
  difficulty: Difficulty;
  pattern: PatternId;
  source: string;
  statement: string;
  constraints: string[];
  examples: { input: string; output: string; explain?: string }[];
  understand: { given: string; find: string; output: string; why: string; analogy?: string };
  identify: {
    sorted: boolean;
    monotonic: boolean;
    element: boolean;
    boundary: boolean;
    onAnswer: boolean;
    why: string;
  };
  think: MCQ[];
  hints: [string, string];
  approaches: Approach[];
  loop: "<=" | "<";
  cpp: string;
  py: string;
  complexity: string;
  edge: string[];
  assess: MCQ[];
  dryRun: DryRun;
}
