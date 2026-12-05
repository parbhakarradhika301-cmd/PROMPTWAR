import bank from "./practice-bank.json";

export type AnswerValue = string | number | boolean;
export interface TraceRow {
  step: number;
  low: number;
  high: number;
  mid: number;
  value: number;
  comparison: string;
  action: string;
}
export interface PracticeQ {
  id: string;
  order: number;
  level: number;
  levelName: string;
  type: "mcq" | "numeric" | "object" | "trace";
  topic: string;
  question: string;
  options?: { id: string; text: string }[];
  array?: number[];
  target?: number;
  trace?: TraceRow[];
  answer: AnswerValue | Record<string, AnswerValue>;
  explanation: string;
  hints: string[];
  misconceptionTag: string;
}
export interface Level {
  level: number;
  name: string;
  count: number;
  description: string;
}

export const LEVELS: Level[] = bank.levels;
export const PRACTICE: PracticeQ[] = (bank.questions as unknown as PracticeQ[])
  .slice()
  .sort((a, b) => a.order - b.order);
export const getPractice = (id: string) => PRACTICE.find((q) => q.id === id);

export const MISCONCEPTIONS: Record<string, string> = {
  UNSORTED: "Forgetting the array must be sorted",
  WRONG_MID: "Computing mid incorrectly",
  WRONG_INDEX: "Index / off-by-one mistakes",
  MISSING_UPDATES: "Forgetting mid ± 1 when moving pointers",
  WRONG_COUNT: "Miscounting comparisons",
  LINEAR_SCAN: "Thinking in linear-scan terms",
  LOW_EQ_MID: "Setting low = mid (infinite loop risk)",
};

export const fieldLabel = (k: string) =>
  k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());
