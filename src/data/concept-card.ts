// The hackathon Concept Card — the tutor's only source of truth.
export const CARD = {
  objective:
    "Explain how Binary Search works on a sorted array, trace the changes to its search boundaries, and identify the position of a target element.",
  array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
  target: 31,
  notes: `Binary Search finds an element in a sorted collection by repeatedly dividing the search range into two halves.
1. Initialise low to the first index and high to the last index.
2. mid = floor((low + high) / 2).
3. If array[mid] equals the target, it is found. If array[mid] is smaller, search the right half: low = mid + 1. If greater, search the left half: high = mid - 1.
4. Repeat while low <= high.
5. If low > high, the target is not present.
Input must be sorted ascending; indexing starts at 0; each iteration eliminates about half the range; time O(log n); iterative auxiliary space O(1); elements are distinct.`,
  task: "Explain how Binary Search locates the target. Include: 1) initial low and high, 2) the mid index and array element in every iteration, 3) how low or high changes after each comparison, 4) the final index, 5) the number of middle elements inspected.",
  reference: [
    { it: 1, low: 0, high: 8, mid: 4, value: 23, decision: "31 is greater. Set low = 5" },
    { it: 2, low: 5, high: 8, mid: 6, value: 38, decision: "31 is smaller. Set high = 5" },
    { it: 3, low: 5, high: 5, mid: 5, value: 31, decision: "Target found" },
  ],
  correctness:
    "Correct when it gives the mid sequence 4, 6, 5, the correct low/high updates, the final index 5, and 3 middle elements inspected. Equivalent explanations or tables are accepted.",
  hint1Guide:
    "Guide the learner to calculate the first middle index and compare its value with the target.",
  hint2Guide:
    "Help the learner narrow the remaining search range based on the first comparison, without directly revealing the final answer.",
  extension:
    "Trace a search where the target is absent, e.g. target 6 in [1, 4, 7, 10, 13], and explain why it stops when low > high.",
  codeTests: [
    { arr: [3, 8, 12, 17, 23, 31, 38, 42, 56], target: 31, expected: 5 },
    { arr: [2, 5, 9, 14, 18, 21, 27], target: 2, expected: 0 },
    { arr: [2, 5, 9, 14, 18, 21, 27], target: 27, expected: 6 },
    { arr: [1, 4, 7, 10, 13], target: 6, expected: -1 },
    { arr: [], target: 9, expected: -1 },
    { arr: [8], target: 8, expected: 0 },
  ],
} as const;

export const REFERENCE_TEXT = `| Iteration | Low | High | Mid | Array[Mid] | Decision |
|---|---|---|---|---|---|
${CARD.reference.map((r) => `| ${r.it} | ${r.low} | ${r.high} | ${r.mid} | ${r.value} | ${r.decision} |`).join("\n")}

**Found at index 5**, after inspecting **3 middle elements**.`;
