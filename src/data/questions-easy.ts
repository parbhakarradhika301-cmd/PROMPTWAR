import type { Question } from "./types";

const linear = (
  what: string,
): {
  name: string;
  intuition: string;
  steps: string[];
  time: string;
  space: string;
  verdict: string;
} => ({
  name: "Brute force: linear scan",
  intuition: `Walk through the array from left to right and ${what}.`,
  steps: [
    "Start at index 0.",
    "Check each element in order.",
    "Stop as soon as the condition is met (or reach the end).",
  ],
  time: "O(n)",
  space: "O(1)",
  verdict:
    "Correct and simple, but it ignores that the array is sorted. For n = 10⁶ it may do a million checks.",
});

export const EASY: Question[] = [
  {
    slug: "binary-search",
    title: "Binary Search",
    difficulty: "Easy",
    pattern: "classic",
    source: "LeetCode 704",
    statement:
      "Given a sorted (ascending) array of distinct integers nums and an integer target, return the index of target if it exists, otherwise return -1. You must write an O(log n) algorithm.",
    constraints: [
      "1 ≤ nums.length ≤ 10⁴",
      "-10⁴ < nums[i], target < 10⁴",
      "All values are distinct",
      "nums is sorted ascending",
    ],
    examples: [
      { input: "nums = [-1,0,3,5,9,12], target = 9", output: "4", explain: "9 sits at index 4." },
      { input: "nums = [-1,0,3,5,9,12], target = 2", output: "-1" },
    ],
    understand: {
      given: "A sorted list of numbers and one number to look for.",
      find: "Where that number is.",
      output: "Its index, or -1 if it isn't there.",
      why: "Because the list is sorted, one comparison with the middle tells us which half can't contain the target — so we can throw that half away.",
      analogy:
        "Finding a word in a dictionary: open in the middle, see if your word comes before or after, and ignore the other half.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: true,
      boundary: false,
      onAnswer: false,
      why: "Sorted array + looking for an exact element = the classic template.",
    },
    think: [
      {
        q: "You check nums[mid] and it is smaller than target. Which part of the array can you safely ignore?",
        o: [
          [
            "Everything from low to mid",
            "Right. Since the array is sorted, everything at or before mid is ≤ nums[mid] < target.",
          ],
          [
            "Everything from mid to high",
            "That's where the target could be: values there are bigger than nums[mid].",
          ],
          [
            "Nothing — we must check both sides",
            "Sorting guarantees order, so one side is always impossible.",
          ],
        ],
        a: 0,
        c: "If the middle value is too small, are the values to its left bigger or smaller?",
      },
      {
        q: "When should the loop stop if the target is not present?",
        o: [
          [
            "When low > high",
            "Yes. The search space [low, high] is empty, so there's nothing left to check.",
          ],
          ["When low == high", "At low == high one element still remains and must be checked."],
          [
            "After n/2 iterations",
            "Binary search runs about log₂(n) iterations, and we stop by the pointers, not a count.",
          ],
        ],
        a: 0,
      },
    ],
    hints: [
      "Compare target with the middle element. One comparison tells you which half is useless.",
      "Keep low and high as the boundaries of the part still possible. If nums[mid] < target set low = mid + 1, if bigger set high = mid − 1, and loop while low ≤ high.",
    ],
    approaches: [
      linear("return the index when you see target"),
      {
        name: "Optimal: binary search",
        intuition: "Each comparison with the middle eliminates half the remaining elements.",
        steps: [
          "low = 0, high = n − 1.",
          "While low ≤ high: mid = low + (high − low) / 2.",
          "If nums[mid] == target return mid.",
          "If nums[mid] < target, low = mid + 1; else high = mid − 1.",
          "Return −1 when the loop ends.",
        ],
        time: "O(log n)",
        space: "O(1)",
        verdict: "For n = 10⁴ this needs at most 14 comparisons instead of 10,000.",
      },
    ],
    loop: "<=",
    cpp: `int search(vector<int>& nums, int target) {
    int low = 0, high = nums.size() - 1;      // search space is [low, high]
    while (low <= high) {                      // non-empty while low <= high
        int mid = low + (high - low) / 2;      // avoids overflow of (low + high)
        if (nums[mid] == target) return mid;   // found it
        if (nums[mid] < target) low = mid + 1; // target is strictly right of mid
        else high = mid - 1;                   // target is strictly left of mid
    }
    return -1;                                 // search space became empty
}`,
    py: `def search(nums, target):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = low + (high - low) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
    complexity:
      "Each iteration halves the search space: n → n/2 → n/4 … → 1. That takes about log₂(n) steps, so time is O(log n). We only store three integers, so space is O(1).",
    edge: [
      "Single element array",
      "Target smaller than all elements → high becomes −1",
      "Target larger than all → low becomes n",
      "Negative values work unchanged",
    ],
    assess: [
      {
        q: "For nums = [2,4,6,8,10] and target = 8, what is the first mid and the next value of low?",
        o: [
          ["mid = 2, low = 3", "Correct: mid = 0 + (4−0)/2 = 2, nums[2] = 6 < 8, so low = 3."],
          [
            "mid = 2, low = 2",
            "Setting low = mid keeps 6 in the space even though we know it's too small.",
          ],
          ["mid = 3, low = 4", "mid uses integer division: (0 + 4)/2 = 2."],
        ],
        a: 0,
      },
      {
        q: "Why do we write high = mid − 1 rather than high = mid in this template?",
        o: [
          [
            "nums[mid] was already checked and isn't the target",
            "Exactly. Keeping it would waste work and, with low ≤ high, can loop forever.",
          ],
          ["To make the loop run faster by one step", "Speed isn't the reason; correctness is."],
          [
            "Because mid might be out of bounds",
            "mid is always in [low, high], so it is in bounds.",
          ],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "classic",
      arr: [-1, 0, 3, 5, 9, 12],
      target: 9,
      caption: "Search for 9",
    },
  },
  {
    slug: "search-insert-position",
    title: "Search Insert Position",
    difficulty: "Easy",
    pattern: "bounds",
    source: "LeetCode 35",
    statement:
      "Given a sorted array of distinct integers and a target, return the index if the target is found. If not, return the index where it would be inserted to keep the array sorted.",
    constraints: ["1 ≤ nums.length ≤ 10⁴", "-10⁴ ≤ nums[i], target ≤ 10⁴", "Distinct, ascending"],
    examples: [
      { input: "nums = [1,3,5,6], target = 5", output: "2" },
      { input: "nums = [1,3,5,6], target = 2", output: "1" },
      { input: "nums = [1,3,5,6], target = 7", output: "4" },
    ],
    understand: {
      given: "A sorted list and a number.",
      find: "The first position whose value is ≥ target.",
      output: "That index — which may be n if target is bigger than everything.",
      why: '"value ≥ target" is false, false, …, true, true. Finding where false turns into true is a binary search.',
      analogy:
        "Sliding a new book onto a shelf sorted by height: find the first book that is at least as tall.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "We want the FIRST index where nums[i] ≥ target — that's lower bound.",
    },
    think: [
      {
        q: "If target is not in the array, what does the insert position equal?",
        o: [
          [
            "The index of the first element greater than target",
            "Right — that element would shift right to make room.",
          ],
          [
            "The index of the last element smaller than target",
            "Inserting there would put target before a smaller number.",
          ],
          ["Always n", "Only when target is larger than every element."],
        ],
        a: 0,
      },
      {
        q: "When nums[mid] ≥ target, what should you do?",
        o: [
          [
            "Record mid as a possible answer and search left (high = mid − 1)",
            "Yes. mid works, but an earlier index might work too.",
          ],
          [
            "Return mid immediately",
            "An earlier index might also be ≥ target only if equal… with distinct values a match is fine, but for a non-match we still need the first one.",
          ],
          [
            "Search right (low = mid + 1)",
            "Everything right of mid is also ≥ target, so the first one can't be there.",
          ],
        ],
        a: 0,
      },
    ],
    hints: [
      "Think of the condition nums[i] ≥ target. Along the array it goes false…false, true…true.",
      "Keep ans = n. When nums[mid] ≥ target, set ans = mid and high = mid − 1; otherwise low = mid + 1.",
    ],
    approaches: [
      linear("return the first index whose value is ≥ target (or n)"),
      {
        name: "Optimal: lower bound",
        intuition: "Binary search for the boundary where nums[i] ≥ target first becomes true.",
        steps: [
          "ans = n, low = 0, high = n − 1.",
          "mid; if nums[mid] ≥ target: ans = mid, high = mid − 1.",
          "Else low = mid + 1.",
          "Return ans.",
        ],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Handles found and not-found with the same code.",
      },
    ],
    loop: "<=",
    cpp: `int searchInsert(vector<int>& nums, int target) {
    int low = 0, high = nums.size() - 1;
    int ans = nums.size();                 // default: insert at the end
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] >= target) {         // mid is a valid position
            ans = mid;                     // remember it
            high = mid - 1;                // look for an earlier one
        } else {
            low = mid + 1;                 // mid is too small
        }
    }
    return ans;
}`,
    py: `def search_insert(nums, target):
    low, high, ans = 0, len(nums) - 1, len(nums)
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] >= target:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans`,
    complexity: "O(log n) time, O(1) space. The linear scan is O(n).",
    edge: [
      "Target smaller than all → 0",
      "Target larger than all → n",
      "Target equal to an element → its index",
    ],
    assess: [
      {
        q: "nums = [1,3,5,6], target = 4. What is returned?",
        o: [
          ["2", "Correct: 5 at index 2 is the first value ≥ 4."],
          ["1", "Index 1 holds 3, which is smaller than 4."],
          ["-1", "Insert position always exists."],
        ],
        a: 0,
      },
      {
        q: "Why is ans initialised to n?",
        o: [
          [
            "If no element is ≥ target, the target goes after the last element",
            "Yes, the loop never updates ans in that case.",
          ],
          [
            "To avoid an out-of-bounds error inside the loop",
            "ans isn't used to index inside the loop.",
          ],
          ["It's arbitrary", "Any other default would give a wrong answer for large targets."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "lower",
      arr: [1, 3, 5, 6],
      target: 2,
      caption: "Insert position of 2",
    },
  },
  {
    slug: "floor-in-sorted-array",
    title: "Floor in a Sorted Array",
    difficulty: "Easy",
    pattern: "bounds",
    source: "GeeksforGeeks",
    statement:
      "Given a sorted array arr and a value x, find the index of the floor of x: the largest element ≤ x. Return -1 if no such element exists.",
    constraints: [
      "1 ≤ n ≤ 10⁶",
      "1 ≤ arr[i], x ≤ 10⁹",
      "arr is sorted ascending (may contain duplicates)",
    ],
    examples: [
      {
        input: "arr = [1,2,8,10,11,12,19], x = 5",
        output: "1",
        explain: "2 is the largest value ≤ 5.",
      },
      { input: "arr = [1,2,8], x = 0", output: "-1" },
    ],
    understand: {
      given: "A sorted list and x.",
      find: "The biggest value that does not exceed x.",
      output: "Its index, or −1.",
      why: '"arr[i] ≤ x" is true, true, …, false, false. We want the LAST true.',
      analogy: "The highest price tag you can afford with x rupees.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "Last index where arr[i] ≤ x — a last-true boundary.",
    },
    think: [
      {
        q: "arr[mid] ≤ x. Which direction should you search next?",
        o: [
          [
            "Right, because a larger valid value might exist",
            "Correct: save mid and set low = mid + 1.",
          ],
          ["Left", "Everything left is smaller, so it can't beat arr[mid]."],
          ["Stop, mid is the answer", "Only if nothing to the right is also ≤ x."],
        ],
        a: 0,
      },
    ],
    hints: [
      "The floor is the last element that is ≤ x.",
      "When arr[mid] ≤ x: ans = mid, low = mid + 1. Otherwise high = mid − 1.",
    ],
    approaches: [
      linear("track the last index whose value is ≤ x"),
      {
        name: "Optimal: last-true binary search",
        intuition: "Find the boundary where arr[i] ≤ x stops being true.",
        steps: [
          "ans = −1.",
          "If arr[mid] ≤ x: ans = mid, low = mid + 1.",
          "Else high = mid − 1.",
          "Return ans.",
        ],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Logarithmic, and duplicates are handled naturally.",
      },
    ],
    loop: "<=",
    cpp: `int findFloor(vector<long long>& arr, long long x) {
    int low = 0, high = arr.size() - 1, ans = -1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] <= x) {   // valid floor candidate
            ans = mid;
            low = mid + 1;     // try to find a bigger one
        } else {
            high = mid - 1;    // too big
        }
    }
    return ans;
}`,
    py: `def find_floor(arr, x):
    low, high, ans = 0, len(arr) - 1, -1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] <= x:
            ans, low = mid, mid + 1
        else:
            high = mid - 1
    return ans`,
    complexity: "O(log n) time, O(1) space.",
    edge: [
      "x smaller than arr[0] → −1",
      "x larger than all → n − 1",
      "Duplicates of x → index of the last copy",
    ],
    assess: [
      {
        q: "arr = [1,2,8,10,10,12], x = 10. The floor index is…",
        o: [
          ["4", "Right — last index with value ≤ 10."],
          ["3", "Index 4 also holds 10 and is later."],
          ["5", "12 > 10."],
        ],
        a: 0,
      },
      {
        q: "How is floor related to upper bound?",
        o: [
          [
            "floor index = upperBound(x) − 1",
            "Yes: upper bound is the first element > x, so the one before is the last ≤ x.",
          ],
          ["floor = lowerBound(x)", "Lower bound is the first ≥ x — that is the ceil."],
          ["They are unrelated", "They describe the same boundary from two sides."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "floor",
      arr: [1, 2, 8, 10, 11, 12, 19],
      target: 5,
      caption: "Floor of 5",
    },
  },
  {
    slug: "ceil-in-sorted-array",
    title: "Ceil in a Sorted Array",
    difficulty: "Easy",
    pattern: "bounds",
    source: "GeeksforGeeks",
    statement:
      "Given a sorted array and x, find the index of the ceil of x: the smallest element ≥ x. Return -1 if none exists.",
    constraints: ["1 ≤ n ≤ 10⁵", "Sorted ascending, duplicates allowed"],
    examples: [
      {
        input: "arr = [1,2,8,10,11,12,19], x = 5",
        output: "2",
        explain: "8 is the smallest value ≥ 5.",
      },
      { input: "arr = [1,2,8], x = 20", output: "-1" },
    ],
    understand: {
      given: "A sorted list and x.",
      find: "The smallest value that is at least x.",
      output: "Its index, or −1.",
      why: '"arr[i] ≥ x" is false…false, true…true. We need the first true.',
      analogy: "The first bus that leaves at or after your arrival time.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "First index where arr[i] ≥ x: lower bound.",
    },
    think: [
      {
        q: "Ceil of x is the same as which standard operation?",
        o: [
          ["Lower bound of x", "Yes — the first element ≥ x."],
          [
            "Upper bound of x",
            "Upper bound is the first element > x; it skips elements equal to x.",
          ],
          ["Floor of x plus one", "Only true when x is not present."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Use the first-true idea with condition arr[mid] ≥ x.",
      "Default ans = −1 (not n): if no element is ≥ x, there is no ceil.",
    ],
    approaches: [
      linear("return the first value ≥ x"),
      {
        name: "Optimal: lower bound",
        intuition: "First index where arr[i] ≥ x.",
        steps: ["ans = −1.", "arr[mid] ≥ x → ans = mid, high = mid − 1.", "Else low = mid + 1."],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Same template as search insert, different default.",
      },
    ],
    loop: "<=",
    cpp: `int findCeil(vector<int>& arr, int x) {
    int low = 0, high = arr.size() - 1, ans = -1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] >= x) { ans = mid; high = mid - 1; } // candidate, look left
        else low = mid + 1;                                // too small
    }
    return ans;
}`,
    py: `def find_ceil(arr, x):
    low, high, ans = 0, len(arr) - 1, -1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] >= x:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans`,
    complexity: "O(log n) time, O(1) space.",
    edge: ["x larger than all → −1", "x ≤ arr[0] → 0", "Duplicates → the first copy"],
    assess: [
      {
        q: "arr = [2,4,4,4,9], x = 4. Ceil index?",
        o: [
          ["1", "Correct: first value ≥ 4."],
          ["3", "That's the last 4; ceil wants the first."],
          ["4", "9 is bigger than an earlier valid 4."],
        ],
        a: 0,
      },
      {
        q: "What's the only difference from Search Insert Position?",
        o: [
          ["The default answer when nothing qualifies (−1 vs n)", "Right; the loop is identical."],
          ["The comparison operator", "Both use ≥."],
          ["The loop condition", "Both use low ≤ high."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "lower",
      arr: [1, 2, 8, 10, 11, 12, 19],
      target: 5,
      caption: "Ceil of 5",
    },
  },
  {
    slug: "lower-bound",
    title: "Lower Bound",
    difficulty: "Easy",
    pattern: "bounds",
    source: "Classic (C++ std::lower_bound)",
    statement:
      "Given a sorted array and x, return the smallest index i such that arr[i] ≥ x. If no such index exists, return n.",
    constraints: ["1 ≤ n ≤ 10⁵", "Sorted ascending, duplicates allowed"],
    examples: [
      { input: "arr = [1,2,2,3], x = 2", output: "1" },
      { input: "arr = [3,5,8,15,19], x = 9", output: "3" },
    ],
    understand: {
      given: "A sorted list and x.",
      find: "The first spot where values reach x.",
      output: "That index, or n.",
      why: "The condition arr[i] ≥ x flips from false to true exactly once.",
      analogy:
        "Lining up by height: where would you stand so everyone behind you is at least your height?",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "Boundary search — the foundation for ceil, insert position, first occurrence and counting.",
    },
    think: [
      {
        q: "With duplicates arr = [1,2,2,2,3], x = 2, which index is the lower bound?",
        o: [
          ["1", "Yes, the first position with value ≥ 2."],
          ["2", "Index 1 also holds 2 and is earlier."],
          ["3", "That's the last 2."],
        ],
        a: 0,
      },
      {
        q: "Why can't we return as soon as arr[mid] == x?",
        o: [
          [
            "There may be another copy of x further left",
            "Exactly — lower bound needs the first one.",
          ],
          ["Because mid could be out of range", "mid is always in range."],
          ["We can, it's always correct", "Not with duplicates."],
        ],
        a: 0,
      },
    ],
    hints: [
      'Don\'t stop on equality: equality still means "look left".',
      "if arr[mid] ≥ x: ans = mid, high = mid − 1; else low = mid + 1. Start with ans = n.",
    ],
    approaches: [
      linear("return the first index with arr[i] ≥ x"),
      {
        name: "Optimal: boundary binary search",
        intuition: "Narrow down to the exact flip point.",
        steps: ["ans = n.", "arr[mid] ≥ x → ans = mid, go left.", "Else go right."],
        time: "O(log n)",
        space: "O(1)",
        verdict: "This is what std::lower_bound does.",
      },
    ],
    loop: "<=",
    cpp: `int lowerBound(vector<int>& arr, int x) {
    int low = 0, high = arr.size() - 1, ans = arr.size();
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] >= x) { ans = mid; high = mid - 1; } // could be the first, keep looking left
        else low = mid + 1;
    }
    return ans; // equivalent: lower_bound(arr.begin(), arr.end(), x) - arr.begin()
}`,
    py: `def lower_bound(arr, x):
    low, high, ans = 0, len(arr) - 1, len(arr)
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] >= x:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans  # same as bisect.bisect_left(arr, x)`,
    complexity: "O(log n) time, O(1) space.",
    edge: ["x > all → n", "x ≤ all → 0", "All elements equal x → 0"],
    assess: [
      {
        q: "arr = [3,5,8,15,19], x = 20. Lower bound?",
        o: [
          ["5", "Correct, n = 5 since no element is ≥ 20."],
          ["4", "19 < 20."],
          ["-1", "Lower bound returns n, not −1."],
        ],
        a: 0,
      },
      {
        q: "Which Python function matches lower bound?",
        o: [
          ["bisect.bisect_left", "Yes."],
          ["bisect.bisect_right", "That's upper bound."],
          ["list.index", "That's a linear scan and raises if missing."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "lower",
      arr: [1, 2, 2, 2, 3, 7, 9],
      target: 2,
      caption: "Lower bound of 2",
    },
  },
  {
    slug: "upper-bound",
    title: "Upper Bound",
    difficulty: "Easy",
    pattern: "bounds",
    source: "Classic (C++ std::upper_bound)",
    statement:
      "Given a sorted array and x, return the smallest index i such that arr[i] > x. If none, return n.",
    constraints: ["1 ≤ n ≤ 10⁵", "Sorted ascending, duplicates allowed"],
    examples: [
      { input: "arr = [2,3,6,7,8,8,11,11,11,12], x = 6", output: "3" },
      { input: "arr = [1,2,2,3], x = 2", output: "3" },
    ],
    understand: {
      given: "A sorted list and x.",
      find: "The first value strictly bigger than x.",
      output: "Its index, or n.",
      why: "arr[i] > x flips from false to true once.",
      analogy: "The first person in a sorted queue who is strictly older than you.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "Same boundary template as lower bound with > instead of ≥.",
    },
    think: [
      {
        q: "arr = [1,2,2,3], x = 2. Upper bound − lower bound equals…",
        o: [
          ["The count of 2s", "Yes: 3 − 1 = 2 copies."],
          ["The index of the last 2", "That's upper bound − 1."],
          ["Always 1", "Only if x appears exactly once."],
        ],
        a: 0,
      },
    ],
    hints: ["Change one character from lower bound.", "Condition becomes arr[mid] > x."],
    approaches: [
      linear("return the first index with arr[i] > x"),
      {
        name: "Optimal",
        intuition: "First-true search on arr[i] > x.",
        steps: ["ans = n.", "arr[mid] > x → ans = mid, high = mid − 1.", "Else low = mid + 1."],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Pairs with lower bound to answer range questions.",
      },
    ],
    loop: "<=",
    cpp: `int upperBound(vector<int>& arr, int x) {
    int low = 0, high = arr.size() - 1, ans = arr.size();
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] > x) { ans = mid; high = mid - 1; } // strictly greater: candidate
        else low = mid + 1;                               // equal or smaller: go right
    }
    return ans;
}`,
    py: `def upper_bound(arr, x):
    low, high, ans = 0, len(arr) - 1, len(arr)
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] > x:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans  # same as bisect.bisect_right(arr, x)`,
    complexity: "O(log n) time, O(1) space.",
    edge: ["x ≥ last element → n", "x < first → 0"],
    assess: [
      {
        q: "When arr[mid] == x in upper bound, you…",
        o: [
          ["Move right (low = mid + 1)", "Correct: equal is not > x."],
          ["Move left", "That would return the position of x itself."],
          ["Return mid", "We need the first strictly bigger value."],
        ],
        a: 0,
      },
      {
        q: "arr = [5,5,5], x = 5. Upper bound?",
        o: [
          ["3", "Right, nothing is > 5, so n."],
          ["0", "That's the lower bound."],
          ["2", "That's the last 5."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "upper",
      arr: [2, 3, 6, 7, 8, 8, 11, 11, 11, 12],
      target: 6,
      caption: "Upper bound of 6",
    },
  },
  {
    slug: "first-occurrence",
    title: "First Occurrence of an Element",
    difficulty: "Easy",
    pattern: "occurrence",
    source: "Classic",
    statement:
      "Given a sorted array with possible duplicates and x, return the index of the first occurrence of x, or -1 if x is absent.",
    constraints: ["1 ≤ n ≤ 10⁵", "Sorted ascending"],
    examples: [
      { input: "arr = [1,3,5,5,5,5,67,123], x = 5", output: "2" },
      { input: "arr = [1,3,6], x = 5", output: "-1" },
    ],
    understand: {
      given: "Sorted list with repeats, and x.",
      find: "The leftmost copy of x.",
      output: "Its index or −1.",
      why: "A match at mid is good but maybe not the first — we keep searching left.",
      analogy: "Finding the first page where a chapter starts.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: true,
      boundary: true,
      onAnswer: false,
      why: "Exact element AND first position: classic search with a left bias.",
    },
    think: [
      {
        q: "arr[mid] == x. What next?",
        o: [
          ["Save mid, then high = mid − 1", "Yes, keep looking for an earlier copy."],
          ["Return mid", "There may be copies on the left."],
          ["low = mid + 1", "That searches for the last copy."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Matching is not enough — you need the FIRST match.",
      "On match: ans = mid, high = mid − 1. Otherwise the usual left/right move.",
    ],
    approaches: [
      linear("return the first index equal to x"),
      {
        name: "Optimal: biased binary search",
        intuition: "Keep a candidate and push left on every match.",
        steps: [
          "ans = −1.",
          "== x: ans = mid, high = mid − 1.",
          "< x: low = mid + 1; > x: high = mid − 1.",
        ],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Even an array of all x's is handled in log time.",
      },
    ],
    loop: "<=",
    cpp: `int firstOccurrence(vector<int>& arr, int x) {
    int low = 0, high = arr.size() - 1, ans = -1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == x) { ans = mid; high = mid - 1; } // found one; search left for earlier
        else if (arr[mid] < x) low = mid + 1;
        else high = mid - 1;
    }
    return ans;
}`,
    py: `def first_occurrence(arr, x):
    low, high, ans = 0, len(arr) - 1, -1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == x:
            ans, high = mid, mid - 1
        elif arr[mid] < x:
            low = mid + 1
        else:
            high = mid - 1
    return ans`,
    complexity:
      'O(log n) time, O(1) space. A naive "find any match then walk left" can degrade to O(n) on [5,5,5,…].',
    edge: ["All elements equal x → 0", "x absent → −1", "x at index 0"],
    assess: [
      {
        q: 'Why is "find any match, then walk left" not O(log n)?',
        o: [
          ["Walking left can visit O(n) copies", "Correct, e.g. a million 5s."],
          ["It is O(log n)", "Not in the worst case."],
          ["It returns the wrong answer", "It's correct, just slow."],
        ],
        a: 0,
      },
      {
        q: "arr = [2,2,2], x = 2. Iteration 1: mid = 1, match. New high?",
        o: [
          ["0", "Right, high = mid − 1 = 0."],
          ["1", "We exclude mid since it's saved in ans."],
          ["2", "high only moves left here."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "first",
      arr: [1, 3, 5, 5, 5, 5, 67, 123],
      target: 5,
      caption: "First 5",
    },
  },
  {
    slug: "last-occurrence",
    title: "Last Occurrence of an Element",
    difficulty: "Easy",
    pattern: "occurrence",
    source: "Classic",
    statement:
      "Given a sorted array with possible duplicates and x, return the index of the last occurrence of x, or -1.",
    constraints: ["1 ≤ n ≤ 10⁵", "Sorted ascending"],
    examples: [{ input: "arr = [1,3,5,5,5,5,67,123], x = 5", output: "5" }],
    understand: {
      given: "Sorted list with repeats, and x.",
      find: "The rightmost copy of x.",
      output: "Its index or −1.",
      why: "Same as first occurrence but we push right on a match.",
      analogy: "The last page of a chapter.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: true,
      boundary: true,
      onAnswer: false,
      why: "Exact element with a right bias.",
    },
    think: [
      {
        q: "On a match you should…",
        o: [
          ["Save mid, low = mid + 1", "Yes."],
          ["Save mid, high = mid − 1", "That finds the first copy."],
          ["Return mid", "Later copies may exist."],
        ],
        a: 0,
      },
    ],
    hints: ["Mirror the first-occurrence logic.", "On match: ans = mid, low = mid + 1."],
    approaches: [
      linear("track the last index equal to x"),
      {
        name: "Optimal",
        intuition: "Right-biased binary search.",
        steps: ["ans = −1.", "== x: ans = mid, low = mid + 1.", "Else move normally."],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Logarithmic regardless of duplicates.",
      },
    ],
    loop: "<=",
    cpp: `int lastOccurrence(vector<int>& arr, int x) {
    int low = 0, high = arr.size() - 1, ans = -1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == x) { ans = mid; low = mid + 1; } // found one; search right for later
        else if (arr[mid] < x) low = mid + 1;
        else high = mid - 1;
    }
    return ans;
}`,
    py: `def last_occurrence(arr, x):
    low, high, ans = 0, len(arr) - 1, -1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == x:
            ans, low = mid, mid + 1
        elif arr[mid] < x:
            low = mid + 1
        else:
            high = mid - 1
    return ans`,
    complexity: "O(log n) time, O(1) space.",
    edge: ["x at the last index", "x absent", "Single element"],
    assess: [
      {
        q: "Last occurrence of x equals…",
        o: [
          ["upperBound(x) − 1, if arr[that] == x", "Correct."],
          ["lowerBound(x)", "That's the first occurrence."],
          ["upperBound(x)", "That's one past the last copy."],
        ],
        a: 0,
      },
      {
        q: "arr = [1,5,5], x = 5: answer?",
        o: [
          ["2", "Yes."],
          ["1", "That's the first copy."],
          ["3", "Out of range."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "last",
      arr: [1, 3, 5, 5, 5, 5, 67, 123],
      target: 5,
      caption: "Last 5",
    },
  },
  {
    slug: "count-occurrences",
    title: "Count Occurrences in a Sorted Array",
    difficulty: "Easy",
    pattern: "occurrence",
    source: "GeeksforGeeks",
    statement: "Given a sorted array and x, return how many times x occurs.",
    constraints: ["1 ≤ n ≤ 10⁵", "Sorted ascending"],
    examples: [
      { input: "arr = [1,1,2,2,2,2,3], x = 2", output: "4" },
      { input: "arr = [1,1,2,2,2,2,3], x = 4", output: "0" },
    ],
    understand: {
      given: "Sorted list and x.",
      find: "How many copies of x.",
      output: "A count (0 if absent).",
      why: "All copies of x sit in one contiguous block; we only need its two ends.",
      analogy: "Counting pages in a chapter: last page − first page + 1.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: true,
      boundary: true,
      onAnswer: false,
      why: "Two boundary searches: first and last occurrence.",
    },
    think: [
      {
        q: "If first = 2 and last = 5, the count is…",
        o: [
          ["4", "5 − 2 + 1 = 4."],
          ["3", "Forgot the +1 — both ends are included."],
          ["5", "That's last, not a count."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Copies of x are contiguous.",
      "count = last − first + 1 (or upperBound − lowerBound). Return 0 if first == −1.",
    ],
    approaches: [
      linear("count elements equal to x"),
      {
        name: "Optimal: two binary searches",
        intuition: "Find both ends of the block.",
        steps: [
          "first = firstOccurrence(x).",
          "If −1 return 0.",
          "last = lastOccurrence(x).",
          "Return last − first + 1.",
        ],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Two log-time searches instead of a full scan.",
      },
    ],
    loop: "<=",
    cpp: `int countOcc(vector<int>& arr, int x) {
    // lower_bound: first >= x ; upper_bound: first > x
    auto lo = lower_bound(arr.begin(), arr.end(), x);
    auto hi = upper_bound(arr.begin(), arr.end(), x);
    return hi - lo;            // size of the block of x (0 if absent)
}`,
    py: `from bisect import bisect_left, bisect_right

def count_occ(arr, x):
    return bisect_right(arr, x) - bisect_left(arr, x)`,
    complexity: "Two O(log n) searches → O(log n). Space O(1).",
    edge: ["x absent → 0", "Entire array is x → n"],
    assess: [
      {
        q: "For x absent, upperBound − lowerBound equals…",
        o: [
          ["0", "Both point to the same insert position."],
          ["1", "There are no copies."],
          ["−1", "The difference is never negative."],
        ],
        a: 0,
      },
      {
        q: "Time complexity?",
        o: [
          ["O(log n)", "Two log searches."],
          ["O(log² n)", "They run one after another, not nested."],
          ["O(n)", "Only the brute force."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "first",
      arr: [1, 1, 2, 2, 2, 2, 3],
      target: 2,
      caption: "First 2 (then last 2 the same way)",
    },
  },
  {
    slug: "first-one-binary-array",
    title: "First 1 in a Sorted Binary Array",
    difficulty: "Easy",
    pattern: "firsttrue",
    source: "Classic",
    statement:
      "Given a sorted array containing only 0s followed by 1s, return the index of the first 1, or -1 if there is none.",
    constraints: ["1 ≤ n ≤ 10⁶", "arr[i] ∈ {0, 1}, sorted"],
    examples: [
      { input: "arr = [0,0,0,0,1,1]", output: "4" },
      { input: "arr = [0,0,0]", output: "-1" },
    ],
    understand: {
      given: "0s then 1s.",
      find: "Where the 1s start.",
      output: "Index of the first 1.",
      why: "This IS the false/true pattern in its purest form.",
      analogy: "The first light switch that is on in a row of switches.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "First true on predicate arr[i] == 1.",
    },
    think: [
      {
        q: "arr[mid] == 0. Where can the first 1 be?",
        o: [
          ["Strictly right of mid", "Yes, low = mid + 1."],
          ["At mid or left", "Everything left of a 0 is also 0."],
          ["Anywhere", "Sorting rules out the left."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Every Binary Search boundary problem looks like this array.",
      "If arr[mid] == 1: ans = mid, high = mid − 1; else low = mid + 1.",
    ],
    approaches: [
      linear("return the first 1"),
      {
        name: "Optimal: first true",
        intuition: "Find the 0→1 flip.",
        steps: ["ans = −1.", "arr[mid] == 1 → ans = mid, go left.", "Else go right."],
        time: "O(log n)",
        space: "O(1)",
        verdict: "The template behind every boundary search.",
      },
    ],
    loop: "<=",
    cpp: `int firstOne(vector<int>& arr) {
    int low = 0, high = arr.size() - 1, ans = -1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == 1) { ans = mid; high = mid - 1; } // predicate true: candidate
        else low = mid + 1;                                // predicate false
    }
    return ans;
}`,
    py: `def first_one(arr):
    low, high, ans = 0, len(arr) - 1, -1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == 1:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans`,
    complexity: "O(log n), O(1).",
    edge: ["All 0s → −1", "All 1s → 0"],
    assess: [
      {
        q: "Number of 1s equals…",
        o: [
          ["n − firstOne (if a 1 exists)", "Right."],
          ["firstOne", "That counts the 0s."],
          ["firstOne + 1", "No."],
        ],
        a: 0,
      },
      {
        q: "This is the same as lower bound of…",
        o: [
          ["1", "First element ≥ 1."],
          ["0", "That's index 0 always."],
          ["2", "Would return n."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "lower",
      arr: [0, 0, 0, 0, 1, 1],
      target: 1,
      caption: "First 1",
    },
  },
  {
    slug: "closest-number",
    title: "Find the Closest Number",
    difficulty: "Easy",
    pattern: "bounds",
    source: "Classic",
    statement:
      "Given a sorted array and a target, return the element closest to target. If two are equally close, return the larger one.",
    constraints: ["1 ≤ n ≤ 10⁵", "Sorted ascending"],
    examples: [
      { input: "arr = [1,3,6,7], target = 4", output: "3" },
      { input: "arr = [1,2,4,5,6,6,8,9], target = 11", output: "9" },
      { input: "arr = [2,5], target = 4", output: "5", explain: "|2−4| = 2, |5−4| = 1." },
    ],
    understand: {
      given: "Sorted list and a target.",
      find: "The value with the smallest distance to target.",
      output: "That value.",
      why: "The answer is either the ceil or the floor of target — and lower bound finds both at once.",
      analogy: "Choosing the bus stop nearest your house on a straight road.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "Find the lower bound, then compare its two neighbours.",
    },
    think: [
      {
        q: "Lower bound returns index i. Which elements are candidates?",
        o: [
          ["arr[i] and arr[i − 1]", "Yes, the smallest ≥ target and the largest < target."],
          ["Only arr[i]", "arr[i − 1] may be closer."],
          ["arr[i] and arr[i + 1]", "arr[i + 1] is even further away."],
        ],
        a: 0,
      },
    ],
    hints: [
      "The closest value is right next to where target would be inserted.",
      "i = lowerBound(target). Compare arr[i − 1] and arr[i] (when they exist); on a tie, pick arr[i].",
    ],
    approaches: [
      linear("keep the element with the smallest |arr[i] − target|"),
      {
        name: "Optimal: lower bound + compare",
        intuition: "Only two neighbours of the insert position matter.",
        steps: [
          "i = lowerBound(target).",
          "If i == 0 return arr[0]; if i == n return arr[n − 1].",
          "Return whichever of arr[i − 1], arr[i] is closer (tie → arr[i]).",
        ],
        time: "O(log n)",
        space: "O(1)",
        verdict: "One search plus a constant-time comparison.",
      },
    ],
    loop: "<=",
    cpp: `int closest(vector<int>& arr, int target) {
    int n = arr.size();
    int i = lower_bound(arr.begin(), arr.end(), target) - arr.begin();
    if (i == 0) return arr[0];             // target is below everything
    if (i == n) return arr[n - 1];         // target is above everything
    // arr[i-1] < target <= arr[i]
    if (target - arr[i - 1] < arr[i] - target) return arr[i - 1];
    return arr[i];                         // tie goes to the larger value
}`,
    py: `from bisect import bisect_left

def closest(arr, target):
    i = bisect_left(arr, target)
    if i == 0:
        return arr[0]
    if i == len(arr):
        return arr[-1]
    return arr[i - 1] if target - arr[i - 1] < arr[i] - target else arr[i]`,
    complexity: "O(log n) time, O(1) space.",
    edge: ["Target below all / above all", "Exact match", "Tie between two neighbours"],
    assess: [
      {
        q: "arr = [1,3,5], target = 4: tie between 3 and 5. Answer?",
        o: [
          ["5", "Ties go to the larger value."],
          ["3", "Distance is equal; the rule picks the larger."],
          ["4", "4 isn't in the array."],
        ],
        a: 0,
      },
      {
        q: "Why check i == n before reading arr[i]?",
        o: [
          ["arr[n] is out of bounds", "Correct."],
          ["It's an optimisation", "It's needed for correctness."],
          ["Lower bound never returns n", "It does when target exceeds everything."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "lower",
      arr: [1, 3, 6, 7],
      target: 4,
      caption: "Lower bound of 4, then compare neighbours",
    },
  },
  {
    slug: "infinite-sorted-array",
    title: "Search in an Infinite Sorted Array",
    difficulty: "Easy",
    pattern: "infinite",
    source: "Classic",
    statement:
      "You are given a sorted array whose length is unknown (treat it as infinite). You can only call get(i). Find the index of target or return -1. Accessing past the end returns a very large sentinel value.",
    constraints: ["Array is sorted ascending", "Size unknown", "get(i) returns +∞ past the end"],
    examples: [
      { input: "arr = [3,5,7,9,10,90,100,130,140,160,170,...], target = 10", output: "4" },
    ],
    understand: {
      given: "A sorted array you can peek into, but no length.",
      find: "Where target is.",
      output: "Its index or −1.",
      why: "We can't set high = n − 1. So first find a window [low, high] that surely contains target, by doubling high, then binary search inside it.",
      analogy:
        "Searching an endless bookshelf: jump 1, 2, 4, 8… shelves until you've passed the book, then search back carefully.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: true,
      boundary: false,
      onAnswer: false,
      why: "Classic search after an exponential (galloping) phase to bound the range.",
    },
    think: [
      {
        q: "How should high grow to find a window quickly?",
        o: [
          [
            "Double it each time (1, 2, 4, 8…)",
            "Yes — reaching position p takes only log p doublings.",
          ],
          ["Add 1 each time", "That is a linear scan."],
          ["Add 100 each time", "Still linear, just with a bigger step."],
        ],
        a: 0,
      },
      {
        q: "When doubling, what should low become?",
        o: [
          ["The previous high + 1", "Right — target is known to be beyond the old high."],
          ["Always 0", "Correct but wastes the knowledge gained."],
          ["The new high", "Then the window has one element."],
        ],
        a: 0,
      },
    ],
    hints: [
      "First build a window that must contain target.",
      "low = 0, high = 1; while get(high) < target: low = high + 1, high *= 2. Then run classic binary search on [low, high].",
    ],
    approaches: [
      {
        name: "Brute force: linear scan",
        intuition: "Read get(0), get(1), … until you reach target or pass it.",
        steps: ["Scan forward.", "Stop on match or on a bigger value."],
        time: "O(p) where p is target's position",
        space: "O(1)",
        verdict: "Too slow for far-away targets.",
      },
      {
        name: "Optimal: exponential + binary search",
        intuition: "Double the window, then halve it.",
        steps: [
          "high = 1; while get(high) < target: low = high + 1, high *= 2.",
          "Binary search on [low, high].",
        ],
        time: "O(log p)",
        space: "O(1)",
        verdict: "Logarithmic in the target's position, without ever knowing n.",
      },
    ],
    loop: "<=",
    cpp: `// get(i) is provided by the problem; returns INT_MAX past the end
int searchInfinite(function<int(long long)> get, int target) {
    long long low = 0, high = 1;
    while (get(high) < target) {   // window too small: double it
        low = high + 1;
        high *= 2;
    }
    while (low <= high) {           // classic search inside [low, high]
        long long mid = low + (high - low) / 2;
        int v = get(mid);
        if (v == target) return (int)mid;
        if (v < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
    py: `def search_infinite(get, target):
    low, high = 0, 1
    while get(high) < target:
        low, high = high + 1, high * 2
    while low <= high:
        mid = (low + high) // 2
        v = get(mid)
        if v == target:
            return mid
        if v < target:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
    complexity:
      "Doubling takes O(log p) steps to pass position p; the window has size ≤ p, so the binary search is also O(log p). Total O(log p), space O(1).",
    edge: [
      "Target at index 0",
      "Target beyond the real end (sentinel stops the doubling)",
      "Use 64-bit indices to avoid overflow while doubling",
    ],
    assess: [
      {
        q: "Target at position 1000. About how many doublings?",
        o: [
          ["10", "2¹⁰ = 1024 ≥ 1000."],
          ["1000", "That's linear."],
          ["500", "No."],
        ],
        a: 0,
      },
      {
        q: "Why use long long for high?",
        o: [
          ["Repeated doubling can overflow int", "Correct."],
          ["get() requires it", "It's about overflow."],
          ["It's faster", "Not the reason."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "classic",
      arr: [3, 5, 7, 9, 10, 90, 100, 130],
      target: 10,
      caption: "Doubling found window [4, 7]; this run searches the first 8 cells",
    },
  },
  {
    slug: "missing-in-ap",
    title: "Find the Missing Element in an Arithmetic Progression",
    difficulty: "Easy",
    pattern: "firsttrue",
    source: "Classic",
    statement:
      "An array represents an arithmetic progression with exactly one term missing (not the first or last). Find the missing term.",
    constraints: ["3 ≤ n ≤ 10⁵", "Exactly one middle term is missing"],
    examples: [
      { input: "arr = [2,4,8,10,12,14]", output: "6" },
      { input: "arr = [1,6,11,16,21,31]", output: "26" },
    ],
    understand: {
      given: "An AP with one gap.",
      find: "The missing value.",
      output: "That value.",
      why: "Before the gap, arr[i] == a + i·d. After the gap, arr[i] ≠ a + i·d. That's false→true — find the first index where the formula breaks.",
      analogy:
        "House numbers going up by 2 with one house missing: find where the numbering first jumps.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "First index i where arr[i] ≠ arr[0] + i·d.",
    },
    think: [
      {
        q: "How do you compute the common difference d safely?",
        o: [
          ["(arr[n−1] − arr[0]) / n", "Yes — the full AP has n + 1 terms, so n gaps."],
          ["arr[1] − arr[0]", "The missing term could be arr[1]'s slot, making this 2d."],
          ["(arr[n−1] − arr[0]) / (n − 1)", "That assumes nothing is missing."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Compare each element with where it 'should' be.",
      "d = (last − first) / n. Find the first i with arr[i] ≠ first + i·d; the answer is first + i·d.",
    ],
    approaches: [
      linear("find the first i with arr[i] ≠ arr[0] + i·d"),
      {
        name: "Optimal: first-true",
        intuition: "The 'formula holds' property is true then false.",
        steps: [
          "d = (arr[n−1] − arr[0]) / n.",
          "If arr[mid] == arr[0] + mid·d: low = mid + 1.",
          "Else ans = mid, high = mid − 1.",
          "Return arr[0] + ans·d.",
        ],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Uses the hidden monotonic property instead of the values.",
      },
    ],
    loop: "<=",
    cpp: `int findMissing(vector<int>& arr) {
    int n = arr.size();
    int d = (arr[n - 1] - arr[0]) / n;     // n gaps in the full progression
    int low = 0, high = n - 1, ans = n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == arr[0] + mid * d) low = mid + 1;  // gap is after mid
        else { ans = mid; high = mid - 1; }               // gap at or before mid
    }
    return arr[0] + ans * d;
}`,
    py: `def find_missing(arr):
    n = len(arr)
    d = (arr[-1] - arr[0]) // n
    low, high, ans = 0, n - 1, n - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == arr[0] + mid * d:
            low = mid + 1
        else:
            ans, high = mid, mid - 1
    return arr[0] + ans * d`,
    complexity: "O(log n) time, O(1) space.",
    edge: [
      "Missing term right after the first",
      "Missing term right before the last",
      "Negative difference (decreasing AP) works with the same formula",
    ],
    assess: [
      {
        q: "arr = [2,4,8,10,12,14]. d = ?",
        o: [
          ["2", "(14 − 2)/6 = 2."],
          ["4", "That's arr[2] − arr[1], skipped over the gap."],
          ["12/5", "That divides by n − 1."],
        ],
        a: 0,
      },
      {
        q: "In the example, the first index where the formula breaks is…",
        o: [
          ["2", "arr[2] = 8 but expected 6."],
          ["1", "arr[1] = 4 = 2 + 1·2."],
          ["3", "Already broken at 2."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "answer",
      lo: 0,
      hi: 5,
      goal: "min",
      pred: (i) => [2, 4, 8, 10, 12, 14][i] !== 2 + i * 2,
      describe: (i) => `arr[${i}] = ${[2, 4, 8, 10, 12, 14][i]}, expected ${2 + i * 2}`,
      caption: "Index where the AP first breaks, arr = [2,4,8,10,12,14]",
    },
  },
  {
    slug: "guess-number",
    title: "Guess Number Higher or Lower",
    difficulty: "Easy",
    pattern: "classic",
    source: "LeetCode 374",
    statement:
      "A number between 1 and n has been picked. Call guess(num) which returns -1 if num is higher than the pick, 1 if lower, 0 if correct. Return the picked number.",
    constraints: ["1 ≤ n ≤ 2³¹ − 1", "1 ≤ pick ≤ n"],
    examples: [{ input: "n = 10, pick = 6", output: "6" }],
    understand: {
      given: "A range 1..n and a feedback function.",
      find: "The hidden number.",
      output: "That number.",
      why: "The range 1..n is sorted by nature, and feedback tells us which half to drop.",
      analogy: "The classic 'I'm thinking of a number' game.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: true,
      boundary: false,
      onAnswer: false,
      why: "Classic search over a virtual sorted range.",
    },
    think: [
      {
        q: "n can be 2³¹ − 1. Why is mid = (low + high) / 2 dangerous here?",
        o: [
          ["low + high can overflow a 32-bit int", "Exactly — use low + (high − low)/2."],
          ["It rounds the wrong way", "Rounding isn't the issue."],
          ["It's slower", "Same speed."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Treat 1..n as a sorted array.",
      "guess(mid) == −1 → high = mid − 1; == 1 → low = mid + 1.",
    ],
    approaches: [
      {
        name: "Brute force",
        intuition: "Guess 1, 2, 3, …",
        steps: ["Try each number."],
        time: "O(n)",
        space: "O(1)",
        verdict: "Up to two billion calls.",
      },
      {
        name: "Optimal",
        intuition: "Halve the range each guess.",
        steps: ["low = 1, high = n.", "Act on guess(mid)."],
        time: "O(log n)",
        space: "O(1)",
        verdict: "At most 31 guesses.",
      },
    ],
    loop: "<=",
    cpp: `int guessNumber(int n) {
    int low = 1, high = n;
    while (low <= high) {
        int mid = low + (high - low) / 2;   // overflow-safe for n near INT_MAX
        int g = guess(mid);
        if (g == 0) return mid;
        if (g < 0) high = mid - 1;          // pick is lower
        else low = mid + 1;                 // pick is higher
    }
    return -1;
}`,
    py: `def guess_number(n):
    low, high = 1, n
    while low <= high:
        mid = (low + high) // 2   # Python ints don't overflow
        g = guess(mid)
        if g == 0:
            return mid
        if g < 0:
            high = mid - 1
        else:
            low = mid + 1`,
    complexity: "O(log n) guesses, O(1) space.",
    edge: ["pick = 1", "pick = n = 2³¹ − 1 (overflow test)"],
    assess: [
      {
        q: "n = 100. Maximum guesses needed?",
        o: [
          ["7", "2⁷ = 128 ≥ 100."],
          ["10", "Too many."],
          ["50", "That's linear thinking."],
        ],
        a: 0,
      },
      {
        q: "guess(mid) returned 1. The pick is…",
        o: [
          ["Higher than mid", "So low = mid + 1."],
          ["Lower than mid", "That's −1."],
          ["Equal", "That's 0."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "classic",
      arr: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
      target: 6,
      caption: "n = 10, pick = 6",
    },
  },
];
