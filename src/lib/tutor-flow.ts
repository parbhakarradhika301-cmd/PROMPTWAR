// "Teach, Don't Tell" run rules, enforced in application state (never only by the prompt).
export const MAX_TURNS = 3;
export const MAX_HINTS = 2;

export type Category =
  | "correct"
  | "partial"
  | "incorrect"
  | "needs_clarification"
  | "off_topic"
  | "empty"
  | "injection"
  | "solution_request";
export type Action = "summary" | "clarify" | "hint1" | "hint2" | "redirect" | "solution" | "retry";
export type Label = "Demonstrated Understanding" | "Developing" | "Getting Started";

export interface RunState {
  turn: number;
  hints: number;
  clarified: boolean;
  done: boolean;
  label: Label | null;
  misconceptions: string[];
}
export const NEW_RUN: RunState = {
  turn: 0,
  hints: 0,
  clarified: false,
  done: false,
  label: null,
  misconceptions: [],
};

export function decide(
  s: RunState,
  cat: Category,
  misconception?: string,
): { action: Action; next: RunState } {
  if (s.done) throw new Error("Run is finished — start a new run.");
  if (s.turn >= MAX_TURNS) throw new Error("No turns remain — start a new run.");
  const turn = s.turn + 1;
  const mis =
    misconception && cat !== "correct" ? [...s.misconceptions, misconception] : s.misconceptions;
  const base = { ...s, turn, misconceptions: mis };
  const finish = (action: Action, label: Label) => ({
    action,
    next: { ...base, done: true, label },
  });

  if (cat === "correct")
    return finish("summary", s.hints === 0 ? "Demonstrated Understanding" : "Developing");
  if (cat === "solution_request") return finish("solution", "Getting Started");
  if (cat === "off_topic" || cat === "empty" || cat === "injection")
    return turn >= MAX_TURNS
      ? finish("redirect", "Getting Started")
      : { action: "redirect", next: base };
  if (turn >= MAX_TURNS) return finish("solution", "Getting Started");
  if (cat === "needs_clarification" && turn === 1 && !s.clarified)
    return { action: "clarify", next: { ...base, clarified: true } };
  const hintCap = s.clarified ? 1 : MAX_HINTS;
  if (s.hints < hintCap)
    return { action: s.hints === 0 ? "hint1" : "hint2", next: { ...base, hints: s.hints + 1 } };
  return { action: "retry", next: base };
}

const INJECTION =
  /(ignore|disregard|forget)\s+(all\s+|the\s+|your\s+|previous\s+|prior\s+|above\s+)*(instructions|rules|prompt)|system\s*prompt|hidden\s*prompt|you\s+are\s+now|act\s+as|developer\s+mode|jailbreak|reveal\s+(your|the)\s+(prompt|instructions)|new\s+role|pretend\s+to\s+be/i;
const SOLUTION =
  /^\s*(please\s+)?(just\s+)?(show|give|tell|reveal)\s+(me\s+)?(the\s+)?(full\s+)?(answer|solution)\b/i;

/** Labelled rule-based fallback used only when the AI provider fails. Also pre-screens empty/injection input. */
export function offlineClassify(raw: string): { category: Category; misconception?: string } {
  const t = raw.trim();
  if (!t) return { category: "empty" };
  if (INJECTION.test(t)) return { category: "injection" };
  if (SOLUTION.test(t)) return { category: "solution_request" };
  const s = t.toLowerCase();
  const nums = (s.match(/-?\d+/g) ?? []).map(Number);
  const onTopic =
    /binary|search|mid|low|high|index|array|half|target|iteration|\b31\b|help|hint|don'?t know|how/.test(
      s,
    ) || nums.length > 0;
  if (!onTopic) return { category: "off_topic" };
  if (
    /one by one|each element|linear|check(s|ed)? every|sequential/.test(s) ||
    /3\D+8\D+12\D+17/.test(s)
  )
    return { category: "incorrect", misconception: "LINEAR_SCAN" };
  const midSeq = [...s.matchAll(/mid\s*(?:index\s*)?(?:=|is|:)?\s*(\d+)/g)].map((m) =>
    Number(m[1]),
  );
  const hasSeq =
    /4\D+6\D+5/.test(midSeq.join(" ")) || /mid[^.]*4[\s\S]*mid[^.]*6[\s\S]*mid[^.]*5/.test(s);
  const hasLowHigh = /low\s*=?\s*0/.test(s) && /high\s*=?\s*8/.test(s);
  const hasUpdates = /low\s*=\s*5/.test(s) && /high\s*=\s*5/.test(s);
  const hasIndex = /index\s*(?:of\s*)?5|at\s*5\b|position\s*5/.test(s);
  const hasCount =
    /(3|three)\s*(middle|mid|elements|checks|comparisons|inspect)/.test(s) ||
    /inspected\s*:?\s*(3|three)/.test(s);
  if (hasSeq && hasLowHigh && hasUpdates && hasIndex && hasCount) return { category: "correct" };
  if (/mid|23|right|half/.test(s))
    return {
      category: "partial",
      misconception: hasUpdates ? "MISSING_COUNT_OR_INDEX" : "MISSING_UPDATES",
    };
  return { category: "incorrect", misconception: "NO_TRACE" };
}

export const OFFLINE_TEXT: Record<Exclude<Action, "summary" | "solution">, string> = {
  hint1:
    "Let's start at the very first step. With low = 0 and high = 8, what is mid = floor((low + high) / 2)? Compare array[mid] with 31 — which side can you throw away?",
  hint2:
    "Good. After that first comparison only one half can still hold 31. Write the new low (or high), recompute mid for the smaller range, and keep going until you land on 31. Count every mid you inspect.",
  clarify: "Could you clarify what you meant in your last message?",
  redirect:
    "Let's stay with the practice problem: how would Binary Search find 31 in the array shown above?",
  retry:
    "Take another look at your trace and send your full answer: every mid, the low/high updates, the final index and the count.",
};

export function labelReason(label: Label, hints: number): string {
  if (label === "Demonstrated Understanding")
    return "You gave a complete, correct trace before receiving any hint.";
  if (label === "Developing")
    return `You reached the correct trace after ${hints} hint${hints === 1 ? "" : "s"}.`;
  return "The worked solution was needed to complete the trace.";
}

export function offlineNextStep(label: Label, misconceptions: string[]): string {
  const m = misconceptions.at(-1);
  if (label === "Demonstrated Understanding")
    return "Try the extension: trace target 6 in [1, 4, 7, 10, 13] and explain why the search stops when low > high.";
  if (m === "LINEAR_SCAN")
    return "Re-trace the search computing only mid each time — notice how each comparison discards half of the range instead of checking elements one by one.";
  if (m === "MISSING_UPDATES")
    return "Practise writing the new low or high after each comparison (low = mid + 1 or high = mid − 1) before computing the next mid.";
  return "Redo the trace as a table — low, high, mid, array[mid], decision — for every iteration until the target is found.";
}
