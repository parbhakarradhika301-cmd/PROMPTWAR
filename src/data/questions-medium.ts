import type { Approach, Question } from "./types";

const brute = (intuition: string, time: string, verdict: string): Approach => ({
  name: "Brute force",
  intuition,
  steps: [
    "Try every candidate in order.",
    "Check each one directly.",
    "Return the first that satisfies the requirement.",
  ],
  time,
  space: "O(1)",
  verdict,
});

const koko = [3, 6, 7, 11];
const hoursAt = (k: number) => koko.reduce((h, p) => h + Math.ceil(p / k), 0);
const ship = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const daysFor = (cap: number) => {
  let d = 1,
    cur = 0;
  for (const w of ship) {
    if (w > cap) return Infinity;
    if (cur + w > cap) {
      d++;
      cur = 0;
    }
    cur += w;
  }
  return d;
};
const cows = [1, 2, 4, 8, 9];
const cowsFit = (dist: number) => {
  let c = 1,
    last = cows[0] ?? 0;
  for (const p of cows)
    if (p - last >= dist) {
      c++;
      last = p;
    }
  return c;
};
const books = [12, 34, 67, 90];
const studentsFor = (cap: number) => {
  let s = 1,
    cur = 0;
  for (const b of books) {
    if (b > cap) return Infinity;
    if (cur + b > cap) {
      s++;
      cur = 0;
    }
    cur += b;
  }
  return s;
};
const bloom = [1, 10, 3, 10, 2];
const bouquetsBy = (day: number, k = 1) => {
  let b = 0,
    run = 0;
  for (const x of bloom) {
    if (x <= day) {
      run++;
      if (run === k) {
        b++;
        run = 0;
      }
    } else run = 0;
  }
  return b;
};
const div = [1, 2, 5, 9];
const sumDiv = (d: number) => div.reduce((s, x) => s + Math.ceil(x / d), 0);
const km = [2, 3, 4, 7, 11];
const single = [1, 1, 2, 3, 3, 4, 4, 8, 8];
const singleBroken = (i: number) =>
  i % 2 === 0 ? single[i] !== single[i + 1] : single[i] !== single[i - 1];

export const MEDIUM: Question[] = [
  {
    slug: "first-last-position",
    title: "Find First and Last Position of Element in Sorted Array",
    difficulty: "Medium",
    pattern: "occurrence",
    source: "LeetCode 34",
    statement:
      "Given a sorted array nums and a target, return [first, last] positions of target, or [-1, -1] if absent. Must run in O(log n).",
    constraints: ["0 ≤ nums.length ≤ 10⁵", "-10⁹ ≤ nums[i], target ≤ 10⁹", "Sorted non-decreasing"],
    examples: [
      { input: "nums = [5,7,7,8,8,10], target = 8", output: "[3,4]" },
      { input: "nums = [5,7,7,8,8,10], target = 6", output: "[-1,-1]" },
      { input: "nums = [], target = 0", output: "[-1,-1]" },
    ],
    understand: {
      given: "A sorted list that may repeat values.",
      find: "Where the block of target starts and ends.",
      output: "Two indices.",
      why: "Run two biased binary searches: one leans left, one leans right.",
      analogy:
        "Finding the first and last page of a chapter in a book without a table of contents.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: true,
      boundary: true,
      onAnswer: false,
      why: "First occurrence + last occurrence.",
    },
    think: [
      {
        q: "Can you get both ends from one ordinary binary search?",
        o: [
          [
            "No — one search finds one boundary; run two",
            "Right. A match tells you nothing about how wide the block is.",
          ],
          ["Yes, find a match then expand both ways", "Expanding is O(n) on long blocks."],
          ["Yes, lower bound gives both", "Lower bound gives only the start."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Write one helper with a flag: search left or search right on a match.",
      "first = search(leftBias), last = search(rightBias). On match save mid and move high = mid − 1 or low = mid + 1.",
    ],
    approaches: [
      brute(
        "Scan for the first match, keep scanning to the last.",
        "O(n)",
        "Violates the O(log n) requirement.",
      ),
      {
        name: "Optimal: two biased searches",
        intuition: "Lean left for the start, right for the end.",
        steps: [
          "first = firstOccurrence(target).",
          "If −1 return [−1, −1].",
          "last = lastOccurrence(target).",
        ],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Two log-time passes.",
      },
    ],
    loop: "<=",
    cpp: `int bound(vector<int>& a, int t, bool first) {
    int low = 0, high = (int)a.size() - 1, ans = -1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (a[mid] == t) {
            ans = mid;
            if (first) high = mid - 1;   // keep looking left
            else low = mid + 1;          // keep looking right
        } else if (a[mid] < t) low = mid + 1;
        else high = mid - 1;
    }
    return ans;
}
vector<int> searchRange(vector<int>& nums, int target) {
    int f = bound(nums, target, true);
    if (f == -1) return {-1, -1};
    return {f, bound(nums, target, false)};
}`,
    py: `def search_range(nums, target):
    def bound(first):
        low, high, ans = 0, len(nums) - 1, -1
        while low <= high:
            mid = (low + high) // 2
            if nums[mid] == target:
                ans = mid
                if first: high = mid - 1
                else: low = mid + 1
            elif nums[mid] < target:
                low = mid + 1
            else:
                high = mid - 1
        return ans
    f = bound(True)
    return [-1, -1] if f == -1 else [f, bound(False)]`,
    complexity: "Two O(log n) searches → O(log n). O(1) space.",
    edge: [
      "Empty array (high = −1, loop never runs)",
      "Single element",
      "All elements equal target",
    ],
    assess: [
      {
        q: "nums = [8,8,8], target = 8. Output?",
        o: [
          ["[0,2]", "Correct."],
          ["[1,1]", "That's just the first mid."],
          ["[0,0]", "Last is 2."],
        ],
        a: 0,
      },
      {
        q: "Why cast a.size() to int before subtracting 1?",
        o: [
          [
            "size() is unsigned; 0 − 1 would wrap to a huge number",
            "Yes, an empty vector would break.",
          ],
          ["Style only", "It matters for empty input."],
          ["Speed", "No."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "last",
      arr: [5, 7, 7, 8, 8, 10],
      target: 8,
      caption: "Right-biased search for the last 8",
    },
  },
  {
    slug: "search-rotated-sorted-array",
    title: "Search in Rotated Sorted Array",
    difficulty: "Medium",
    pattern: "rotated",
    source: "LeetCode 33",
    statement:
      "A sorted array of distinct integers was rotated at an unknown pivot (e.g. [0,1,2,4,5,6,7] → [4,5,6,7,0,1,2]). Given target, return its index or -1 in O(log n).",
    constraints: ["1 ≤ nums.length ≤ 5000", "Distinct values", "-10⁴ ≤ nums[i], target ≤ 10⁴"],
    examples: [
      { input: "nums = [4,5,6,7,0,1,2], target = 0", output: "4" },
      { input: "nums = [4,5,6,7,0,1,2], target = 3", output: "-1" },
    ],
    understand: {
      given: "A sorted list that has been 'cut and swapped'.",
      find: "Where target is.",
      output: "Its index or −1.",
      why: "The array isn't sorted overall, but whichever half you pick around mid, at least ONE of them is sorted. In the sorted half we can test 'is target inside?' with two comparisons.",
      analogy:
        "A clock face starting at 4 o'clock: from any point, one direction is still in order.",
    },
    identify: {
      sorted: false,
      monotonic: false,
      element: true,
      boundary: false,
      onAnswer: false,
      why: "Not globally sorted, but each step one half is sorted — the rotated pattern.",
    },
    think: [
      {
        q: "nums[low] ≤ nums[mid]. What do you know?",
        o: [
          ["The left half low..mid is sorted", "Yes — no rotation point lies inside it."],
          ["The right half is sorted", "Not necessarily."],
          ["The target is on the left", "Only if it lies within nums[low]..nums[mid]."],
        ],
        a: 0,
      },
      {
        q: "Left half [4,5,6,7] is sorted and target = 0. Where do you go?",
        o: [
          ["Right: 0 is not between 4 and 7", "Correct, low = mid + 1."],
          ["Left", "0 < 4, so it can't be in the sorted left half."],
          ["Return −1", "It may be on the right."],
        ],
        a: 0,
      },
    ],
    hints: [
      "One of the two halves around mid is always properly sorted. Find out which.",
      "If nums[low] ≤ nums[mid], left is sorted: go left iff nums[low] ≤ target < nums[mid]. Otherwise right is sorted: go right iff nums[mid] < target ≤ nums[high].",
    ],
    approaches: [
      brute("Scan the whole array.", "O(n)", "Ignores structure."),
      {
        name: "Better: find pivot, then search one side",
        intuition: "Find the minimum's index, then binary search the correct sorted part.",
        steps: [
          "pivot = index of minimum (binary search).",
          "Pick the half containing target.",
          "Classic search there.",
        ],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Correct, but two passes.",
      },
      {
        name: "Optimal: one-pass sorted-half test",
        intuition: "Decide the sorted half at each step.",
        steps: [
          "mid; if match return.",
          "Left sorted? check range.",
          "Else right sorted, check range.",
        ],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Single clean loop.",
      },
    ],
    loop: "<=",
    cpp: `int search(vector<int>& nums, int target) {
    int low = 0, high = nums.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return mid;
        if (nums[low] <= nums[mid]) {                        // left half is sorted
            if (nums[low] <= target && target < nums[mid]) high = mid - 1;
            else low = mid + 1;
        } else {                                             // right half is sorted
            if (nums[mid] < target && target <= nums[high]) low = mid + 1;
            else high = mid - 1;
        }
    }
    return -1;
}`,
    py: `def search(nums, target):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        if nums[low] <= nums[mid]:
            if nums[low] <= target < nums[mid]:
                high = mid - 1
            else:
                low = mid + 1
        else:
            if nums[mid] < target <= nums[high]:
                low = mid + 1
            else:
                high = mid - 1
    return -1`,
    complexity: "Each step discards half → O(log n). O(1) space.",
    edge: [
      "Not rotated at all",
      "Two elements [3,1]",
      "Target at the pivot",
      "Uses ≤ in nums[low] ≤ nums[mid] so low == mid is handled",
    ],
    assess: [
      {
        q: "Why nums[low] <= nums[mid] and not < ?",
        o: [
          [
            "When low == mid the one-element left half is still sorted",
            "Correct; with < the two-element case [3,1] fails.",
          ],
          ["Because values can repeat", "Values are distinct here."],
          ["No reason", "It matters for size-2 windows."],
        ],
        a: 0,
      },
      {
        q: "nums = [6,7,1,2,3,4,5], target = 7. First mid = 3 (value 2). Which half is sorted?",
        o: [
          ["Right half (2..5)", "nums[low] = 6 > 2, so the left half contains the rotation."],
          ["Left half", "6 > 2, so left isn't sorted."],
          ["Both", "The rotation point is on the left."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "rotated",
      arr: [4, 5, 6, 7, 0, 1, 2],
      target: 0,
      caption: "Search 0 in a rotated array",
    },
  },
  {
    slug: "search-rotated-sorted-array-ii",
    title: "Search in Rotated Sorted Array II",
    difficulty: "Medium",
    pattern: "rotated",
    source: "LeetCode 81",
    statement:
      "Same as Search in Rotated Sorted Array, but values may repeat. Return true if target exists.",
    constraints: ["1 ≤ nums.length ≤ 5000", "Duplicates allowed"],
    examples: [
      { input: "nums = [2,5,6,0,0,1,2], target = 0", output: "true" },
      { input: "nums = [2,5,6,0,0,1,2], target = 3", output: "false" },
    ],
    understand: {
      given: "A rotated sorted list with repeats.",
      find: "Whether target exists.",
      output: "true / false.",
      why: "Same idea as before; duplicates can hide which half is sorted when nums[low] == nums[mid] == nums[high]. Then we shrink both ends by one.",
      analogy:
        "A clock where several hours carry the same label: sometimes you have to step forward to tell where you are.",
    },
    identify: {
      sorted: false,
      monotonic: false,
      element: true,
      boundary: false,
      onAnswer: false,
      why: "Rotated pattern plus a duplicate-handling step.",
    },
    think: [
      {
        q: "nums = [1,0,1,1,1], low = 0, mid = 2, high = 4. All three equal 1. What's safe?",
        o: [
          [
            "low++ and high−−",
            "Yes: neither end is the target (they equal nums[mid] which isn't target), so dropping them is safe.",
          ],
          ["Go left", "We can't tell where the 0 is."],
          ["Return false", "0 is present."],
        ],
        a: 0,
      },
    ],
    hints: [
      "The only new problem is when you can't tell which side is sorted.",
      "If nums[low] == nums[mid] == nums[high], do low++, high−− and continue. Otherwise use the LeetCode 33 logic.",
    ],
    approaches: [
      brute("Linear scan.", "O(n)", "Simple."),
      {
        name: "Optimal: rotated search with shrink",
        intuition: "Shrink ends only when ambiguous.",
        steps: ["Match → true.", "Ambiguous → low++, high−−.", "Else sorted-half test."],
        time: "O(log n) average, O(n) worst",
        space: "O(1)",
        verdict: "The O(n) worst case (e.g. all equal) is unavoidable for this problem.",
      },
    ],
    loop: "<=",
    cpp: `bool search(vector<int>& nums, int target) {
    int low = 0, high = nums.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] == target) return true;
        if (nums[low] == nums[mid] && nums[mid] == nums[high]) {
            low++; high--;                     // can't tell the sorted side: shrink
            continue;
        }
        if (nums[low] <= nums[mid]) {          // left sorted
            if (nums[low] <= target && target < nums[mid]) high = mid - 1;
            else low = mid + 1;
        } else {                               // right sorted
            if (nums[mid] < target && target <= nums[high]) low = mid + 1;
            else high = mid - 1;
        }
    }
    return false;
}`,
    py: `def search(nums, target):
    low, high = 0, len(nums) - 1
    while low <= high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return True
        if nums[low] == nums[mid] == nums[high]:
            low += 1; high -= 1
            continue
        if nums[low] <= nums[mid]:
            if nums[low] <= target < nums[mid]: high = mid - 1
            else: low = mid + 1
        else:
            if nums[mid] < target <= nums[high]: low = mid + 1
            else: high = mid - 1
    return False`,
    complexity: "O(log n) typically; O(n) worst case when most values are equal. O(1) space.",
    edge: ["All equal and target absent → O(n)", "[1,0,1,1,1]"],
    assess: [
      {
        q: "Why can the worst case be O(n)?",
        o: [
          ["Each ambiguous step only removes 2 elements", "Correct."],
          ["The loop is wrong", "It's correct, just slower here."],
          ["Because of recursion", "There's no recursion."],
        ],
        a: 0,
      },
      {
        q: "When shrinking, could we lose the target?",
        o: [
          ["No — nums[low] and nums[high] equal nums[mid] ≠ target", "Right."],
          ["Yes, sometimes", "They're provably not the target."],
          ["Only if n is even", "No."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "rotated",
      arr: [1, 0, 1, 1, 1],
      target: 0,
      caption: "Duplicates hide the sorted side",
    },
  },
  {
    slug: "find-minimum-rotated",
    title: "Find Minimum in Rotated Sorted Array",
    difficulty: "Medium",
    pattern: "reduction",
    source: "LeetCode 153",
    statement:
      "Given a rotated sorted array of distinct integers, return its minimum element in O(log n).",
    constraints: ["1 ≤ n ≤ 5000", "Distinct values"],
    examples: [
      { input: "nums = [3,4,5,1,2]", output: "1" },
      { input: "nums = [11,13,15,17]", output: "11" },
    ],
    understand: {
      given: "A rotated sorted list.",
      find: "The smallest number — the rotation point.",
      output: "Its value.",
      why: "Compare mid with the right end: if nums[mid] > nums[high], the drop is to the right; otherwise mid..high is sorted and the minimum is at mid or to the left.",
      analogy: "Finding where a mountain road dips to its lowest point after the wrap-around.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "Search-space reduction with low < high, keeping mid when it could be the answer.",
    },
    think: [
      {
        q: "nums[mid] < nums[high]. Can mid be the minimum?",
        o: [
          ["Yes — so set high = mid, not mid − 1", "Correct, we must keep mid."],
          ["No, high = mid − 1", "That could throw away the minimum."],
          ["We should return mid", "Something to the left could be even smaller."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Compare nums[mid] with nums[high], not nums[low].",
      "nums[mid] > nums[high] → low = mid + 1; else high = mid. Loop while low < high; answer nums[low].",
    ],
    approaches: [
      brute("Scan for the minimum.", "O(n)", "Ignores structure."),
      {
        name: "Optimal: shrink toward the drop",
        intuition: "The minimum lies in the unsorted part.",
        steps: [
          "while low < high.",
          "nums[mid] > nums[high] → low = mid + 1.",
          "Else high = mid.",
          "Return nums[low].",
        ],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Converges to the unique minimum.",
      },
    ],
    loop: "<",
    cpp: `int findMin(vector<int>& nums) {
    int low = 0, high = nums.size() - 1;
    while (low < high) {                     // stop when one candidate remains
        int mid = low + (high - low) / 2;
        if (nums[mid] > nums[high]) low = mid + 1; // drop is right of mid
        else high = mid;                           // mid may be the minimum: keep it
    }
    return nums[low];
}`,
    py: `def find_min(nums):
    low, high = 0, len(nums) - 1
    while low < high:
        mid = (low + high) // 2
        if nums[mid] > nums[high]:
            low = mid + 1
        else:
            high = mid
    return nums[low]`,
    complexity: "O(log n), O(1).",
    edge: ["Not rotated", "Single element", "Rotated by n − 1"],
    assess: [
      {
        q: "Why loop while low < high here instead of ≤?",
        o: [
          ["With high = mid, low ≤ high would loop forever when low == high", "Exactly."],
          ["It's faster", "Correctness, not speed."],
          ["Either works", "≤ never terminates here."],
        ],
        a: 0,
      },
      {
        q: "Why compare with nums[high] rather than nums[low]?",
        o: [
          [
            "nums[mid] < nums[high] always means mid..high is sorted, even if unrotated",
            "Yes; comparing with low is ambiguous for an unrotated array.",
          ],
          ["No reason", "It matters."],
          ["Comparing with low is faster", "No."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "minRotated",
      arr: [4, 5, 6, 7, 0, 1, 2],
      target: 0,
      caption: "Find the minimum",
    },
  },
  {
    slug: "rotation-count",
    title: "Number of Times a Sorted Array Is Rotated",
    difficulty: "Medium",
    pattern: "reduction",
    source: "GeeksforGeeks",
    statement:
      "Given a rotated sorted array of distinct integers, find how many times it has been right-rotated.",
    constraints: ["1 ≤ n ≤ 10⁵", "Distinct"],
    examples: [
      { input: "arr = [15,18,2,3,6,12]", output: "2" },
      { input: "arr = [7,9,11,12,5]", output: "4" },
    ],
    understand: {
      given: "A rotated sorted list.",
      find: "The rotation count.",
      output: "An integer.",
      why: "The count equals the index of the minimum element.",
      analogy: "If the smallest kid stands 2 places from the front, the line was shifted twice.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "Exactly the find-minimum reduction; return the index.",
    },
    think: [
      {
        q: "Rotation count equals…",
        o: [
          ["Index of the minimum", "Yes."],
          ["Value of the minimum", "Index, not value."],
          ["n − index of max", "Off by one: index of max + 1."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Where does the smallest element end up after k rotations?",
      "Return the index from the Find Minimum loop.",
    ],
    approaches: [
      brute("Scan for the index of the minimum.", "O(n)", "Simple."),
      {
        name: "Optimal",
        intuition: "Find-min reduction, return low.",
        steps: ["Same as Find Minimum.", "Return low."],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Reuses a known template.",
      },
    ],
    loop: "<",
    cpp: `int findKRotation(vector<int>& arr) {
    int low = 0, high = arr.size() - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] > arr[high]) low = mid + 1;
        else high = mid;
    }
    return low;    // index of the minimum = number of rotations
}`,
    py: `def find_k_rotation(arr):
    low, high = 0, len(arr) - 1
    while low < high:
        mid = (low + high) // 2
        if arr[mid] > arr[high]:
            low = mid + 1
        else:
            high = mid
    return low`,
    complexity: "O(log n), O(1).",
    edge: ["Not rotated → 0"],
    assess: [
      {
        q: "[5,1,2,3,4]: count?",
        o: [
          ["1", "Minimum at index 1."],
          ["4", "That's the max's index."],
          ["0", "It is rotated."],
        ],
        a: 0,
      },
      {
        q: "Loop condition here?",
        o: [
          ["low < high", "Because high = mid keeps mid."],
          ["low ≤ high", "Would not terminate."],
          ["low ≠ mid", "Not standard."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "minRotated",
      arr: [15, 18, 2, 3, 6, 12],
      target: 0,
      caption: "Index of minimum",
    },
  },
  {
    slug: "find-peak-element",
    title: "Find Peak Element",
    difficulty: "Medium",
    pattern: "peak",
    source: "LeetCode 162",
    statement:
      "A peak is an element strictly greater than its neighbours. Given nums with nums[i] ≠ nums[i+1], return the index of any peak in O(log n). Treat nums[-1] = nums[n] = -∞.",
    constraints: ["1 ≤ n ≤ 1000", "nums[i] ≠ nums[i + 1]"],
    examples: [
      { input: "nums = [1,2,3,1]", output: "2" },
      { input: "nums = [1,2,1,3,5,6,4]", output: "5 (or 1)" },
    ],
    understand: {
      given: "An unsorted list with no equal neighbours.",
      find: "Any 'hilltop'.",
      output: "One peak's index.",
      why: "If nums[mid] < nums[mid+1] you're walking uphill — some peak must exist on the right (the edge is −∞). Otherwise one exists at mid or to the left.",
      analogy: "Hiking in fog: if the ground rises to your right, a summit lies that way.",
    },
    identify: {
      sorted: false,
      monotonic: false,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "No sorting, but the slope at mid tells us a side guaranteed to hold a peak.",
    },
    think: [
      {
        q: "Why does a rising slope guarantee a peak to the right?",
        o: [
          ["Values can't rise forever: nums[n] is −∞, so it must come down somewhere", "Exactly."],
          ["Because the array is sorted", "It isn't sorted."],
          ["It doesn't guarantee it", "It does, thanks to the −∞ boundary."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Compare mid with its right neighbour only.",
      "nums[mid] < nums[mid+1] → low = mid + 1; else high = mid. Loop while low < high.",
    ],
    approaches: [
      brute("Scan for the first i with nums[i] > nums[i+1].", "O(n)", "Fine but not log."),
      {
        name: "Optimal: slope binary search",
        intuition: "Always walk uphill.",
        steps: ["while low < high.", "Rising → low = mid + 1.", "Falling → high = mid."],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Works on unsorted data.",
      },
    ],
    loop: "<",
    cpp: `int findPeakElement(vector<int>& nums) {
    int low = 0, high = nums.size() - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;        // mid < high, so mid+1 is valid
        if (nums[mid] < nums[mid + 1]) low = mid + 1; // uphill to the right
        else high = mid;                              // mid could be the peak
    }
    return low;
}`,
    py: `def find_peak_element(nums):
    low, high = 0, len(nums) - 1
    while low < high:
        mid = (low + high) // 2
        if nums[mid] < nums[mid + 1]:
            low = mid + 1
        else:
            high = mid
    return low`,
    complexity: "O(log n), O(1).",
    edge: ["n = 1 → 0", "Strictly increasing → n − 1", "Strictly decreasing → 0"],
    assess: [
      {
        q: "Why is nums[mid + 1] always in bounds?",
        o: [
          ["With low < high and mid rounding down, mid < high", "Correct."],
          ["It isn't — we need a check", "The loop condition guarantees it."],
          ["Because n ≥ 2", "n can be 1, but then the loop doesn't run."],
        ],
        a: 0,
      },
      {
        q: "Is the array sorted here?",
        o: [
          [
            "No — binary search works because of the slope property",
            "Right: binary search needs a decision rule, not sorting.",
          ],
          ["Yes", "No."],
          ["Only partially", "Not required."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "peak",
      arr: [1, 2, 1, 3, 5, 6, 4],
      target: 0,
      caption: "Walk uphill",
    },
  },
  {
    slug: "peak-index-mountain",
    title: "Peak Index in a Mountain Array",
    difficulty: "Medium",
    pattern: "peak",
    source: "LeetCode 852",
    statement:
      "An array strictly increases then strictly decreases. Return the index of the peak in O(log n).",
    constraints: ["3 ≤ n ≤ 10⁵", "Guaranteed mountain"],
    examples: [
      { input: "arr = [0,2,1,0]", output: "1" },
      { input: "arr = [0,10,5,2]", output: "1" },
    ],
    understand: {
      given: "A mountain-shaped list.",
      find: "The top.",
      output: "Its index.",
      why: "arr[i] < arr[i+1] is true on the way up and false on the way down: one flip.",
      analogy: "The highest step on a staircase that goes up then down.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "First index where arr[i] > arr[i+1].",
    },
    think: [
      {
        q: "arr[mid] > arr[mid+1] means…",
        o: [
          ["mid is on the down slope or is the peak", "So high = mid."],
          ["mid is on the up slope", "Opposite."],
          ["mid is the peak", "Not necessarily."],
        ],
        a: 0,
      },
    ],
    hints: ["Same as Find Peak Element.", "low < high; rising → low = mid + 1; else high = mid."],
    approaches: [
      brute("Find the first descent.", "O(n)", "Simple."),
      {
        name: "Optimal",
        intuition: "Boundary of rising/falling.",
        steps: ["Peak template."],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Direct.",
      },
    ],
    loop: "<",
    cpp: `int peakIndexInMountainArray(vector<int>& arr) {
    int low = 0, high = arr.size() - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] < arr[mid + 1]) low = mid + 1;
        else high = mid;
    }
    return low;
}`,
    py: `def peak_index(arr):
    low, high = 0, len(arr) - 1
    while low < high:
        mid = (low + high) // 2
        if arr[mid] < arr[mid + 1]:
            low = mid + 1
        else:
            high = mid
    return low`,
    complexity: "O(log n), O(1).",
    edge: ["Peak right after index 0", "Peak just before the last index"],
    assess: [
      {
        q: "[0,1,4,7,3]: peak index?",
        o: [
          ["3", "7 at index 3."],
          ["2", "4 < 7."],
          ["4", "3 < 7."],
        ],
        a: 0,
      },
      {
        q: "The predicate 'arr[i] > arr[i+1]' along the array is…",
        o: [
          ["false…false, true…true", "One flip at the peak."],
          ["random", "Mountain shape makes it monotonic."],
          ["true…true, false…false", "Reversed."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "peak",
      arr: [0, 1, 4, 7, 9, 3, 2],
      target: 0,
      caption: "Mountain peak",
    },
  },
  {
    slug: "single-element-sorted-array",
    title: "Single Element in a Sorted Array",
    difficulty: "Medium",
    pattern: "firsttrue",
    source: "LeetCode 540",
    statement:
      "Every element appears exactly twice except one, which appears once. The array is sorted. Return the single element in O(log n) time and O(1) space.",
    constraints: ["1 ≤ n ≤ 10⁵ (n odd)", "Sorted"],
    examples: [
      { input: "nums = [1,1,2,3,3,4,4,8,8]", output: "2" },
      { input: "nums = [3,3,7,7,10,11,11]", output: "10" },
    ],
    understand: {
      given: "Sorted pairs with one loner.",
      find: "The loner.",
      output: "Its value.",
      why: "Before the loner, pairs start at even indices (nums[2k] == nums[2k+1]). After it, pairs start at odd indices. That 'pairs aligned' property flips once.",
      analogy:
        "Couples walking two by two; one single person shifts everyone behind them by one place.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "First index where pair alignment breaks.",
    },
    think: [
      {
        q: "mid is even and nums[mid] == nums[mid+1]. Where is the single element?",
        o: [
          ["Right of mid + 1", "Pairs are still aligned here, so the break comes later."],
          ["Left of mid", "Alignment holds up to here."],
          ["At mid", "mid has a partner."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Look at index parity (even/odd) of each pair's first element.",
      "Make mid even (if odd, mid−−). If nums[mid] == nums[mid+1] → low = mid + 2, else high = mid. Answer nums[low].",
    ],
    approaches: [
      {
        name: "Brute force: XOR",
        intuition: "x ^ x = 0, so XOR of all = the loner.",
        steps: ["XOR all elements."],
        time: "O(n)",
        space: "O(1)",
        verdict: "Clever but linear.",
      },
      {
        name: "Optimal: parity binary search",
        intuition: "Find where pair alignment breaks.",
        steps: ["Force mid even.", "Pair intact → low = mid + 2.", "Else high = mid."],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Meets the requirement.",
      },
    ],
    loop: "<",
    cpp: `int singleNonDuplicate(vector<int>& nums) {
    int low = 0, high = nums.size() - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (mid % 2 == 1) mid--;                 // align mid to a pair start
        if (nums[mid] == nums[mid + 1]) low = mid + 2; // pair intact: loner is further right
        else high = mid;                          // alignment broken at or before mid
    }
    return nums[low];
}`,
    py: `def single_non_duplicate(nums):
    low, high = 0, len(nums) - 1
    while low < high:
        mid = (low + high) // 2
        if mid % 2 == 1:
            mid -= 1
        if nums[mid] == nums[mid + 1]:
            low = mid + 2
        else:
            high = mid
    return nums[low]`,
    complexity: "O(log n), O(1).",
    edge: ["n = 1", "Loner at index 0", "Loner at the last index"],
    assess: [
      {
        q: "Why force mid to be even?",
        o: [
          ["Pairs before the loner start at even indices; we test that property", "Correct."],
          ["To avoid overflow", "No."],
          ["Even numbers are faster", "No."],
        ],
        a: 0,
      },
      {
        q: "[1,1,2,2,3]: answer?",
        o: [
          ["3", "Last element alone."],
          ["1", "Paired."],
          ["2", "Paired."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "answer",
      lo: 0,
      hi: 8,
      goal: "min",
      pred: singleBroken,
      describe: (i) =>
        `index ${i} (value ${single[i]}) ${singleBroken(i) ? "has no partner in its slot — alignment broken" : "is correctly paired"}`,
      caption: "First index where pairing breaks in [1,1,2,3,3,4,4,8,8]",
    },
  },
  {
    slug: "kth-missing-positive",
    title: "Find the Kth Missing Positive Number",
    difficulty: "Medium",
    pattern: "firsttrue",
    source: "LeetCode 1539",
    statement:
      "Given a strictly increasing array of positive integers arr and k, return the kth positive integer missing from arr.",
    constraints: ["1 ≤ arr.length ≤ 1000", "1 ≤ arr[i], k ≤ 1000"],
    examples: [
      { input: "arr = [2,3,4,7,11], k = 5", output: "9", explain: "Missing: 1,5,6,8,9,…" },
      { input: "arr = [1,2,3,4], k = 2", output: "6" },
    ],
    understand: {
      given: "A rising list of positives and k.",
      find: "The kth number that isn't in the list.",
      output: "That number.",
      why: "missing(i) = arr[i] − (i + 1) counts how many positives are missing before arr[i]. It never decreases → binary search for the first i with missing(i) ≥ k.",
      analogy: "Counting empty seats in a numbered row until you reach the kth one.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "First index where the missing-count reaches k.",
    },
    think: [
      {
        q: "arr = [2,3,4,7,11]. How many numbers are missing before 7 (index 3)?",
        o: [
          ["3", "7 − (3 + 1) = 3: namely 1, 5, 6."],
          ["4", "Off by one."],
          ["2", "1, 5 and 6 are missing."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Define missing(i) = arr[i] − (i + 1).",
      "Find the first index i where missing(i) ≥ k. The answer is i + k (with i = n if none).",
    ],
    approaches: [
      brute(
        "Count up from 1, skipping elements of arr, until k missing numbers are seen.",
        "O(n + k)",
        "Fine for small input.",
      ),
      {
        name: "Optimal",
        intuition: "Binary search on the missing-count.",
        steps: [
          "low = 0, high = n − 1.",
          "missing(mid) < k → low = mid + 1.",
          "Else high = mid − 1.",
          "Return low + k.",
        ],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Independent of k.",
      },
    ],
    loop: "<=",
    cpp: `int findKthPositive(vector<int>& arr, int k) {
    int low = 0, high = arr.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        int missing = arr[mid] - (mid + 1);   // positives missing before arr[mid]
        if (missing < k) low = mid + 1;
        else high = mid - 1;
    }
    // low = number of array elements smaller than the answer
    return low + k;
}`,
    py: `def find_kth_positive(arr, k):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] - (mid + 1) < k:
            low = mid + 1
        else:
            high = mid - 1
    return low + k`,
    complexity: "O(log n), O(1).",
    edge: ["Answer before arr[0] (low = 0 → k)", "Answer after the last element (low = n)"],
    assess: [
      {
        q: "Why is the answer low + k?",
        o: [
          [
            "low elements of arr are below the answer; the answer is the kth gap after skipping them",
            "Correct.",
          ],
          ["It's arr[low] + k", "Off when low = n."],
          ["Coincidence", "It's provable."],
        ],
        a: 0,
      },
      {
        q: "arr = [1,2,3,4], k = 2. Answer?",
        o: [
          ["6", "low = 4, 4 + 2 = 6."],
          ["5", "That's the 1st missing."],
          ["2", "2 is present."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "answer",
      lo: 0,
      hi: 4,
      goal: "min",
      pred: (i) => (km[i] ?? 0) - (i + 1) >= 5,
      describe: (i) => `missing before arr[${i}] = ${km[i]} is ${(km[i] ?? 0) - (i + 1)}`,
      caption: "arr = [2,3,4,7,11], k = 5: first index with ≥ 5 missing (answer = index + k)",
    },
  },
  {
    slug: "smallest-divisor-threshold",
    title: "Find the Smallest Divisor Given a Threshold",
    difficulty: "Medium",
    pattern: "monotonic",
    source: "LeetCode 1283",
    statement:
      "Given nums and threshold, choose a positive integer divisor d. Divide every element by d, rounding up, and sum the results. Return the smallest d such that the sum ≤ threshold.",
    constraints: ["1 ≤ nums.length ≤ 5·10⁴", "1 ≤ nums[i] ≤ 10⁶", "nums.length ≤ threshold ≤ 10⁶"],
    examples: [
      {
        input: "nums = [1,2,5,9], threshold = 6",
        output: "5",
        explain: "d = 5 → 1+1+1+2 = 5 ≤ 6; d = 4 → 1+1+2+3 = 7.",
      },
    ],
    understand: {
      given: "Numbers and a limit.",
      find: "The smallest divisor that keeps the rounded-up sum within the limit.",
      output: "That divisor.",
      why: "Bigger d → smaller sum. So 'sum ≤ threshold' is false…false, true…true as d grows: binary search on d.",
      analogy: "Choosing the smallest box size so the total number of boxes fits in your van.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "We search over possible answers d, using a monotonic feasibility check.",
    },
    think: [
      {
        q: "What's the search range for d?",
        o: [
          ["1 to max(nums)", "At d = max every term is 1, giving sum = n ≤ threshold."],
          ["1 to sum(nums)", "Works but larger than needed."],
          ["min(nums) to max(nums)", "The answer can be below min(nums)."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Don't search the array — search the answer d.",
      "low = 1, high = max(nums). If sum(ceil(x/d)) ≤ threshold, ans = d and go left; else go right.",
    ],
    approaches: [
      brute(
        "Try d = 1, 2, 3 … and compute the sum each time.",
        "O(max · n)",
        "Up to 10⁶ × 5·10⁴ — too slow.",
      ),
      {
        name: "Optimal: binary search on answer",
        intuition: "Feasibility is monotonic in d.",
        steps: [
          "low = 1, high = max.",
          "feasible(mid) → ans = mid, high = mid − 1.",
          "Else low = mid + 1.",
        ],
        time: "O(n log max)",
        space: "O(1)",
        verdict: "~20 checks instead of a million.",
      },
    ],
    loop: "<=",
    cpp: `int smallestDivisor(vector<int>& nums, int threshold) {
    int low = 1, high = *max_element(nums.begin(), nums.end()), ans = high;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        long long sum = 0;
        for (int x : nums) sum += (x + mid - 1) / mid;   // ceil(x / mid) with integers
        if (sum <= threshold) { ans = mid; high = mid - 1; } // works: try smaller
        else low = mid + 1;                               // too big a sum: need bigger d
    }
    return ans;
}`,
    py: `def smallest_divisor(nums, threshold):
    low, high = 1, max(nums)
    ans = high
    while low <= high:
        mid = (low + high) // 2
        s = sum((x + mid - 1) // mid for x in nums)
        if s <= threshold:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans`,
    complexity: "log₂(max) ≈ 20 iterations, each O(n): O(n log max). O(1) space.",
    edge: [
      "threshold = n → answer is max(nums)",
      "Use integer ceil (x + d − 1) / d, not floating point",
      "Sum can exceed int: use long long",
    ],
    assess: [
      {
        q: "Why is the feasibility check monotonic?",
        o: [
          ["Increasing d never increases any ceil(x/d)", "Correct."],
          ["Because nums is sorted", "nums isn't sorted."],
          ["It isn't", "It is."],
        ],
        a: 0,
      },
      {
        q: "ceil(7/3) using integers?",
        o: [
          ["(7 + 3 − 1) / 3 = 3", "Yes."],
          ["7 / 3 = 2", "That's floor."],
          ["(7 + 3) / 3 = 3", "Fails for exact multiples like 6/3."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "answer",
      lo: 1,
      hi: 9,
      goal: "min",
      pred: (d) => sumDiv(d) <= 6,
      describe: (d) => `sum of ceil(x/${d}) = ${sumDiv(d)} vs threshold 6`,
      caption: "nums = [1,2,5,9], threshold = 6",
    },
  },
  {
    slug: "koko-eating-bananas",
    title: "Koko Eating Bananas",
    difficulty: "Medium",
    pattern: "answer",
    source: "LeetCode 875",
    statement:
      "There are n piles of bananas. Koko eats at speed k bananas/hour, one pile at a time (if a pile has fewer than k she finishes it and waits the rest of the hour). Return the minimum k so she finishes all piles within h hours.",
    constraints: ["1 ≤ piles.length ≤ 10⁴", "piles.length ≤ h ≤ 10⁹", "1 ≤ piles[i] ≤ 10⁹"],
    examples: [
      { input: "piles = [3,6,7,11], h = 8", output: "4" },
      { input: "piles = [30,11,23,4,20], h = 5", output: "30" },
    ],
    understand: {
      given: "Pile sizes and an hour limit.",
      find: "The slowest speed that still finishes in time.",
      output: "That speed k.",
      why: "Faster speed → fewer hours. 'Finishes within h' is false for small k and true for large k: binary search on k.",
      analogy:
        "Choosing the slowest reading speed that still finishes all chapters before the exam.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Binary search on the answer k with check hours(k) ≤ h.",
    },
    think: [
      {
        q: "How many hours does a pile of 7 take at speed 3?",
        o: [
          ["3", "ceil(7/3) = 3."],
          ["2", "She can't eat from two piles in one hour; remainder needs a full hour."],
          ["2.33", "Hours are whole."],
        ],
        a: 0,
      },
      {
        q: "What is the largest speed you ever need to try?",
        o: [
          ["max(piles)", "At that speed every pile takes one hour, which fits since h ≥ n."],
          ["sum(piles)", "Larger than necessary."],
          ["h", "Unrelated to the answer range."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Search over speeds, not over piles.",
      "low = 1, high = max(piles). hours(k) = Σ ceil(p/k). If hours(mid) ≤ h → ans = mid, high = mid − 1; else low = mid + 1.",
    ],
    approaches: [
      brute("Try k = 1, 2, … until hours(k) ≤ h.", "O(max · n)", "max can be 10⁹ — far too slow."),
      {
        name: "Optimal: binary search on answer",
        intuition: "hours(k) only decreases as k grows.",
        steps: [
          "low = 1, high = max(piles).",
          "hours(mid) ≤ h → ans = mid, go left.",
          "Else go right.",
        ],
        time: "O(n log max)",
        space: "O(1)",
        verdict: "About 30 checks of O(n) each.",
      },
    ],
    loop: "<=",
    cpp: `long long hoursNeeded(vector<int>& piles, int k) {
    long long h = 0;
    for (int p : piles) h += (p + (long long)k - 1) / k;  // ceil(p / k)
    return h;
}
int minEatingSpeed(vector<int>& piles, int h) {
    int low = 1, high = *max_element(piles.begin(), piles.end()), ans = high;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (hoursNeeded(piles, mid) <= h) { ans = mid; high = mid - 1; } // fast enough
        else low = mid + 1;                                              // too slow
    }
    return ans;
}`,
    py: `def min_eating_speed(piles, h):
    low, high = 1, max(piles)
    ans = high
    while low <= high:
        mid = (low + high) // 2
        hours = sum((p + mid - 1) // mid for p in piles)
        if hours <= h:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans`,
    complexity: "O(n · log(max pile)) time, O(1) space. Brute force is O(n · max).",
    edge: [
      "h == n → answer is max(piles)",
      "Hours sum can exceed 32-bit: use long long",
      "Single pile",
    ],
    assess: [
      {
        q: "piles = [3,6,7,11], k = 4. Total hours?",
        o: [
          ["8", "1 + 2 + 2 + 3 = 8."],
          ["7", "11/4 rounds up to 3."],
          ["6", "Each pile rounds up."],
        ],
        a: 0,
      },
      {
        q: "hours(mid) ≤ h. Why go left?",
        o: [
          ["mid works; a slower speed might also work and we want the minimum", "Correct."],
          ["mid is too slow", "It's fast enough."],
          ["To avoid overflow", "No."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "answer",
      lo: 1,
      hi: 11,
      goal: "min",
      pred: (k) => hoursAt(k) <= 8,
      describe: (k) => `hours = ${hoursAt(k)} vs h = 8`,
      caption: "piles = [3,6,7,11], h = 8",
    },
  },
  {
    slug: "ship-packages-d-days",
    title: "Capacity to Ship Packages Within D Days",
    difficulty: "Medium",
    pattern: "answer",
    source: "LeetCode 1011",
    statement:
      "Packages with given weights must be shipped in order within days days. Each day you load packages in order up to the ship's capacity. Return the minimum capacity that ships all packages in time.",
    constraints: ["1 ≤ days ≤ weights.length ≤ 5·10⁴", "1 ≤ weights[i] ≤ 500"],
    examples: [
      { input: "weights = [1,2,3,4,5,6,7,8,9,10], days = 5", output: "15" },
      { input: "weights = [3,2,2,4,1,4], days = 3", output: "6" },
    ],
    understand: {
      given: "Ordered package weights and a day limit.",
      find: "The smallest ship capacity that works.",
      output: "That capacity.",
      why: "Bigger capacity → fewer days (never more). Binary search on capacity between max(weight) and sum(weights).",
      analogy: "Picking the smallest truck that can do all deliveries within the week.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Minimise capacity subject to a monotonic greedy check.",
    },
    think: [
      {
        q: "Why must low start at max(weights), not 1?",
        o: [
          ["A ship smaller than the heaviest package can never carry it", "Correct."],
          ["To make the loop faster", "It's about validity."],
          ["low can be 1", "Then the check must handle impossibility."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Given a capacity, count days greedily: fill until the next package doesn't fit.",
      "low = max(w), high = sum(w). daysNeeded(mid) ≤ days → ans = mid, high = mid − 1; else low = mid + 1.",
    ],
    approaches: [
      brute("Try every capacity from max to sum.", "O(n · (sum − max))", "Too slow for big sums."),
      {
        name: "Optimal",
        intuition: "Binary search capacity with a greedy day counter.",
        steps: ["Range [max, sum].", "Greedy count days.", "Shrink toward the minimum feasible."],
        time: "O(n log(sum))",
        space: "O(1)",
        verdict: "Standard 'minimise the maximum load' template.",
      },
    ],
    loop: "<=",
    cpp: `int daysNeeded(vector<int>& w, int cap) {
    int days = 1, load = 0;
    for (int x : w) {
        if (load + x > cap) { days++; load = 0; }  // start a new day
        load += x;
    }
    return days;
}
int shipWithinDays(vector<int>& weights, int days) {
    int low = *max_element(weights.begin(), weights.end());
    int high = accumulate(weights.begin(), weights.end(), 0), ans = high;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (daysNeeded(weights, mid) <= days) { ans = mid; high = mid - 1; }
        else low = mid + 1;
    }
    return ans;
}`,
    py: `def ship_within_days(weights, days):
    def days_needed(cap):
        d, load = 1, 0
        for x in weights:
            if load + x > cap:
                d, load = d + 1, 0
            load += x
        return d
    low, high = max(weights), sum(weights)
    ans = high
    while low <= high:
        mid = (low + high) // 2
        if days_needed(mid) <= days:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans`,
    complexity: "O(n · log(sum)) time, O(1) space.",
    edge: ["days = 1 → sum", "days = n → max", "Order must be preserved (no sorting!)"],
    assess: [
      {
        q: "Is greedy loading optimal for a fixed capacity?",
        o: [
          ["Yes — loading as much as possible each day never increases total days", "Correct."],
          ["No, we need DP", "Not for a feasibility check."],
          ["Only if sorted", "Order is fixed anyway."],
        ],
        a: 0,
      },
      {
        q: "weights = [3,2,2,4,1,4], cap = 6. Days?",
        o: [
          ["3", "[3,2] [2,4] [1,4]."],
          ["2", "Can't fit 16 into 2 × 6."],
          ["4", "Greedy does it in 3."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "answer",
      lo: 10,
      hi: 55,
      goal: "min",
      pred: (c) => daysFor(c) <= 5,
      describe: (c) => `days needed = ${daysFor(c)} vs 5`,
      caption: "weights = 1..10, days = 5",
    },
  },
  {
    slug: "aggressive-cows",
    title: "Aggressive Cows",
    difficulty: "Medium",
    pattern: "answer",
    source: "SPOJ AGGRCOW / GeeksforGeeks",
    statement:
      "Given n stall positions and k cows, place the cows in stalls so that the minimum distance between any two cows is as large as possible. Return that largest minimum distance.",
    constraints: ["2 ≤ n ≤ 10⁵", "2 ≤ k ≤ n", "0 ≤ stalls[i] ≤ 10⁹"],
    examples: [
      {
        input: "stalls = [1,2,4,8,9], k = 3",
        output: "3",
        explain: "Cows at 1, 4, 8 (or 1, 4, 9).",
      },
      { input: "stalls = [10,1,2,7,5], k = 3", output: "4" },
    ],
    understand: {
      given: "Stall positions and number of cows.",
      find: "The biggest possible 'closest gap' between cows.",
      output: "That distance.",
      why: "If cows can be placed with gap ≥ d, they can also be placed with any smaller gap. So feasible(d) is true…true, false…false: find the LAST true.",
      analogy: "Seating rivals at a long table as far apart as possible.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Maximise the minimum → binary search on distance, last true.",
    },
    think: [
      {
        q: "First step before anything else?",
        o: [
          ["Sort the stalls", "Greedy placement needs positions in order."],
          ["Binary search the stalls", "Stalls aren't the search space."],
          ["Compute all pairwise distances", "That's O(n²)."],
        ],
        a: 0,
      },
      {
        q: "feasible(d) is true. Where do you search next?",
        o: [
          ["Larger d (low = mid + 1)", "We want the maximum feasible d."],
          ["Smaller d", "We already know a smaller one works."],
          ["Stop", "A larger d might work too."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Guess a distance d. Can you place k cows with every gap ≥ d? Greedy: put a cow in the first stall, then the next stall that's at least d away, and so on.",
      "Sort stalls. low = 1, high = last − first. If greedy places ≥ k cows: ans = mid, low = mid + 1; else high = mid − 1.",
    ],
    approaches: [
      brute(
        "Try every d from 1 upward and stop when greedy fails.",
        "O(n · range)",
        "Range can be 10⁹.",
      ),
      {
        name: "Optimal: binary search on answer",
        intuition: "Last feasible distance.",
        steps: ["Sort.", "Range [1, max − min].", "Greedy check, move toward larger feasible d."],
        time: "O(n log n + n log range)",
        space: "O(1)",
        verdict: "The canonical 'maximise the minimum' problem.",
      },
    ],
    loop: "<=",
    cpp: `bool canPlace(vector<int>& s, int k, int d) {
    int count = 1, last = s[0];             // first cow in the first stall
    for (int i = 1; i < (int)s.size(); i++) {
        if (s[i] - last >= d) { count++; last = s[i]; } // far enough: place a cow
        if (count >= k) return true;
    }
    return false;
}
int aggressiveCows(vector<int>& stalls, int k) {
    sort(stalls.begin(), stalls.end());
    int low = 1, high = stalls.back() - stalls.front(), ans = 0;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (canPlace(stalls, k, mid)) { ans = mid; low = mid + 1; } // works: try bigger
        else high = mid - 1;                                        // too far apart
    }
    return ans;
}`,
    py: `def aggressive_cows(stalls, k):
    stalls.sort()
    def can_place(d):
        count, last = 1, stalls[0]
        for s in stalls[1:]:
            if s - last >= d:
                count, last = count + 1, s
                if count >= k:
                    return True
        return count >= k
    low, high, ans = 1, stalls[-1] - stalls[0], 0
    while low <= high:
        mid = (low + high) // 2
        if can_place(mid):
            ans, low = mid, mid + 1
        else:
            high = mid - 1
    return ans`,
    complexity:
      "Sorting O(n log n) + O(n) check × log(range) iterations. Space O(1) (beyond sort).",
    edge: ["k = 2 → max − min", "k = n → minimum adjacent gap", "Duplicated stall positions"],
    assess: [
      {
        q: "This is 'last true' because…",
        o: [
          ["We want the maximum distance that is still feasible", "Correct."],
          ["Stalls are sorted", "Sorting is for the greedy check."],
          ["k is fixed", "Not the reason."],
        ],
        a: 0,
      },
      {
        q: "stalls = [1,2,4,8,9], k = 3, d = 4. Feasible?",
        o: [
          ["No", "Cows at 1 and 8 only (4−1 = 3 < 4)."],
          ["Yes", "Only 2 cows fit."],
          ["Depends on order", "Sorted greedy is deterministic."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "answer",
      lo: 1,
      hi: 8,
      goal: "max",
      pred: (d) => cowsFit(d) >= 3,
      describe: (d) => `greedy places ${cowsFit(d)} cows with gap ≥ ${d}`,
      caption: "stalls = [1,2,4,8,9], k = 3",
    },
  },
  {
    slug: "book-allocation",
    title: "Book Allocation (Allocate Minimum Number of Pages)",
    difficulty: "Medium",
    pattern: "answer",
    source: "GeeksforGeeks",
    statement:
      "Given n books with pages[i] pages and m students, allocate contiguous books to each student (each student gets at least one book, every book is allocated). Minimise the maximum pages any student gets. Return -1 if m > n.",
    constraints: ["1 ≤ n, m ≤ 10⁵", "1 ≤ pages[i] ≤ 10⁶"],
    examples: [
      {
        input: "pages = [12,34,67,90], m = 2",
        output: "113",
        explain: "[12,34,67] | [90] → max 113.",
      },
      { input: "pages = [15,17,20], m = 5", output: "-1" },
    ],
    understand: {
      given: "Book sizes in order and number of students.",
      find: "The smallest possible 'heaviest load'.",
      output: "That page count.",
      why: "If a limit L works (students needed ≤ m), any bigger limit works too. Binary search the limit between max(pages) and sum(pages).",
      analogy:
        "Splitting a reading list among friends so that the busiest friend reads as little as possible.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Minimise the maximum — binary search on answer (same as ship packages and split array).",
    },
    think: [
      {
        q: "With limit L, how do you count students needed?",
        o: [
          ["Greedily give books to a student until the next one would exceed L", "Yes."],
          ["Divide sum by L", "Ignores contiguity."],
          ["Sort books and pair them", "Order must be kept."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Guess the maximum pages a student may read, and count students greedily.",
      "low = max, high = sum. students(mid) ≤ m → ans = mid, high = mid − 1; else low = mid + 1. Check m > n first.",
    ],
    approaches: [
      brute("Try every limit from max to sum.", "O(n · sum)", "Too slow."),
      {
        name: "Optimal",
        intuition: "Minimise the maximum with a greedy check.",
        steps: ["m > n → −1.", "Binary search [max, sum].", "Greedy student count."],
        time: "O(n log sum)",
        space: "O(1)",
        verdict: "Template shared with ship packages, painters and split array.",
      },
    ],
    loop: "<=",
    cpp: `int studentsNeeded(vector<int>& pages, long long limit) {
    int students = 1; long long cur = 0;
    for (int p : pages) {
        if (cur + p > limit) { students++; cur = 0; }  // next student starts
        cur += p;
    }
    return students;
}
long long findPages(vector<int>& pages, int m) {
    if (m > (int)pages.size()) return -1;          // someone would get no book
    long long low = *max_element(pages.begin(), pages.end());
    long long high = accumulate(pages.begin(), pages.end(), 0LL), ans = high;
    while (low <= high) {
        long long mid = low + (high - low) / 2;
        if (studentsNeeded(pages, mid) <= m) { ans = mid; high = mid - 1; }
        else low = mid + 1;
    }
    return ans;
}`,
    py: `def find_pages(pages, m):
    if m > len(pages):
        return -1
    def students(limit):
        s, cur = 1, 0
        for p in pages:
            if cur + p > limit:
                s, cur = s + 1, 0
            cur += p
        return s
    low, high = max(pages), sum(pages)
    ans = high
    while low <= high:
        mid = (low + high) // 2
        if students(mid) <= m:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans`,
    complexity: "O(n log(sum)) time, O(1) space.",
    edge: ["m > n → −1", "m = n → max(pages)", "m = 1 → sum", "Sum may exceed 32-bit"],
    assess: [
      {
        q: "Why is 'students ≤ m' (not == m) the right check?",
        o: [
          [
            "If fewer students suffice, we can always split further to use exactly m",
            "Correct, since m ≤ n.",
          ],
          ["It's a shortcut that's sometimes wrong", "It's always right when m ≤ n."],
          ["Because sum is large", "Unrelated."],
        ],
        a: 0,
      },
      {
        q: "pages = [12,34,67,90], m = 2, limit = 100. Students?",
        o: [
          ["3", "[12,34] [67] [90]."],
          ["2", "67 + 90 > 100."],
          ["4", "Greedy groups 12 and 34."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "answer",
      lo: 90,
      hi: 203,
      goal: "min",
      pred: (l) => studentsFor(l) <= 2,
      describe: (l) => `students needed = ${studentsFor(l)} vs m = 2`,
      caption: "pages = [12,34,67,90], m = 2",
    },
  },
  {
    slug: "square-root",
    title: "Find Square Root Using Binary Search",
    difficulty: "Medium",
    pattern: "floating",
    source: "LeetCode 69",
    statement:
      "Given a non-negative integer x, return the square root of x rounded down. Don't use built-in pow or sqrt.",
    constraints: ["0 ≤ x ≤ 2³¹ − 1"],
    examples: [
      { input: "x = 4", output: "2" },
      { input: "x = 8", output: "2", explain: "√8 ≈ 2.83 → 2." },
    ],
    understand: {
      given: "A number x.",
      find: "The largest integer r with r² ≤ x.",
      output: "r.",
      why: "r² ≤ x is true for small r and false after √x: last true.",
      analogy: "The biggest square tile that fits in an area of x.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Binary search on answer over 0..x, last r with r² ≤ x.",
    },
    think: [
      {
        q: "Why compute mid * mid in 64-bit?",
        o: [
          ["mid² can exceed 2³¹ − 1", "Correct; or compare mid ≤ x / mid."],
          ["Python needs it", "Python has big ints."],
          ["It's faster", "No."],
        ],
        a: 0,
      },
    ],
    hints: ["Search r in [0, x].", "If mid² ≤ x: ans = mid, low = mid + 1; else high = mid − 1."],
    approaches: [
      brute("r = 0, 1, 2, … while (r+1)² ≤ x.", "O(√x)", "≈ 46,000 steps for max x."),
      {
        name: "Optimal",
        intuition: "Last true on r² ≤ x.",
        steps: ["Range [0, x].", "mid² ≤ x → go right.", "Else left."],
        time: "O(log x)",
        space: "O(1)",
        verdict: "≈ 31 steps.",
      },
    ],
    loop: "<=",
    cpp: `int mySqrt(int x) {
    long long low = 0, high = x, ans = 0;
    while (low <= high) {
        long long mid = low + (high - low) / 2;
        if (mid * mid <= x) { ans = mid; low = mid + 1; } // fits: try bigger
        else high = mid - 1;
    }
    return (int)ans;
}`,
    py: `def my_sqrt(x):
    low, high, ans = 0, x, 0
    while low <= high:
        mid = (low + high) // 2
        if mid * mid <= x:
            ans, low = mid, mid + 1
        else:
            high = mid - 1
    return ans`,
    complexity: "O(log x), O(1).",
    edge: ["x = 0, x = 1", "x = 2³¹ − 1 (overflow)"],
    assess: [
      {
        q: "x = 15. Answer?",
        o: [
          ["3", "3² = 9 ≤ 15 < 16."],
          ["4", "16 > 15."],
          ["3.87", "We round down to an integer."],
        ],
        a: 0,
      },
      {
        q: "How would you get 6 decimal places?",
        o: [
          [
            "Binary search on doubles for a fixed number of iterations (e.g. 100) or until high − low < 1e-7",
            "That's floating-point binary search.",
          ],
          ["Multiply by 10⁶ and round", "Possible, but not the general technique."],
          ["Impossible", "It's standard."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "answer",
      lo: 0,
      hi: 20,
      goal: "max",
      pred: (r) => r * r <= 20,
      describe: (r) => `${r}² = ${r * r} vs 20`,
      caption: "Integer √20",
    },
  },
  {
    slug: "nth-root",
    title: "Find Nth Root of a Number",
    difficulty: "Medium",
    pattern: "floating",
    source: "GeeksforGeeks",
    statement:
      "Given n and m, return the integer x such that xⁿ = m, or -1 if no integer root exists.",
    constraints: ["1 ≤ n ≤ 30", "1 ≤ m ≤ 10⁹"],
    examples: [
      { input: "n = 3, m = 27", output: "3" },
      { input: "n = 4, m = 69", output: "-1" },
    ],
    understand: {
      given: "A power n and a number m.",
      find: "An integer x with xⁿ = m.",
      output: "x or −1.",
      why: "xⁿ grows with x, so classic binary search over x in [1, m].",
      analogy: "Finding the side of a cube from its volume.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: true,
      boundary: false,
      onAnswer: true,
      why: "Exact-match search over the answer space.",
    },
    think: [
      {
        q: "Computing midⁿ can overflow. Best fix?",
        o: [
          ["Multiply step by step and stop early once the product exceeds m", "Correct."],
          ["Use pow() with doubles", "Precision errors for large values."],
          ["Use int", "Overflows immediately."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Search x in [1, m].",
      "Write power(mid, n, m) returning 1 if < m, 0 if == m, 2 if > m — break as soon as the product exceeds m.",
    ],
    approaches: [
      brute("Try x = 1, 2, … while xⁿ ≤ m.", "O(m^(1/n) · n)", "Fine for big n, slow for n = 1."),
      {
        name: "Optimal",
        intuition: "Classic search with overflow-safe power.",
        steps: ["Range [1, m].", "Compare midⁿ with m safely.", "Move pointers."],
        time: "O(n log m)",
        space: "O(1)",
        verdict: "Safe and fast.",
      },
    ],
    loop: "<=",
    cpp: `// 0: mid^n < m, 1: == m, 2: > m  (stops early to avoid overflow)
int cmpPow(long long mid, int n, long long m) {
    long long r = 1;
    for (int i = 0; i < n; i++) {
        r *= mid;
        if (r > m) return 2;
    }
    return r == m ? 1 : 0;
}
int nthRoot(int n, int m) {
    long long low = 1, high = m;
    while (low <= high) {
        long long mid = low + (high - low) / 2;
        int c = cmpPow(mid, n, m);
        if (c == 1) return (int)mid;
        if (c == 0) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
    py: `def nth_root(n, m):
    low, high = 1, m
    while low <= high:
        mid = (low + high) // 2
        p = mid ** n
        if p == m:
            return mid
        if p < m:
            low = mid + 1
        else:
            high = mid - 1
    return -1`,
    complexity: "log m iterations × O(n) power → O(n log m). O(1) space.",
    edge: ["m = 1 → 1", "n = 1 → m", "No exact root → −1"],
    assess: [
      {
        q: "n = 2, m = 26. Answer?",
        o: [
          ["-1", "5² = 25, 6² = 36."],
          ["5", "5² ≠ 26."],
          ["6", "36 ≠ 26."],
        ],
        a: 0,
      },
      {
        q: "Why break out when r > m inside the loop?",
        o: [
          ["Further multiplication could overflow and wrap", "Correct."],
          ["To save one multiplication", "It's about correctness."],
          ["Not needed", "It is for large n."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "answer",
      lo: 1,
      hi: 27,
      goal: "max",
      pred: (x) => x ** 3 <= 27,
      describe: (x) => `${x}³ = ${x ** 3} vs 27`,
      caption: "Cube root of 27 (last x with x³ ≤ 27, then check equality)",
    },
  },
  {
    slug: "minimum-days-bouquets",
    title: "Minimum Number of Days to Make m Bouquets",
    difficulty: "Medium",
    pattern: "monotonic",
    source: "LeetCode 1482",
    statement:
      "bloomDay[i] is the day flower i blooms. A bouquet needs k adjacent bloomed flowers. Return the minimum day on which you can make m bouquets, or -1 if impossible.",
    constraints: ["1 ≤ n ≤ 10⁵", "1 ≤ bloomDay[i] ≤ 10⁹", "1 ≤ m, k ≤ 10⁶"],
    examples: [
      { input: "bloomDay = [1,10,3,10,2], m = 3, k = 1", output: "3" },
      { input: "bloomDay = [1,10,3,10,2], m = 3, k = 2", output: "-1" },
    ],
    understand: {
      given: "Bloom days, bouquets wanted, flowers per bouquet.",
      find: "The earliest day it's possible.",
      output: "That day or −1.",
      why: "Waiting longer only makes more flowers bloom: feasible(day) is monotonic.",
      analogy: "The earliest date you can throw a party once enough friends are back from holiday.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "First day where bouquets(day) ≥ m.",
    },
    think: [
      {
        q: "When is it impossible regardless of day?",
        o: [
          ["When m · k > n", "Not enough flowers in total."],
          ["When k > m", "Unrelated."],
          ["Never", "It can be."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Check a given day: scan and count runs of bloomed flowers.",
      "low = min(bloom), high = max(bloom). bouquets(mid) ≥ m → ans = mid, go left. Use long long for m·k.",
    ],
    approaches: [
      brute("Try every distinct day in increasing order.", "O(n²)", "Too slow."),
      {
        name: "Optimal",
        intuition: "First feasible day.",
        steps: ["m·k > n → −1.", "Range [min, max].", "Count consecutive bloomed runs."],
        time: "O(n log max)",
        space: "O(1)",
        verdict: "Monotonic predicate over days.",
      },
    ],
    loop: "<=",
    cpp: `int bouquets(vector<int>& b, int day, int k) {
    int made = 0, run = 0;
    for (int x : b) {
        if (x <= day) { if (++run == k) { made++; run = 0; } } // bloomed: extend run
        else run = 0;                                           // gap breaks adjacency
    }
    return made;
}
int minDays(vector<int>& bloomDay, int m, int k) {
    if ((long long)m * k > bloomDay.size()) return -1;
    int low = *min_element(bloomDay.begin(), bloomDay.end());
    int high = *max_element(bloomDay.begin(), bloomDay.end()), ans = -1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (bouquets(bloomDay, mid, k) >= m) { ans = mid; high = mid - 1; }
        else low = mid + 1;
    }
    return ans;
}`,
    py: `def min_days(bloom, m, k):
    if m * k > len(bloom):
        return -1
    def bouquets(day):
        made = run = 0
        for x in bloom:
            if x <= day:
                run += 1
                if run == k:
                    made, run = made + 1, 0
            else:
                run = 0
        return made
    low, high, ans = min(bloom), max(bloom), -1
    while low <= high:
        mid = (low + high) // 2
        if bouquets(mid) >= m:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans`,
    complexity: "O(n log(max day)), O(1).",
    edge: ["m·k > n → −1", "m·k overflows 32-bit", "k = 1"],
    assess: [
      {
        q: "bloom = [1,10,3,10,2], k = 1, day = 3. Bouquets?",
        o: [
          ["3", "Flowers with day ≤ 3: 1, 3, 2."],
          ["2", "There are three."],
          ["5", "Two bloom on day 10."],
        ],
        a: 0,
      },
      {
        q: "Why reset run to 0 on an unbloomed flower?",
        o: [
          ["Bouquets need adjacent flowers", "Correct."],
          ["To save memory", "No."],
          ["It's optional", "It's required."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "answer",
      lo: 1,
      hi: 10,
      goal: "min",
      pred: (d) => bouquetsBy(d) >= 3,
      describe: (d) => `bouquets by day ${d} = ${bouquetsBy(d)} vs m = 3`,
      caption: "bloomDay = [1,10,3,10,2], m = 3, k = 1",
    },
  },
  {
    slug: "search-2d-matrix",
    title: "Search a 2D Matrix",
    difficulty: "Medium",
    pattern: "matrix",
    source: "LeetCode 74",
    statement:
      "Each row of an m×n matrix is sorted, and the first element of each row is greater than the last of the previous row. Return true if target is in the matrix.",
    constraints: ["1 ≤ m, n ≤ 100", "-10⁴ ≤ values ≤ 10⁴"],
    examples: [
      { input: "matrix = [[1,3,5,7],[10,11,16,20],[23,30,34,60]], target = 3", output: "true" },
      { input: "same matrix, target = 13", output: "false" },
    ],
    understand: {
      given: "A grid that reads like one long sorted list row by row.",
      find: "Whether target is present.",
      output: "true / false.",
      why: "Treat it as a virtual 1D array of length m·n: index i ↔ (i / n, i % n).",
      analogy: "A book's pages are sorted even though they're split into chapters.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: true,
      boundary: false,
      onAnswer: false,
      why: "Classic search on a flattened index.",
    },
    think: [
      {
        q: "Virtual index 6 in a matrix with n = 4 columns maps to…",
        o: [
          ["row 1, column 2", "6 / 4 = 1, 6 % 4 = 2."],
          ["row 2, column 1", "Swapped."],
          ["row 1, column 3", "6 % 4 = 2."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Pretend the matrix is one sorted array.",
      "low = 0, high = m·n − 1; value at mid = matrix[mid / n][mid % n].",
    ],
    approaches: [
      brute("Check every cell.", "O(m·n)", "Ignores order."),
      {
        name: "Better: find row, then search it",
        intuition: "Two binary searches.",
        steps: ["Search the row whose range contains target.", "Search inside it."],
        time: "O(log m + log n)",
        space: "O(1)",
        verdict: "Same complexity, more code.",
      },
      {
        name: "Optimal: flattened search",
        intuition: "One search over m·n.",
        steps: ["Map mid to (row, col).", "Classic search."],
        time: "O(log(m·n))",
        space: "O(1)",
        verdict: "Simplest.",
      },
    ],
    loop: "<=",
    cpp: `bool searchMatrix(vector<vector<int>>& matrix, int target) {
    int m = matrix.size(), n = matrix[0].size();
    int low = 0, high = m * n - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        int v = matrix[mid / n][mid % n];   // virtual index → (row, col)
        if (v == target) return true;
        if (v < target) low = mid + 1;
        else high = mid - 1;
    }
    return false;
}`,
    py: `def search_matrix(matrix, target):
    m, n = len(matrix), len(matrix[0])
    low, high = 0, m * n - 1
    while low <= high:
        mid = (low + high) // 2
        v = matrix[mid // n][mid % n]
        if v == target:
            return True
        if v < target:
            low = mid + 1
        else:
            high = mid - 1
    return False`,
    complexity: "O(log(m·n)) time, O(1) space.",
    edge: ["1×1 matrix", "Single row / single column"],
    assess: [
      {
        q: "Would this work if rows were sorted but rows overlapped (LeetCode 240)?",
        o: [
          [
            "No — the flattened order isn't sorted then",
            "Right; that variant uses a staircase walk.",
          ],
          ["Yes", "Flattening needs global order."],
          ["Only for square matrices", "Shape doesn't matter."],
        ],
        a: 0,
      },
      {
        q: "Total comparisons for a 100×100 matrix, at most?",
        o: [
          ["14", "log₂(10000) ≈ 13.3."],
          ["100", "That's one row scan."],
          ["200", "No."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "classic",
      arr: [1, 3, 5, 7, 10, 11, 16, 20, 23, 30, 34, 60],
      target: 16,
      caption: "Flattened 3×4 matrix, target 16",
    },
  },
  {
    slug: "kth-element-two-sorted",
    title: "Kth Element of Two Sorted Arrays",
    difficulty: "Medium",
    pattern: "partition",
    source: "GeeksforGeeks",
    statement:
      "Given two sorted arrays a and b and k, return the kth smallest element (1-indexed) of their union.",
    constraints: ["1 ≤ |a|, |b| ≤ 10⁶", "1 ≤ k ≤ |a| + |b|"],
    examples: [
      {
        input: "a = [2,3,6,7,9], b = [1,4,8,10], k = 5",
        output: "6",
        explain: "Merged: 1,2,3,4,6,…",
      },
    ],
    understand: {
      given: "Two sorted lists and k.",
      find: "The kth smallest of all elements together.",
      output: "That value.",
      why: "Choose how many elements (cut) to take from a; the rest k − cut come from b. The cut is right when the left parts are all ≤ the right parts. Binary search the cut.",
      analogy: "Two queues sorted by height merging; who is kth without merging everybody?",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Partition-based binary search over the cut size.",
    },
    think: [
      {
        q: "We take cut1 from a and cut2 = k − cut1 from b. When is the partition valid?",
        o: [
          [
            "a[cut1−1] ≤ b[cut2] and b[cut2−1] ≤ a[cut1]",
            "Both left maxima are ≤ both right minima.",
          ],
          ["a[cut1] == b[cut2]", "Equality isn't required."],
          ["cut1 == cut2", "Sizes needn't match."],
        ],
        a: 0,
      },
    ],
    hints: [
      "You don't need to merge. Decide how many of the k elements come from a.",
      "Binary search cut1 in [max(0, k − |b|), min(k, |a|)]. If l1 > r2 move left; if l2 > r1 move right; else answer = max(l1, l2).",
    ],
    approaches: [
      brute("Merge with two pointers until k elements are taken.", "O(k)", "Linear."),
      {
        name: "Optimal: partition binary search",
        intuition: "Search the split point on the smaller array.",
        steps: [
          "Ensure |a| ≤ |b|.",
          "Binary search cut1 in the valid range.",
          "Use ±∞ beyond the ends.",
          "Answer max(l1, l2).",
        ],
        time: "O(log min(|a|, |b|))",
        space: "O(1)",
        verdict: "Basis for the median of two sorted arrays.",
      },
    ],
    loop: "<=",
    cpp: `int kthElement(vector<int>& a, vector<int>& b, int k) {
    if (a.size() > b.size()) return kthElement(b, a, k);  // search the smaller array
    int n1 = a.size(), n2 = b.size();
    int low = max(0, k - n2), high = min(k, n1);
    while (low <= high) {
        int c1 = low + (high - low) / 2, c2 = k - c1;     // take c1 from a, c2 from b
        int l1 = c1 > 0 ? a[c1 - 1] : INT_MIN;
        int l2 = c2 > 0 ? b[c2 - 1] : INT_MIN;
        int r1 = c1 < n1 ? a[c1] : INT_MAX;
        int r2 = c2 < n2 ? b[c2] : INT_MAX;
        if (l1 <= r2 && l2 <= r1) return max(l1, l2);    // valid partition
        if (l1 > r2) high = c1 - 1;                       // took too many from a
        else low = c1 + 1;                                // took too few from a
    }
    return -1;
}`,
    py: `def kth_element(a, b, k):
    if len(a) > len(b):
        return kth_element(b, a, k)
    n1, n2 = len(a), len(b)
    low, high = max(0, k - n2), min(k, n1)
    INF = float("inf")
    while low <= high:
        c1 = (low + high) // 2
        c2 = k - c1
        l1 = a[c1 - 1] if c1 > 0 else -INF
        l2 = b[c2 - 1] if c2 > 0 else -INF
        r1 = a[c1] if c1 < n1 else INF
        r2 = b[c2] if c2 < n2 else INF
        if l1 <= r2 and l2 <= r1:
            return max(l1, l2)
        if l1 > r2:
            high = c1 - 1
        else:
            low = c1 + 1`,
    complexity: "O(log min(n1, n2)) time, O(1) space; merging is O(k).",
    edge: ["k = 1", "k = n1 + n2", "One array much smaller", "Cuts at 0 or full length use ±∞"],
    assess: [
      {
        q: "Why is low = max(0, k − n2)?",
        o: [
          ["b can supply at most n2 elements, so at least k − n2 come from a", "Correct."],
          ["To avoid negative k", "That's part of it, but not the reason."],
          ["Arbitrary", "Wrong bounds cause out-of-range cuts."],
        ],
        a: 0,
      },
      {
        q: "l1 > r2 means…",
        o: [
          ["We took too many from a: move high left", "Yes."],
          ["Too few from a", "That's l2 > r1."],
          ["Valid partition", "Not valid."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "text",
      caption: "a = [2,3,6,7,9], b = [1,4,8,10], k = 5",
      steps: [
        "|a| = 5 > |b| = 4, so swap: search on a = [1,4,8,10], b = [2,3,6,7,9]. Range for cut1: [max(0, 5−5), min(5, 4)] = [0, 4].",
        "cut1 = 2, cut2 = 3. l1 = 4, r1 = 8; l2 = 6, r2 = 7. Check l1 ≤ r2 (4 ≤ 7 ✓) and l2 ≤ r1 (6 ≤ 8 ✓).",
        "Valid partition. Left side = {1,4} ∪ {2,3,6}. Answer = max(l1, l2) = max(4, 6) = 6.",
      ],
    },
  },
  {
    slug: "row-with-max-ones",
    title: "Row with Maximum 1s",
    difficulty: "Medium",
    pattern: "matrix",
    source: "GeeksforGeeks",
    statement:
      "Given a binary matrix where each row is sorted (0s then 1s), return the index of the first row with the maximum number of 1s, or -1 if there are no 1s.",
    constraints: ["1 ≤ n, m ≤ 10³"],
    examples: [{ input: "[[0,1,1,1],[0,0,1,1],[1,1,1,1],[0,0,0,0]]", output: "2" }],
    understand: {
      given: "Rows of 0s then 1s.",
      find: "Which row has the most 1s.",
      output: "Row index.",
      why: "In each row, count of 1s = m − (index of first 1). Each first-1 is a lower-bound search.",
      analogy: "Which shelf has the most books, when all books are pushed to the right.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "Lower bound of 1 in each row.",
    },
    think: [
      {
        q: "First 1 in a row of length 4 is at index 1. Count of 1s?",
        o: [
          ["3", "4 − 1 = 3."],
          ["1", "That's the index."],
          ["2", "Off by one."],
        ],
        a: 0,
      },
    ],
    hints: [
      "Count 1s per row via the first 1.",
      "ones = m − lowerBound(row, 1). Track the maximum (strictly greater to keep the first row on ties).",
    ],
    approaches: [
      brute("Count 1s in every row.", "O(n·m)", "Ignores sorted rows."),
      {
        name: "Better: binary search each row",
        intuition: "Lower bound per row.",
        steps: ["For each row, first 1 via binary search.", "Track max."],
        time: "O(n log m)",
        space: "O(1)",
        verdict: "Uses the sorted rows.",
      },
      {
        name: "Alternative: staircase",
        intuition: "Start top-right, move left on 1, down on 0.",
        steps: ["Walk the staircase."],
        time: "O(n + m)",
        space: "O(1)",
        verdict: "Linear walk; not binary search but worth knowing.",
      },
    ],
    loop: "<=",
    cpp: `int rowWithMax1s(vector<vector<int>>& mat) {
    int n = mat.size(), m = mat[0].size(), best = 0, row = -1;
    for (int i = 0; i < n; i++) {
        int first = lower_bound(mat[i].begin(), mat[i].end(), 1) - mat[i].begin();
        int ones = m - first;                 // everything from 'first' on is 1
        if (ones > best) { best = ones; row = i; }  // strict > keeps the first row on ties
    }
    return row;
}`,
    py: `from bisect import bisect_left

def row_with_max_1s(mat):
    best, row = 0, -1
    for i, r in enumerate(mat):
        ones = len(r) - bisect_left(r, 1)
        if ones > best:
            best, row = ones, i
    return row`,
    complexity: "n rows × O(log m) = O(n log m). O(1) space.",
    edge: ["No 1s → −1", "Ties → first row"],
    assess: [
      {
        q: "Why '>' and not '≥' when updating?",
        o: [
          ["To return the first row on ties", "Correct."],
          ["To avoid overflow", "No."],
          ["No difference", "Ties would pick the last row."],
        ],
        a: 0,
      },
      {
        q: "lowerBound(row, 1) on [0,0,0] returns…",
        o: [
          ["3", "n, no 1s."],
          ["-1", "Lower bound returns n."],
          ["0", "Row has no 1."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "lower",
      arr: [0, 0, 1, 1],
      target: 1,
      caption: "First 1 in row [0,0,1,1]",
    },
  },
  {
    slug: "nearly-sorted-search",
    title: "Search in a Nearly Sorted Array",
    difficulty: "Medium",
    pattern: "nearly",
    source: "GeeksforGeeks",
    statement:
      "An array was sorted, but each element may have moved by at most one position (to i−1 or i+1). Find the index of target or return -1.",
    constraints: ["1 ≤ n ≤ 10⁵", "Distinct values"],
    examples: [
      { input: "arr = [10,3,40,20,50,80,70], target = 40", output: "2" },
      { input: "arr = [10,3,40,20,50,80,70], target = 90", output: "-1" },
    ],
    understand: {
      given: "An almost-sorted list.",
      find: "Where target is.",
      output: "Its index or −1.",
      why: "The target, if present near mid, is at mid−1, mid or mid+1. Check those three; otherwise mid's value still tells us the side, and we can skip two positions.",
      analogy: "A shelf where some books swapped with their neighbour.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: true,
      boundary: false,
      onAnswer: false,
      why: "Classic search with a 3-cell check.",
    },
    think: [
      {
        q: "Why can we move low = mid + 2 (not mid + 1)?",
        o: [
          ["mid + 1 was already checked", "Correct."],
          ["To go faster", "It's safe only because it was checked."],
          ["We can't", "We can."],
        ],
        a: 0,
      },
    ],
    hints: [
      "The element that belongs at mid could be at mid−1 or mid+1.",
      "Check arr[mid−1], arr[mid], arr[mid+1] (within bounds). Then if arr[mid] < target: low = mid + 2, else high = mid − 2.",
    ],
    approaches: [
      brute("Linear scan.", "O(n)", "Simple."),
      {
        name: "Optimal",
        intuition: "Three-cell probe + halving.",
        steps: ["Check mid−1, mid, mid+1.", "Skip two in the right direction."],
        time: "O(log n)",
        space: "O(1)",
        verdict: "Constant extra work per step.",
      },
    ],
    loop: "<=",
    cpp: `int nearlySorted(vector<int>& arr, int target) {
    int low = 0, high = arr.size() - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (mid - 1 >= low && arr[mid - 1] == target) return mid - 1;
        if (mid + 1 <= high && arr[mid + 1] == target) return mid + 1;
        if (arr[mid] < target) low = mid + 2;   // mid+1 already checked
        else high = mid - 2;                    // mid-1 already checked
    }
    return -1;
}`,
    py: `def nearly_sorted(arr, target):
    low, high = 0, len(arr) - 1
    while low <= high:
        mid = (low + high) // 2
        if arr[mid] == target:
            return mid
        if mid - 1 >= low and arr[mid - 1] == target:
            return mid - 1
        if mid + 1 <= high and arr[mid + 1] == target:
            return mid + 1
        if arr[mid] < target:
            low = mid + 2
        else:
            high = mid - 2
    return -1`,
    complexity: "O(log n) with 3 comparisons per step. O(1) space.",
    edge: ["Bounds checks for mid ± 1", "Target at index 0 or n − 1"],
    assess: [
      {
        q: "Why check mid−1 ≥ low before reading it?",
        o: [
          ["mid−1 might be outside the search window (or the array)", "Correct."],
          ["Style", "It prevents errors."],
          ["Not needed", "Needed at the edges."],
        ],
        a: 0,
      },
      {
        q: "Time complexity?",
        o: [
          ["O(log n)", "Constant work per halving."],
          ["O(n)", "No."],
          ["O(3 log n) which is different", "Constants are dropped."],
        ],
        a: 0,
      },
    ],
    dryRun: {
      type: "array",
      mode: "nearly",
      arr: [10, 3, 40, 20, 50, 80, 70],
      target: 40,
      caption: "Find 40",
    },
  },
];
