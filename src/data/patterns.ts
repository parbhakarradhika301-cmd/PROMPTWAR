import type { PatternId } from "./types";

export interface Pattern {
  id: PatternId;
  name: string;
  intuition: string;
  when: string;
  recognize: string[];
  template: string;
  mistakes: string[];
  practice: string[];
}

const BOUND = `int low = 0, high = n - 1, ans = DEFAULT;
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (condition(mid)) { ans = mid; high = mid - 1; } // first true: look left
    else low = mid + 1;
}
return ans;`;

const ANSWER_MIN = `long long low = MIN_POSSIBLE, high = MAX_POSSIBLE, ans = -1;
while (low <= high) {
    long long mid = low + (high - low) / 2;
    if (feasible(mid)) { ans = mid; high = mid - 1; } // works: try smaller
    else low = mid + 1;
}
return ans;`;

export const PATTERNS: Pattern[] = [
  {
    id: "classic",
    name: "Classic Binary Search",
    intuition: "Compare with the middle; throw away the half that can't contain the target.",
    when: "A sorted array (or range) and an exact value to find.",
    recognize: ['"sorted array" + "find target"', "O(log n) is required", "A guess-feedback game"],
    template: `int low = 0, high = n - 1;
while (low <= high) {
    int mid = low + (high - low) / 2;
    if (a[mid] == target) return mid;
    if (a[mid] < target) low = mid + 1;
    else high = mid - 1;
}
return -1;`,
    mistakes: [
      "(low + high) / 2 overflow in C++/Java",
      "Using low < high with high = mid − 1 and missing the last element",
      "Forgetting the empty-array case",
    ],
    practice: ["binary-search", "guess-number", "search-2d-matrix"],
  },
  {
    id: "bounds",
    name: "Lower Bound & Upper Bound",
    intuition: "Find the first position where a ≥ x (lower) or a > x (upper).",
    when: "Insert positions, floor/ceil, counting values in a range.",
    recognize: [
      '"smallest element ≥" or "largest element ≤"',
      '"where would it be inserted"',
      "Counting in a sorted array",
    ],
    template: BOUND,
    mistakes: ["Wrong default (n vs −1)", "Mixing ≥ and >", "Returning early on equality"],
    practice: [
      "lower-bound",
      "upper-bound",
      "search-insert-position",
      "floor-in-sorted-array",
      "ceil-in-sorted-array",
      "closest-number",
    ],
  },
  {
    id: "occurrence",
    name: "First and Last Occurrence",
    intuition: "On a match, save it and keep searching one side.",
    when: "Sorted with duplicates, and you need the edge of a block.",
    recognize: ['"first/last position"', '"count occurrences"', "Duplicates mentioned"],
    template: `if (a[mid] == x) { ans = mid; high = mid - 1; } // first; use low = mid + 1 for last
else if (a[mid] < x) low = mid + 1;
else high = mid - 1;`,
    mistakes: ["Returning on the first match", "Expanding linearly from a match (O(n))"],
    practice: ["first-occurrence", "last-occurrence", "count-occurrences", "first-last-position"],
  },
  {
    id: "reduction",
    name: "Search Space Reduction",
    intuition:
      "Keep mid when it might be the answer (high = mid) and loop while low < high until one candidate remains.",
    when: "You're narrowing to a single position like a minimum or peak.",
    recognize: [
      '"find the minimum/peak"',
      "The answer always exists",
      "Compare a[mid] with a neighbour or an end",
    ],
    template: `int low = 0, high = n - 1;
while (low < high) {
    int mid = low + (high - low) / 2;
    if (goRight(mid)) low = mid + 1;
    else high = mid;          // mid stays a candidate
}
return low;`,
    mistakes: [
      "Using low ≤ high with high = mid → infinite loop",
      "Computing mid rounding up with low = mid",
    ],
    practice: ["find-minimum-rotated", "rotation-count", "find-in-mountain-array"],
  },
  {
    id: "answer",
    name: "Binary Search on Answer",
    intuition:
      "Don't search the input — search the range of possible answers, using a yes/no check that is monotonic.",
    when: '"Minimum X such that…" or "maximum X such that…" with a checkable condition.',
    recognize: [
      "minimise the maximum / maximise the minimum",
      "An answer range you can bound (e.g. [max, sum])",
      "Checking one candidate is easy (greedy)",
    ],
    template: ANSWER_MIN,
    mistakes: [
      "Wrong range (low too small makes the check invalid)",
      "Non-monotonic check",
      "Overflow in the check's sums",
    ],
    practice: [
      "koko-eating-bananas",
      "ship-packages-d-days",
      "aggressive-cows",
      "book-allocation",
      "split-array-largest-sum",
      "painters-partition",
    ],
  },
  {
    id: "firsttrue",
    name: "First True / Last True",
    intuition: "Every boundary search is an array of F F F T T T. Find the flip.",
    when: "A condition that switches once along an index or value.",
    recognize: ["Hidden property that breaks at one point", '"first index where…"'],
    template: BOUND,
    mistakes: ["Not proving the condition is monotonic", "Off-by-one on the final answer"],
    practice: [
      "first-one-binary-array",
      "single-element-sorted-array",
      "kth-missing-positive",
      "missing-in-ap",
    ],
  },
  {
    id: "rotated",
    name: "Rotated Sorted Array",
    intuition:
      "Around any mid, at least one half is sorted; test whether the target lies inside it.",
    when: "Sorted data rotated at an unknown pivot.",
    recognize: ['"rotated"', "Sorted pieces with one drop"],
    template: `if (a[low] <= a[mid]) {                 // left sorted
    if (a[low] <= t && t < a[mid]) high = mid - 1; else low = mid + 1;
} else {                                // right sorted
    if (a[mid] < t && t <= a[high]) low = mid + 1; else high = mid - 1;
}`,
    mistakes: [
      "Using < instead of ≤ in a[low] ≤ a[mid]",
      "Forgetting duplicates need low++/high−−",
    ],
    practice: [
      "search-rotated-sorted-array",
      "search-rotated-sorted-array-ii",
      "find-minimum-rotated-ii",
      "find-minimum-rotated",
    ],
  },
  {
    id: "peak",
    name: "Peak Element",
    intuition: "Follow the uphill slope; a peak must exist in that direction.",
    when: "Unsorted data with a local-max requirement, or mountain arrays.",
    recognize: ['"peak", "mountain", "bitonic"', "Neighbours are distinct"],
    template: `while (low < high) {
    int mid = low + (high - low) / 2;
    if (a[mid] < a[mid + 1]) low = mid + 1;
    else high = mid;
}`,
    mistakes: [
      "Reading a[mid + 1] when mid could be n − 1",
      "Believing binary search needs sorted data",
    ],
    practice: ["find-peak-element", "peak-index-mountain", "find-in-mountain-array"],
  },
  {
    id: "matrix",
    name: "Binary Search on 2D Arrays",
    intuition: "Flatten a fully sorted matrix, or binary search on values and count per row.",
    when: "Matrices with sorted rows/columns.",
    recognize: ['"sorted matrix"', '"kth smallest in matrix"', '"median of matrix"'],
    template: `int v = matrix[mid / cols][mid % cols];   // flattened index`,
    mistakes: ["Flattening when rows overlap", "Mixing up rows and cols"],
    practice: [
      "search-2d-matrix",
      "row-with-max-ones",
      "kth-smallest-sorted-matrix",
      "median-row-sorted-matrix",
    ],
  },
  {
    id: "infinite",
    name: "Binary Search on Infinite Arrays",
    intuition: "Double high until it passes the target, then binary search the window.",
    when: "Unknown length, streams, or unbounded answers.",
    recognize: ['"unknown size", "infinite"', "Only a get(i) API"],
    template: `long long low = 0, high = 1;
while (get(high) < target) { low = high + 1; high *= 2; }
// classic binary search on [low, high]`,
    mistakes: ["int overflow while doubling", "Resetting low to 0"],
    practice: ["infinite-sorted-array", "first-one-binary-array", "guess-number"],
  },
  {
    id: "floating",
    name: "Binary Search on Floating Point Values",
    intuition: "Search reals by halving a fixed number of times or until the window is tiny.",
    when: "Real-valued answers: roots, distances, rates.",
    recognize: ['"within 10⁻⁶"', "Square/nth roots"],
    template: `double low = 0, high = HI;
for (int it = 0; it < 100; it++) {
    double mid = (low + high) / 2;
    if (feasible(mid)) high = mid; else low = mid;
}
return high;`,
    mistakes: ["Looping on low ≤ high with doubles", "Using mid ± 1 with reals"],
    practice: ["square-root", "nth-root", "gas-station-distance"],
  },
  {
    id: "partition",
    name: "Partition-Based Binary Search",
    intuition:
      "Binary search where to cut arrays so the left part has the right size and all left ≤ all right.",
    when: "Median or kth element across two sorted arrays.",
    recognize: ["Two sorted arrays", '"median" / "kth" without merging'],
    template: `int c1 = mid, c2 = half - c1;
if (l1 <= r2 && l2 <= r1) /* valid */;
else if (l1 > r2) high = c1 - 1;
else low = c1 + 1;`,
    mistakes: ["Searching the larger array", "Forgetting ±∞ at the borders"],
    practice: ["median-two-sorted-arrays", "kth-element-two-sorted", "single-element-sorted-array"],
  },
  {
    id: "nearly",
    name: "Search in Nearly Sorted Arrays",
    intuition: "If elements are at most one spot off, check mid − 1, mid, mid + 1, then skip two.",
    when: "Almost-sorted data or locally disturbed order.",
    recognize: ['"each element may be swapped with a neighbour"', '"nearly sorted"'],
    template: `if (a[mid] == t) return mid;
if (mid > low && a[mid-1] == t) return mid - 1;
if (mid < high && a[mid+1] == t) return mid + 1;
if (a[mid] < t) low = mid + 2; else high = mid - 2;`,
    mistakes: ["Missing bounds checks on mid ± 1", "Skipping only one"],
    practice: [
      "nearly-sorted-search",
      "search-rotated-sorted-array",
      "search-rotated-sorted-array-ii",
    ],
  },
  {
    id: "monotonic",
    name: "Binary Search with Monotonic Functions",
    intuition: "Any function that only goes up (or only down) can be searched like a sorted array.",
    when: "You can compute f(x) and it never decreases as x grows.",
    recognize: ['Counting functions ("how many ≤ x")', "Time/speed/capacity trade-offs"],
    template: ANSWER_MIN,
    mistakes: ["Not proving monotonicity", "Wrong direction of the inequality"],
    practice: [
      "smallest-divisor-threshold",
      "minimum-days-bouquets",
      "kth-smallest-multiplication-table",
      "smallest-distance-pair",
      "max-running-time-computers",
    ],
  },
];

export const patternName = (id: PatternId) => PATTERNS.find((p) => p.id === id)?.name ?? id;

export const POINTER_WHYS: { q: string; a: string }[] = [
  {
    q: "Why low = mid + 1?",
    a: "We just checked mid and know it's not the answer (and everything left of it is too small). Excluding mid guarantees the window shrinks every step.",
  },
  {
    q: "Why high = mid − 1?",
    a: "Same logic on the other side: mid is too big or already saved in ans, so it leaves the window.",
  },
  {
    q: "Why mid = low + (high − low) / 2?",
    a: "(low + high) can exceed the int limit when both are near 2³¹. high − low never overflows, and the result is the same.",
  },
  {
    q: "When do we use while (low <= high)?",
    a: "When every candidate is tested at mid and removed with mid ± 1. The loop ends when the window [low, high] is empty.",
  },
  {
    q: "When do we use while (low < high)?",
    a: "When mid can still be the answer, so we write high = mid. We stop when one candidate remains (low == high) — using ≤ here would loop forever.",
  },
  {
    q: "Why do off-by-one errors happen?",
    a: "Mixing the two styles: high = mid with low ≤ high (infinite loop), or high = mid − 1 when mid could be the answer (lost answer). Pick one invariant and stick to it.",
  },
];
