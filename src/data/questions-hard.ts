import type { Question } from "./types";

const kmat = [
  [1, 5, 9],
  [10, 11, 13],
  [12, 13, 15],
];
const countLE = (x: number) => kmat.flat().filter((v) => v <= x).length;
const split = [7, 2, 5, 10, 8];
const parts = (cap: number) => {
  let p = 1,
    cur = 0;
  for (const x of split) {
    if (x > cap) return Infinity;
    if (cur + x > cap) {
      p++;
      cur = 0;
    }
    cur += x;
  }
  return p;
};
const bat = [3, 3, 3];
const canRun = (t: number, n = 2) => bat.reduce((s, b) => s + Math.min(b, t), 0) >= t * n;
const mult = (x: number, m = 3, n = 3) => {
  let c = 0;
  for (let i = 1; i <= m; i++) c += Math.min(Math.floor(x / i), n);
  return c;
};
const rowsM = [
  [1, 3, 5],
  [2, 6, 9],
  [3, 6, 9],
];
const rowLE = (x: number) => rowsM.flat().filter((v) => v <= x).length;
const dp = [1, 3, 1];
const pairsLE = (d: number) => {
  const a = [...dp].sort((p, q) => p - q);
  let c = 0,
    j = 0;
  for (let i = 0; i < a.length; i++) {
    while ((a[i] ?? 0) - (a[j] ?? 0) > d) j++;
    c += i - j;
  }
  return c;
};
const boards = [10, 20, 30, 40];
const paintersFor = (cap: number) => {
  let p = 1,
    cur = 0;
  for (const b of boards) {
    if (b > cap) return Infinity;
    if (cur + b > cap) {
      p++;
      cur = 0;
    }
    cur += b;
  }
  return p;
};

const two = (
  q: string,
  good: [string, string],
  bad1: [string, string],
  bad2: [string, string],
) => ({ q, o: [good, bad1, bad2], a: 0 });

export const HARD: Question[] = [
  {
    slug: "median-two-sorted-arrays",
    title: "Median of Two Sorted Arrays",
    difficulty: "Hard",
    pattern: "partition",
    source: "LeetCode 4",
    statement:
      "Given two sorted arrays nums1 and nums2 of sizes m and n, return the median of the two sorted arrays. The overall run time must be O(log(m + n)).",
    constraints: ["0 ≤ m, n ≤ 1000", "1 ≤ m + n ≤ 2000", "-10⁶ ≤ values ≤ 10⁶"],
    examples: [
      { input: "nums1 = [1,3], nums2 = [2]", output: "2.0" },
      { input: "nums1 = [1,2], nums2 = [3,4]", output: "2.5" },
    ],
    understand: {
      given: "Two sorted lists.",
      find: "The middle value of everything combined.",
      output: "A number (average of two middles if the total is even).",
      why: "Split both arrays into left and right parts so that the left side has half of all elements and every left value ≤ every right value. Binary search the cut on the smaller array.",
      analogy:
        "Cutting two sorted ropes so that the pieces on your left are exactly half and all shorter than those on your right.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Partition-based binary search over the cut in the smaller array.",
    },
    think: [
      two(
        "Left half size should be…",
        [
          "(m + n + 1) / 2",
          "Works for both odd and even totals; for odd the extra element goes left.",
        ],
        [
          "(m + n) / 2 always",
          "Then for odd totals the median is on the right side, complicating the formula.",
        ],
        ["m / 2 + n / 2", "Loses one element when both are odd."],
      ),
      two(
        "Why binary search on the smaller array?",
        ["Keeps cut2 = half − cut1 within [0, n] and gives O(log min(m, n))", "Correct."],
        ["It's faster to sort", "No sorting happens."],
        ["Doesn't matter", "On the larger array cut2 could go negative."],
      ),
    ],
    hints: [
      "Don't merge. Decide how many elements of nums1 go to the left half.",
      "cut1 in [0, m], cut2 = (m + n + 1)/2 − cut1. Valid if l1 ≤ r2 and l2 ≤ r1. Odd total → max(l1, l2); even → (max(l1,l2) + min(r1,r2)) / 2.",
    ],
    approaches: [
      {
        name: "Brute force: merge",
        intuition: "Merge both arrays, pick the middle.",
        steps: ["Two-pointer merge.", "Return the middle (or average)."],
        time: "O(m + n)",
        space: "O(m + n)",
        verdict: "Doesn't meet the log requirement.",
      },
      {
        name: "Better: merge without storing",
        intuition: "Walk to the middle with two pointers.",
        steps: ["Advance (m + n)/2 steps.", "Track the last two values."],
        time: "O(m + n)",
        space: "O(1)",
        verdict: "Still linear.",
      },
      {
        name: "Optimal: partition binary search",
        intuition: "Binary search the correct cut.",
        steps: [
          "Ensure m ≤ n.",
          "Binary search cut1.",
          "Check l1 ≤ r2 and l2 ≤ r1.",
          "Compute median from the four borders.",
        ],
        time: "O(log min(m, n))",
        space: "O(1)",
        verdict: "Meets the requirement; the classic hard problem.",
      },
    ],
    loop: "<=",
    cpp: `double findMedianSortedArrays(vector<int>& a, vector<int>& b) {
    if (a.size() > b.size()) return findMedianSortedArrays(b, a); // search smaller
    int m = a.size(), n = b.size(), half = (m + n + 1) / 2;
    int low = 0, high = m;
    while (low <= high) {
        int c1 = low + (high - low) / 2, c2 = half - c1;
        int l1 = c1 ? a[c1 - 1] : INT_MIN, r1 = c1 < m ? a[c1] : INT_MAX;
        int l2 = c2 ? b[c2 - 1] : INT_MIN, r2 = c2 < n ? b[c2] : INT_MAX;
        if (l1 <= r2 && l2 <= r1) {                          // correct partition
            if ((m + n) % 2) return max(l1, l2);
            return (max(l1, l2) + (double)min(r1, r2)) / 2.0;
        }
        if (l1 > r2) high = c1 - 1;   // too many from a
        else low = c1 + 1;            // too few from a
    }
    return 0.0; // unreachable for valid input
}`,
    py: `def find_median(a, b):
    if len(a) > len(b):
        a, b = b, a
    m, n = len(a), len(b)
    half = (m + n + 1) // 2
    low, high = 0, m
    INF = float("inf")
    while low <= high:
        c1 = (low + high) // 2
        c2 = half - c1
        l1 = a[c1 - 1] if c1 else -INF
        r1 = a[c1] if c1 < m else INF
        l2 = b[c2 - 1] if c2 else -INF
        r2 = b[c2] if c2 < n else INF
        if l1 <= r2 and l2 <= r1:
            if (m + n) % 2:
                return max(l1, l2)
            return (max(l1, l2) + min(r1, r2)) / 2
        if l1 > r2:
            high = c1 - 1
        else:
            low = c1 + 1`,
    complexity: "O(log min(m, n)) time — at most ~11 steps for 1000 elements. O(1) space.",
    edge: [
      "One array empty",
      "All of a smaller than all of b",
      "Even vs odd total",
      "Duplicates across arrays",
    ],
    assess: [
      two(
        "nums1 = [1,2], nums2 = [3,4]: half = ?",
        ["2", "(2 + 2 + 1)/2 = 2."],
        ["3", "Integer division."],
        ["1", "Too small."],
      ),
      two(
        "Partition valid but total is even. Median = ?",
        ["(max(l1,l2) + min(r1,r2)) / 2", "Correct."],
        ["max(l1, l2)", "That's for odd totals."],
        ["(l1 + r1) / 2", "Ignores the other array."],
      ),
    ],
    dryRun: {
      type: "text",
      caption: "nums1 = [1,3,8,9,15], nums2 = [7,11,18,19,21,25]",
      steps: [
        "m = 5 ≤ n = 6, half = (11 + 1)/2 = 6. Search cut1 in [0, 5].",
        "cut1 = 2, cut2 = 4: l1 = 3, r1 = 8; l2 = 19, r2 = 21. l2 = 19 > r1 = 8 → too few from nums1, low = 3.",
        "cut1 = 4, cut2 = 2: l1 = 9, r1 = 15; l2 = 11, r2 = 18. l1 ≤ r2 (9 ≤ 18 ✓), l2 ≤ r1 (11 ≤ 15 ✓).",
        "Total 11 is odd → median = max(9, 11) = 11.",
      ],
    },
  },
  {
    slug: "kth-smallest-sorted-matrix",
    title: "Kth Smallest Element in a Sorted Matrix",
    difficulty: "Hard",
    pattern: "matrix",
    source: "LeetCode 378",
    statement:
      "Given an n×n matrix where every row and column is sorted ascending, return the kth smallest element overall.",
    constraints: ["1 ≤ n ≤ 300", "1 ≤ k ≤ n²", "-10⁹ ≤ values ≤ 10⁹"],
    examples: [{ input: "matrix = [[1,5,9],[10,11,13],[12,13,15]], k = 8", output: "13" }],
    understand: {
      given: "A grid sorted by rows and columns.",
      find: "The kth smallest value.",
      output: "That value.",
      why: "Binary search on the VALUE x: count how many cells are ≤ x (staircase walk, O(n)). The smallest x with count ≥ k is the answer.",
      analogy: "Guess a height, count how many people are at most that tall, adjust the guess.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Binary search on answer (value range) with a counting check.",
    },
    think: [
      two(
        "Why is the result always an element of the matrix?",
        [
          "The smallest x with count(x) ≥ k is exactly where the count jumps — at a matrix value",
          "Correct.",
        ],
        ["It might not be", "It always is."],
        ["Because the matrix is square", "Unrelated."],
      ),
    ],
    hints: [
      "Search the value range [matrix[0][0], matrix[n−1][n−1]].",
      "count(x): start bottom-left; if cell ≤ x add row+1 and move right, else move up. First x with count ≥ k.",
    ],
    approaches: [
      {
        name: "Brute force",
        intuition: "Flatten and sort.",
        steps: ["Collect n² values.", "Sort.", "Return index k − 1."],
        time: "O(n² log n)",
        space: "O(n²)",
        verdict: "Simple but memory-heavy.",
      },
      {
        name: "Better: min-heap",
        intuition: "Pop the smallest k times.",
        steps: ["Push first column.", "Pop k times, pushing the right neighbour."],
        time: "O(k log n)",
        space: "O(n)",
        verdict: "Good for small k.",
      },
      {
        name: "Optimal: binary search on value",
        intuition: "Count cells ≤ mid.",
        steps: ["low = min, high = max.", "count ≥ k → ans = mid, go left.", "Else go right."],
        time: "O(n log(max − min))",
        space: "O(1)",
        verdict: "No extra memory.",
      },
    ],
    loop: "<=",
    cpp: `int countLE(vector<vector<int>>& a, int x) {
    int n = a.size(), r = n - 1, c = 0, cnt = 0;
    while (r >= 0 && c < n) {
        if (a[r][c] <= x) { cnt += r + 1; c++; }  // whole column up to r is <= x
        else r--;
    }
    return cnt;
}
int kthSmallest(vector<vector<int>>& a, int k) {
    int n = a.size(), low = a[0][0], high = a[n - 1][n - 1], ans = low;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (countLE(a, mid) >= k) { ans = mid; high = mid - 1; }
        else low = mid + 1;
    }
    return ans;
}`,
    py: `def kth_smallest(a, k):
    n = len(a)
    def count_le(x):
        r, c, cnt = n - 1, 0, 0
        while r >= 0 and c < n:
            if a[r][c] <= x:
                cnt += r + 1
                c += 1
            else:
                r -= 1
        return cnt
    low, high, ans = a[0][0], a[-1][-1], a[0][0]
    while low <= high:
        mid = (low + high) // 2
        if count_le(mid) >= k:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans`,
    complexity: "O(n · log(range)) time, O(1) space.",
    edge: ["Negative values: low + (high − low)/2 still works", "Duplicates", "k = 1 or k = n²"],
    assess: [
      two(
        "count(12) in the example?",
        ["6", "1,5,9,10,11,12."],
        ["5", "12 is ≤ 12."],
        ["7", "13s are larger."],
      ),
      two(
        "Why 'count ≥ k' rather than '== k'?",
        ["Duplicates can make the count skip over k", "Correct."],
        ["It's faster", "Correctness."],
        ["Either works", "== fails with duplicates."],
      ),
    ],
    dryRun: {
      type: "answer",
      lo: 1,
      hi: 15,
      goal: "min",
      pred: (x) => countLE(x) >= 8,
      describe: (x) => `cells ≤ ${x}: ${countLE(x)} vs k = 8`,
      caption: "matrix = [[1,5,9],[10,11,13],[12,13,15]], k = 8",
    },
  },
  {
    slug: "split-array-largest-sum",
    title: "Split Array Largest Sum",
    difficulty: "Hard",
    pattern: "answer",
    source: "LeetCode 410",
    statement:
      "Split nums into k non-empty contiguous subarrays so that the largest subarray sum is minimised. Return that minimised largest sum.",
    constraints: ["1 ≤ nums.length ≤ 1000", "0 ≤ nums[i] ≤ 10⁶", "1 ≤ k ≤ min(50, n)"],
    examples: [{ input: "nums = [7,2,5,10,8], k = 2", output: "18", explain: "[7,2,5] | [10,8]" }],
    understand: {
      given: "A list and number of pieces k.",
      find: "The smallest possible 'largest piece sum'.",
      output: "That sum.",
      why: "Same as book allocation: if limit L works, any bigger limit works. Binary search L in [max, sum].",
      analogy: "Dividing a road trip into k days so the longest day is as short as possible.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Minimise the maximum — binary search on answer.",
    },
    think: [
      two(
        "Pieces needed with limit L is computed by…",
        ["Greedy: extend the current piece until adding the next number exceeds L", "Yes."],
        ["DP over all splits", "Valid for the whole problem, but overkill for a check."],
        ["Sorting nums", "Order matters."],
      ),
    ],
    hints: [
      "Recognise it as Book Allocation in disguise.",
      "low = max, high = sum. pieces(mid) ≤ k → ans = mid, go left.",
    ],
    approaches: [
      {
        name: "Dynamic programming",
        intuition: "dp[i][j] = best for first i elements in j pieces.",
        steps: ["Try every last split point."],
        time: "O(k · n²)",
        space: "O(k · n)",
        verdict: "Correct but slow.",
      },
      {
        name: "Optimal: binary search on answer",
        intuition: "Greedy feasibility.",
        steps: ["Range [max, sum].", "Greedy piece count.", "Minimise."],
        time: "O(n log sum)",
        space: "O(1)",
        verdict: "Much faster.",
      },
    ],
    loop: "<=",
    cpp: `int pieces(vector<int>& a, long long limit) {
    int p = 1; long long cur = 0;
    for (int x : a) {
        if (cur + x > limit) { p++; cur = 0; }
        cur += x;
    }
    return p;
}
int splitArray(vector<int>& nums, int k) {
    long long low = *max_element(nums.begin(), nums.end());
    long long high = accumulate(nums.begin(), nums.end(), 0LL), ans = high;
    while (low <= high) {
        long long mid = low + (high - low) / 2;
        if (pieces(nums, mid) <= k) { ans = mid; high = mid - 1; }
        else low = mid + 1;
    }
    return (int)ans;
}`,
    py: `def split_array(nums, k):
    def pieces(limit):
        p, cur = 1, 0
        for x in nums:
            if cur + x > limit:
                p, cur = p + 1, 0
            cur += x
        return p
    low, high = max(nums), sum(nums)
    ans = high
    while low <= high:
        mid = (low + high) // 2
        if pieces(mid) <= k:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans`,
    complexity: "O(n log(sum)) time, O(1) space vs O(k·n²) DP.",
    edge: ["k = 1 → sum", "k = n → max", "Zeros in nums"],
    assess: [
      two(
        "Limit 17 for [7,2,5,10,8]: pieces?",
        ["3", "[7,2,5] [10] [8]."],
        ["2", "10 + 8 = 18 > 17."],
        ["4", "Greedy makes 3."],
      ),
      two(
        "Which problem shares this exact template?",
        ["Book Allocation / Painter's Partition", "Same minimise-max structure."],
        ["Aggressive Cows", "That maximises a minimum."],
        ["Peak Element", "Different pattern."],
      ),
    ],
    dryRun: {
      type: "answer",
      lo: 10,
      hi: 32,
      goal: "min",
      pred: (c) => parts(c) <= 2,
      describe: (c) => `pieces = ${parts(c)} vs k = 2`,
      caption: "nums = [7,2,5,10,8], k = 2",
    },
  },
  {
    slug: "painters-partition",
    title: "Painter's Partition (Book Allocation variant)",
    difficulty: "Hard",
    pattern: "answer",
    source: "GeeksforGeeks",
    statement:
      "k painters must paint n boards of given lengths; each painter paints a contiguous set of boards, taking 1 unit of time per unit length. Painters work in parallel. Return the minimum time to paint all boards.",
    constraints: ["1 ≤ n ≤ 10⁵", "1 ≤ k ≤ 10⁵", "1 ≤ boards[i] ≤ 10⁵"],
    examples: [
      { input: "boards = [10,20,30,40], k = 2", output: "60", explain: "[10,20,30] | [40]" },
      { input: "boards = [5,10,30,20,15], k = 3", output: "35" },
    ],
    understand: {
      given: "Board lengths and painters.",
      find: "The minimum finishing time.",
      output: "That time.",
      why: "Unlike Book Allocation, k may exceed n (extra painters just idle), so no −1 case. The rest is identical.",
      analogy: "Assigning stretches of fence to friends painting at the same time.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Minimise the maximum workload.",
    },
    think: [
      two(
        "k = 10, n = 4. Answer?",
        ["max(boards)", "Each painter takes at most one board."],
        ["−1", "Idle painters are allowed here."],
        ["sum / 10", "Boards can't be split."],
      ),
    ],
    hints: [
      "What changes from Book Allocation?",
      "No −1 check: painters may be idle. Use painters(mid) ≤ k.",
    ],
    approaches: [
      {
        name: "Brute force",
        intuition: "Try every time from max to sum.",
        steps: ["Greedy check for each."],
        time: "O(n · sum)",
        space: "O(1)",
        verdict: "Too slow.",
      },
      {
        name: "Optimal",
        intuition: "Binary search on time.",
        steps: ["Range [max, sum].", "Greedy painters count."],
        time: "O(n log sum)",
        space: "O(1)",
        verdict: "Template reuse.",
      },
    ],
    loop: "<=",
    cpp: `long long minTime(vector<int>& boards, int k) {
    long long low = *max_element(boards.begin(), boards.end());
    long long high = accumulate(boards.begin(), boards.end(), 0LL), ans = high;
    while (low <= high) {
        long long mid = low + (high - low) / 2, cur = 0; int painters = 1;
        for (int b : boards) {
            if (cur + b > mid) { painters++; cur = 0; }
            cur += b;
        }
        if (painters <= k) { ans = mid; high = mid - 1; }  // finishes in time
        else low = mid + 1;
    }
    return ans;
}`,
    py: `def min_time(boards, k):
    low, high = max(boards), sum(boards)
    ans = high
    while low <= high:
        mid = (low + high) // 2
        painters, cur = 1, 0
        for b in boards:
            if cur + b > mid:
                painters, cur = painters + 1, 0
            cur += b
        if painters <= k:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans`,
    complexity: "O(n log sum), O(1).",
    edge: ["k ≥ n", "k = 1", "Large sums need 64-bit"],
    assess: [
      two(
        "Main difference from Book Allocation?",
        ["k > n is allowed (no −1)", "Correct."],
        ["The loop condition", "Same."],
        ["Order of boards", "Also contiguous."],
      ),
      two(
        "boards [10,20,30,40], limit 50, painters?",
        ["3", "[10,20] [30] [40]."],
        ["2", "30 + 40 > 50."],
        ["4", "10 + 20 fits."],
      ),
    ],
    dryRun: {
      type: "answer",
      lo: 40,
      hi: 100,
      goal: "min",
      pred: (c) => paintersFor(c) <= 2,
      describe: (c) => `painters needed = ${paintersFor(c)} vs 2`,
      caption: "boards = [10,20,30,40], k = 2",
    },
  },
  {
    slug: "gas-station-distance",
    title: "Minimize Max Distance to Gas Station",
    difficulty: "Hard",
    pattern: "floating",
    source: "LeetCode 774",
    statement:
      "Stations are at sorted positions on a line. Add k new stations anywhere so that the maximum distance between adjacent stations is minimised. Return that distance (answers within 10⁻⁶ accepted).",
    constraints: ["10 ≤ n ≤ 2000", "0 ≤ stations[i] ≤ 10⁸", "1 ≤ k ≤ 10⁶"],
    examples: [
      { input: "stations = [1,2,3,4,5,6,7,8,9,10], k = 9", output: "0.5" },
      { input: "stations = [23,24,36,39,46,56,57,65,84,98], k = 1", output: "14.0" },
    ],
    understand: {
      given: "Station positions and k extra stations.",
      find: "The smallest possible largest gap.",
      output: "A real number.",
      why: "For a candidate gap D, a gap g needs ceil(g/D) − 1 new stations. If the total ≤ k, D works; smaller D needs more stations. Binary search over real numbers.",
      analogy: "Adding streetlights so no dark stretch is longer than D.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Binary search on a floating-point answer.",
    },
    think: [
      two(
        "How do floating-point binary searches stop?",
        [
          "After a fixed number of iterations (e.g. 100) or when high − low < 1e-6",
          "Correct; low ≤ high never fails with reals.",
        ],
        ["When low == high", "May never happen with doubles."],
        ["When mid is an integer", "Irrelevant."],
      ),
    ],
    hints: [
      "Search D in [0, max gap].",
      "needed(D) = Σ (ceil(gap / D) − 1). If needed ≤ k, high = D; else low = D. Repeat 100 times.",
    ],
    approaches: [
      {
        name: "Greedy with a heap",
        intuition: "Always split the currently largest segment.",
        steps: ["Heap of (gap / pieces).", "k times: add a station to the largest."],
        time: "O(k log n)",
        space: "O(n)",
        verdict: "k can be 10⁶ — slowish.",
      },
      {
        name: "Optimal: real-valued binary search",
        intuition: "Monotonic stations-needed check.",
        steps: ["low = 0, high = max gap.", "100 iterations.", "Return high."],
        time: "O(n · 100)",
        space: "O(1)",
        verdict: "Independent of k.",
      },
    ],
    loop: "<",
    cpp: `double minmaxGasDist(vector<int>& st, int k) {
    double low = 0, high = 0;
    for (int i = 1; i < (int)st.size(); i++) high = max(high, (double)(st[i] - st[i - 1]));
    for (int it = 0; it < 100; it++) {         // fixed iterations: precise enough
        double mid = (low + high) / 2;
        long long needed = 0;
        for (int i = 1; i < (int)st.size(); i++)
            needed += (long long)ceil((st[i] - st[i - 1]) / mid) - 1; // stations for this gap
        if (needed <= k) high = mid;           // feasible: try smaller distance
        else low = mid;
    }
    return high;
}`,
    py: `import math

def minmax_gas_dist(st, k):
    low, high = 0.0, max(b - a for a, b in zip(st, st[1:]))
    for _ in range(100):
        mid = (low + high) / 2
        needed = sum(math.ceil((b - a) / mid) - 1 for a, b in zip(st, st[1:]))
        if needed <= k:
            high = mid
        else:
            low = mid
    return high`,
    complexity: "100 iterations × O(n) = O(n). Space O(1).",
    edge: [
      "Gap exactly divisible by D (ceil − 1 handles it)",
      "mid never reaches 0 because low starts at 0 and mid > 0",
    ],
    assess: [
      two(
        "Gap 10, D = 2.5. New stations needed?",
        ["3", "ceil(4) − 1 = 3."],
        ["4", "That counts segments, not stations."],
        ["2", "Gaps would be 3.33 > 2.5."],
      ),
      two(
        "Why update high = mid (not mid − 1)?",
        ["With real numbers there's no 'next' value", "Correct."],
        ["Style", "It's essential."],
        ["Overflow", "No."],
      ),
    ],
    dryRun: {
      type: "text",
      caption: "stations = [1,5,9], k = 2 (gaps 4 and 4)",
      steps: [
        "low = 0, high = 4.",
        "mid = 2: each gap needs ceil(4/2) − 1 = 1 → total 2 ≤ k ✓ → high = 2.",
        "mid = 1: each gap needs 3 → 6 > 2 ✗ → low = 1.",
        "mid = 1.5: each needs ceil(2.67) − 1 = 2 → 4 > 2 ✗ → low = 1.5.",
        "…after 100 halvings, high → 2.0. Answer 2.0.",
      ],
    },
  },
  {
    slug: "max-running-time-computers",
    title: "Maximum Running Time of N Computers",
    difficulty: "Hard",
    pattern: "answer",
    source: "LeetCode 2141",
    statement:
      "You have n computers and batteries with given capacities (minutes). Each computer uses one battery at a time; you may swap batteries instantly at any time. Return the maximum number of minutes all n computers can run simultaneously.",
    constraints: ["1 ≤ n ≤ batteries.length ≤ 10⁵", "1 ≤ batteries[i] ≤ 10⁹"],
    examples: [
      { input: "n = 2, batteries = [3,3,3]", output: "4" },
      { input: "n = 2, batteries = [1,1,1,1]", output: "2" },
    ],
    understand: {
      given: "Computers and battery capacities.",
      find: "Longest time all computers run together.",
      output: "Minutes.",
      why: "To run T minutes, each battery can contribute at most min(b, T) (a battery can't power two computers at once). Feasible iff Σ min(b, T) ≥ n·T. Monotonic in T: last true.",
      analogy:
        "Sharing power banks among friends on a trip; one bank can't charge two phones at once.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Maximise T with a capped-sum check.",
    },
    think: [
      two(
        "Why cap each battery at T?",
        [
          "A battery bigger than T can only be used by one computer at a time, so it contributes at most T",
          "Correct.",
        ],
        ["To prevent overflow", "Not the reason."],
        ["It's arbitrary", "It's the key insight."],
      ),
    ],
    hints: [
      "Guess T and ask: is there enough usable energy?",
      "Feasible(T): Σ min(b, T) ≥ n·T. high = sum / n. Find the last feasible T (use 64-bit).",
    ],
    approaches: [
      {
        name: "Greedy with sorting",
        intuition: "Give the largest batteries their own computers, share the rest.",
        steps: ["Sort.", "Remove batteries larger than the average repeatedly."],
        time: "O(m log m)",
        space: "O(1)",
        verdict: "Tricky to get right.",
      },
      {
        name: "Optimal: binary search on answer",
        intuition: "Capped-sum feasibility.",
        steps: ["Range [1, sum / n].", "Check, move toward larger feasible T."],
        time: "O(m log(sum/n))",
        space: "O(1)",
        verdict: "Clean and provable.",
      },
    ],
    loop: "<=",
    cpp: `long long maxRunTime(int n, vector<int>& batteries) {
    long long sum = 0;
    for (int b : batteries) sum += b;
    long long low = 1, high = sum / n, ans = 0;
    while (low <= high) {
        long long mid = low + (high - low) / 2, usable = 0;
        for (int b : batteries) usable += min((long long)b, mid); // cap at T
        if (usable >= mid * n) { ans = mid; low = mid + 1; }      // feasible: go bigger
        else high = mid - 1;
    }
    return ans;
}`,
    py: `def max_run_time(n, batteries):
    low, high, ans = 1, sum(batteries) // n, 0
    while low <= high:
        mid = (low + high) // 2
        if sum(min(b, mid) for b in batteries) >= mid * n:
            ans, low = mid, mid + 1
        else:
            high = mid - 1
    return ans`,
    complexity: "O(m · log(sum/n)), O(1).",
    edge: ["n = number of batteries → min(batteries)", "Very large capacities → 64-bit"],
    assess: [
      two(
        "n = 2, [3,3,3], T = 5: feasible?",
        ["No: 9 < 10", "Σ min(3,5) = 9 < 2·5."],
        ["Yes", "Needs 10 minutes of energy."],
        ["Depends on order", "Order doesn't matter."],
      ),
      two(
        "Is this min-true or max-true?",
        ["Max (last true)", "We want the longest feasible T."],
        ["Min", "No."],
        ["Exact match", "No."],
      ),
    ],
    dryRun: {
      type: "answer",
      lo: 1,
      hi: 4,
      goal: "max",
      pred: (t) => canRun(t),
      describe: (t) => `usable = ${bat.reduce((s, b) => s + Math.min(b, t), 0)} vs needed ${t * 2}`,
      caption: "n = 2, batteries = [3,3,3]",
    },
  },
  {
    slug: "find-in-mountain-array",
    title: "Find in Mountain Array",
    difficulty: "Hard",
    pattern: "reduction",
    source: "LeetCode 1095",
    statement:
      "Given a mountain array (strictly increasing then strictly decreasing) accessible only through get(i) and length(), return the minimum index where value == target, or -1. You may call get at most 100 times.",
    constraints: ["3 ≤ length ≤ 10⁴", "0 ≤ values, target ≤ 10⁹"],
    examples: [
      { input: "array = [1,2,3,4,5,3,1], target = 3", output: "2" },
      { input: "array = [0,1,2,4,2,1], target = 3", output: "-1" },
    ],
    understand: {
      given: "A mountain you can only peek at.",
      find: "The first index holding target.",
      output: "Index or −1.",
      why: "Three binary searches: find the peak, search the ascending side, then (if not found) the descending side with reversed comparisons.",
      analogy:
        "Looking for a height marker on a mountain trail: check the way up first, then the way down.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: true,
      boundary: true,
      onAnswer: false,
      why: "Peak finding + two classic searches.",
    },
    think: [
      two(
        "Why search the ascending side first?",
        ["We need the minimum index, and the left side has smaller indices", "Correct."],
        ["It's faster", "Same speed."],
        ["The target is always there", "Not always."],
      ),
    ],
    hints: [
      "Split the mountain into two sorted halves.",
      "Find peak (low < high template). Search [0, peak] ascending; if −1, search [peak + 1, n − 1] with comparisons flipped.",
    ],
    approaches: [
      {
        name: "Brute force",
        intuition: "Scan with get().",
        steps: ["Call get for each index."],
        time: "O(n)",
        space: "O(1)",
        verdict: "Exceeds the 100-call limit.",
      },
      {
        name: "Optimal: three binary searches",
        intuition: "Peak, then each side.",
        steps: ["Peak.", "Ascending search.", "Descending search."],
        time: "O(log n)",
        space: "O(1)",
        verdict: "≈ 3·14 = 42 calls for n = 10⁴.",
      },
    ],
    loop: "<=",
    cpp: `int findInMountainArray(int target, MountainArray& m) {
    int n = m.length(), low = 0, high = n - 1;
    while (low < high) {                                  // 1) find the peak
        int mid = low + (high - low) / 2;
        if (m.get(mid) < m.get(mid + 1)) low = mid + 1; else high = mid;
    }
    int peak = low;
    auto search = [&](int lo, int hi, bool asc) {       // 2) & 3) sorted searches
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2, v = m.get(mid);
            if (v == target) return mid;
            if ((v < target) == asc) lo = mid + 1;       // flip logic when descending
            else hi = mid - 1;
        }
        return -1;
    };
    int r = search(0, peak, true);
    return r != -1 ? r : search(peak + 1, n - 1, false);
}`,
    py: `def find_in_mountain_array(target, m):
    n = m.length()
    low, high = 0, n - 1
    while low < high:
        mid = (low + high) // 2
        if m.get(mid) < m.get(mid + 1):
            low = mid + 1
        else:
            high = mid
    peak = low
    def search(lo, hi, asc):
        while lo <= hi:
            mid = (lo + hi) // 2
            v = m.get(mid)
            if v == target:
                return mid
            if (v < target) == asc:
                lo = mid + 1
            else:
                hi = mid - 1
        return -1
    r = search(0, peak, True)
    return r if r != -1 else search(peak + 1, n - 1, False)`,
    complexity: "Three O(log n) searches → O(log n). O(1) space.",
    edge: ["Target is the peak", "Target on both sides → left one", "Absent"],
    assess: [
      two(
        "On the descending side, get(mid) < target means…",
        ["Target is to the LEFT (hi = mid − 1)", "Values decrease to the right."],
        ["Target is to the right", "Opposite on the descending side."],
        ["Not present", "Not necessarily."],
      ),
      two(
        "Roughly how many get() calls for n = 10⁴?",
        ["Under 100", "~2·14 for peak + 2·14 for searches."],
        ["10⁴", "That's linear."],
        ["Exactly 14", "Three searches."],
      ),
    ],
    dryRun: {
      type: "array",
      mode: "peak",
      arr: [1, 2, 3, 4, 5, 3, 1],
      target: 0,
      caption: "Step 1: find the peak",
    },
  },
  {
    slug: "count-smaller-after-self",
    title: "Count of Smaller Numbers After Self",
    difficulty: "Hard",
    pattern: "bounds",
    source: "LeetCode 315",
    statement:
      "Given nums, return counts where counts[i] is the number of smaller elements to the right of nums[i].",
    constraints: ["1 ≤ n ≤ 10⁵", "-10⁴ ≤ nums[i] ≤ 10⁴"],
    examples: [{ input: "nums = [5,2,6,1]", output: "[2,1,1,0]" }],
    understand: {
      given: "A list of numbers.",
      find: "For each number, how many later numbers are smaller.",
      output: "A list of counts.",
      why: "Walk from the right, keeping a sorted list of numbers seen so far. lower_bound(x) in that list = how many are smaller. Then insert x at that position.",
      analogy: "Standing in a line looking back: how many people behind you are shorter?",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "Lower bound inside a growing sorted structure.",
    },
    think: [
      two(
        "Why traverse from right to left?",
        ["The sorted list then contains exactly the elements to the right of i", "Correct."],
        ["It's faster", "Same work."],
        ["Left to right also works", "Then the list holds elements on the left."],
      ),
    ],
    hints: [
      "Maintain a sorted list of everything to the right.",
      "For i = n−1…0: counts[i] = lowerBound(sorted, nums[i]); insert nums[i] at that index.",
    ],
    approaches: [
      {
        name: "Brute force",
        intuition: "For each i, scan the right side.",
        steps: ["Double loop."],
        time: "O(n²)",
        space: "O(1)",
        verdict: "Too slow for 10⁵.",
      },
      {
        name: "Binary search + sorted list",
        intuition: "lower_bound gives the count; insert keeps it sorted.",
        steps: ["Right to left.", "bisect_left for count.", "insort."],
        time: "O(n log n) searches, but list insertion is O(n) each → O(n²) worst case",
        space: "O(n)",
        verdict: "Fast in practice; honest worst case is quadratic due to insertion.",
      },
      {
        name: "Optimal: Fenwick tree / merge sort",
        intuition: "Count with a BIT over value ranks.",
        steps: ["Compress values.", "Right to left: query prefix, then update."],
        time: "O(n log n)",
        space: "O(n)",
        verdict: "True O(n log n); beyond pure binary search.",
      },
    ],
    loop: "<=",
    cpp: `vector<int> countSmaller(vector<int>& nums) {
    int n = nums.size();
    vector<int> res(n), sorted;               // sorted: elements to the right
    for (int i = n - 1; i >= 0; i--) {
        auto it = lower_bound(sorted.begin(), sorted.end(), nums[i]);
        res[i] = it - sorted.begin();          // how many are strictly smaller
        sorted.insert(it, nums[i]);            // O(n) shift, keeps order
    }
    return res;
}`,
    py: `from bisect import bisect_left, insort

def count_smaller(nums):
    res, seen = [0] * len(nums), []
    for i in range(len(nums) - 1, -1, -1):
        res[i] = bisect_left(seen, nums[i])
        insort(seen, nums[i])
    return res`,
    complexity:
      "Searches are O(log n) each, but inserting into an array is O(n), so the worst case is O(n²). A Fenwick tree makes it O(n log n).",
    edge: ["Duplicates: lower_bound counts only strictly smaller", "Negative values"],
    assess: [
      two(
        "Why lower_bound and not upper_bound?",
        ["We count strictly smaller; equal values must not be counted", "Correct."],
        ["upper_bound is the same", "It counts equals too."],
        ["Speed", "Same speed."],
      ),
      two(
        "Is the sorted-list approach truly O(n log n)?",
        ["No — insertion is O(n)", "Honest answer: worst case O(n²)."],
        ["Yes", "The insert dominates."],
        ["It's O(log n)", "No."],
      ),
    ],
    dryRun: {
      type: "array",
      mode: "lower",
      arr: [1, 2, 6],
      target: 5,
      caption: "At i = 0 (value 5), sorted right side = [1,2,6]: lower bound of 5",
    },
  },
  {
    slug: "kth-smallest-multiplication-table",
    title: "Kth Smallest Number in Multiplication Table",
    difficulty: "Hard",
    pattern: "monotonic",
    source: "LeetCode 668",
    statement:
      "In an m×n multiplication table (cell (i, j) = i·j, 1-indexed), return the kth smallest number.",
    constraints: ["1 ≤ m, n ≤ 3·10⁴", "1 ≤ k ≤ m·n"],
    examples: [{ input: "m = 3, n = 3, k = 5", output: "3", explain: "1,2,2,3,3,4,6,6,9" }],
    understand: {
      given: "Table sizes and k.",
      find: "The kth smallest product.",
      output: "That number.",
      why: "count(x) = Σ min(x / i, n) over rows is monotonic in x; find the smallest x with count ≥ k.",
      analogy: "Counting how many products fit under a ceiling height.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Binary search on value with a counting function.",
    },
    think: [
      two(
        "Row i has how many values ≤ x?",
        ["min(x / i, n)", "Row i is i, 2i, …, ni."],
        ["x / i", "Can't exceed n."],
        ["i", "No."],
      ),
    ],
    hints: [
      "Search the value, not the table.",
      "low = 1, high = m·n. count(mid) ≥ k → ans = mid, go left.",
    ],
    approaches: [
      {
        name: "Brute force",
        intuition: "Generate all products and sort.",
        steps: ["m·n values."],
        time: "O(mn log mn)",
        space: "O(mn)",
        verdict: "9·10⁸ cells — impossible.",
      },
      {
        name: "Optimal",
        intuition: "Count ≤ x per row.",
        steps: ["Binary search x.", "O(m) count."],
        time: "O(m log(mn))",
        space: "O(1)",
        verdict: "Tiny memory.",
      },
    ],
    loop: "<=",
    cpp: `int findKthNumber(int m, int n, int k) {
    int low = 1, high = m * n, ans = high;
    while (low <= high) {
        int mid = low + (high - low) / 2, cnt = 0;
        for (int i = 1; i <= m; i++) cnt += min(mid / i, n);  // values <= mid in row i
        if (cnt >= k) { ans = mid; high = mid - 1; }
        else low = mid + 1;
    }
    return ans;
}`,
    py: `def find_kth_number(m, n, k):
    low, high, ans = 1, m * n, m * n
    while low <= high:
        mid = (low + high) // 2
        cnt = sum(min(mid // i, n) for i in range(1, m + 1))
        if cnt >= k:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans`,
    complexity: "O(m · log(mn)), O(1).",
    edge: ["k = 1 → 1", "k = m·n → m·n"],
    assess: [
      two(
        "m = n = 3, count(4)?",
        ["6", "Row1: 3, Row2: 2, Row3: 1."],
        ["4", "Count, not value."],
        ["5", "Recount: 3 + 2 + 1."],
      ),
      two(
        "Similar problem?",
        ["Kth Smallest in a Sorted Matrix", "Same counting idea."],
        ["Koko", "Different predicate."],
        ["Peak", "Different pattern."],
      ),
    ],
    dryRun: {
      type: "answer",
      lo: 1,
      hi: 9,
      goal: "min",
      pred: (x) => mult(x) >= 5,
      describe: (x) => `values ≤ ${x}: ${mult(x)} vs k = 5`,
      caption: "m = 3, n = 3, k = 5",
    },
  },
  {
    slug: "find-minimum-rotated-ii",
    title: "Find Minimum in Rotated Sorted Array II",
    difficulty: "Hard",
    pattern: "rotated",
    source: "LeetCode 154",
    statement:
      "Like Find Minimum in Rotated Sorted Array, but duplicates are allowed. Return the minimum.",
    constraints: ["1 ≤ n ≤ 5000", "Duplicates allowed"],
    examples: [
      { input: "nums = [2,2,2,0,1]", output: "0" },
      { input: "nums = [1,3,5]", output: "1" },
    ],
    understand: {
      given: "Rotated sorted list with repeats.",
      find: "The minimum.",
      output: "Its value.",
      why: "When nums[mid] == nums[high] we can't tell the side, but nums[high] has a twin at mid, so dropping high is safe.",
      analogy:
        "Two identical signposts: you can ignore the last one because its twin tells the same story.",
    },
    identify: {
      sorted: false,
      monotonic: false,
      element: false,
      boundary: true,
      onAnswer: false,
      why: "Search-space reduction with a duplicate fallback.",
    },
    think: [
      two(
        "nums[mid] == nums[high]. Safe move?",
        ["high−−", "The value at high still exists at mid."],
        ["low = mid + 1", "The minimum may be left of mid."],
        [
          "high = mid",
          "It keeps mid, but when mid == high nothing shrinks and the loop can stall; high−− always makes progress.",
        ],
      ),
    ],
    hints: ["Only the equal case is new.", "> → low = mid + 1; < → high = mid; == → high−−."],
    approaches: [
      {
        name: "Brute force",
        intuition: "Scan for min.",
        steps: ["Linear."],
        time: "O(n)",
        space: "O(1)",
        verdict: "Matches the worst case anyway.",
      },
      {
        name: "Optimal",
        intuition: "Find-min with high−− on ties.",
        steps: ["Three-way compare with nums[high]."],
        time: "O(log n) average, O(n) worst",
        space: "O(1)",
        verdict: "Best possible.",
      },
    ],
    loop: "<",
    cpp: `int findMin(vector<int>& nums) {
    int low = 0, high = nums.size() - 1;
    while (low < high) {
        int mid = low + (high - low) / 2;
        if (nums[mid] > nums[high]) low = mid + 1;
        else if (nums[mid] < nums[high]) high = mid;
        else high--;                     // duplicate: safe to drop high
    }
    return nums[low];
}`,
    py: `def find_min(nums):
    low, high = 0, len(nums) - 1
    while low < high:
        mid = (low + high) // 2
        if nums[mid] > nums[high]:
            low = mid + 1
        elif nums[mid] < nums[high]:
            high = mid
        else:
            high -= 1
    return nums[low]`,
    complexity: "O(log n) typical, O(n) when many duplicates. O(1).",
    edge: ["All equal", "[3,1,3]", "[10,1,10,10,10]"],
    assess: [
      two(
        "Worst case input?",
        ["All elements equal", "Every step only removes one."],
        ["Sorted input", "That's fast."],
        ["Two elements", "Trivial."],
      ),
      two("[3,3,1,3]: answer?", ["1", "Correct."], ["3", "1 is smaller."], ["0", "Not present."]),
    ],
    dryRun: {
      type: "array",
      mode: "minRotated",
      arr: [2, 2, 2, 0, 1],
      target: 0,
      caption: "Minimum with duplicates",
    },
  },
  {
    slug: "median-row-sorted-matrix",
    title: "Median in a Row-wise Sorted Matrix",
    difficulty: "Hard",
    pattern: "matrix",
    source: "GeeksforGeeks",
    statement:
      "Given an r×c matrix where each row is sorted and r·c is odd, find the median of all elements.",
    constraints: ["1 ≤ r, c ≤ 400", "r·c odd", "1 ≤ values ≤ 2000"],
    examples: [
      { input: "[[1,3,5],[2,6,9],[3,6,9]]", output: "5", explain: "Sorted: 1,2,3,3,5,6,6,9,9" },
    ],
    understand: {
      given: "Rows that are each sorted.",
      find: "The middle value overall.",
      output: "The median.",
      why: "The median is the smallest x with count(≤ x) > r·c/2. Count per row with upper bound.",
      analogy: "Finding the middle-ranked student across several sorted class lists.",
    },
    identify: {
      sorted: true,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Binary search on value; upper bound per row to count.",
    },
    think: [
      two(
        "Required count for the median with 9 elements?",
        ["> 4 (i.e. ≥ 5)", "The median is the 5th smallest."],
        ["≥ 4", "That's the 4th."],
        ["== 9", "That's the maximum."],
      ),
    ],
    hints: [
      "Search the value range [min of first column, max of last column].",
      "count(x) = Σ upperBound(row, x). Smallest x with count > rc/2.",
    ],
    approaches: [
      {
        name: "Brute force",
        intuition: "Flatten, sort, take middle.",
        steps: ["r·c values."],
        time: "O(rc log rc)",
        space: "O(rc)",
        verdict: "Memory-heavy.",
      },
      {
        name: "Optimal",
        intuition: "Binary search on value.",
        steps: ["Range from mins to maxes.", "Count via upper bound per row."],
        time: "O(r log c · log range)",
        space: "O(1)",
        verdict: "No extra memory.",
      },
    ],
    loop: "<=",
    cpp: `int median(vector<vector<int>>& mat) {
    int r = mat.size(), c = mat[0].size(), low = INT_MAX, high = INT_MIN;
    for (auto& row : mat) { low = min(low, row[0]); high = max(high, row[c - 1]); }
    int need = r * c / 2, ans = low;
    while (low <= high) {
        int mid = low + (high - low) / 2, cnt = 0;
        for (auto& row : mat) cnt += upper_bound(row.begin(), row.end(), mid) - row.begin();
        if (cnt > need) { ans = mid; high = mid - 1; }   // mid is at or past the median
        else low = mid + 1;
    }
    return ans;
}`,
    py: `from bisect import bisect_right

def median(mat):
    low = min(row[0] for row in mat)
    high = max(row[-1] for row in mat)
    need = len(mat) * len(mat[0]) // 2
    ans = low
    while low <= high:
        mid = (low + high) // 2
        cnt = sum(bisect_right(row, mid) for row in mat)
        if cnt > need:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans`,
    complexity: "O(r · log c · log(range)), O(1).",
    edge: ["Single row", "Single column", "Duplicates"],
    assess: [
      two("count(4) in the example?", ["4", "1,2,3,3."], ["5", "5 > 4."], ["3", "Two 3s."]),
      two(
        "Why upper bound per row?",
        ["Counts elements ≤ x including equals", "Correct."],
        ["Lower bound counts the same", "It excludes equals."],
        ["Speed", "Correctness."],
      ),
    ],
    dryRun: {
      type: "answer",
      lo: 1,
      hi: 9,
      goal: "min",
      pred: (x) => rowLE(x) > 4,
      describe: (x) => `elements ≤ ${x}: ${rowLE(x)} (need > 4)`,
      caption: "[[1,3,5],[2,6,9],[3,6,9]]",
    },
  },
  {
    slug: "smallest-distance-pair",
    title: "Find K-th Smallest Pair Distance",
    difficulty: "Hard",
    pattern: "monotonic",
    source: "LeetCode 719",
    statement:
      "The distance of a pair (a, b) is |a − b|. Given nums and k, return the kth smallest distance among all pairs nums[i], nums[j] with i < j.",
    constraints: ["2 ≤ n ≤ 10⁴", "0 ≤ nums[i] ≤ 10⁶", "1 ≤ k ≤ n(n−1)/2"],
    examples: [
      { input: "nums = [1,3,1], k = 1", output: "0" },
      { input: "nums = [1,6,1], k = 3", output: "5" },
    ],
    understand: {
      given: "Numbers and k.",
      find: "The kth smallest pairwise distance.",
      output: "That distance.",
      why: "Sort, then pairs(≤ d) can be counted with a sliding window in O(n). Monotonic in d → smallest d with count ≥ k.",
      analogy: "Ranking all handshakes by arm length without listing every handshake.",
    },
    identify: {
      sorted: false,
      monotonic: true,
      element: false,
      boundary: true,
      onAnswer: true,
      why: "Binary search on distance with a two-pointer counter.",
    },
    think: [
      two(
        "After sorting, pairs ending at i with distance ≤ d are…",
        ["i − j where j is the first index with nums[i] − nums[j] ≤ d", "Sliding window."],
        ["Always i", "Only if d is large."],
        ["Need a nested loop", "Two pointers suffice."],
      ),
    ],
    hints: [
      "Sort, and search the answer d in [0, max − min].",
      "Count pairs ≤ d with a moving left pointer. count ≥ k → ans = d, go left.",
    ],
    approaches: [
      {
        name: "Brute force",
        intuition: "List all n² distances and sort.",
        steps: ["n(n−1)/2 values."],
        time: "O(n² log n)",
        space: "O(n²)",
        verdict: "5·10⁷ pairs — too much.",
      },
      {
        name: "Optimal",
        intuition: "Binary search + sliding window count.",
        steps: ["Sort.", "Range [0, max − min].", "Count in O(n)."],
        time: "O(n log n + n log W)",
        space: "O(1)",
        verdict: "Very fast.",
      },
    ],
    loop: "<=",
    cpp: `int smallestDistancePair(vector<int>& nums, int k) {
    sort(nums.begin(), nums.end());
    int n = nums.size(), low = 0, high = nums.back() - nums[0], ans = high;
    while (low <= high) {
        int mid = low + (high - low) / 2, cnt = 0;
        for (int i = 0, j = 0; i < n; i++) {
            while (nums[i] - nums[j] > mid) j++;   // shrink window
            cnt += i - j;                          // pairs (j..i-1, i) within mid
        }
        if (cnt >= k) { ans = mid; high = mid - 1; }
        else low = mid + 1;
    }
    return ans;
}`,
    py: `def smallest_distance_pair(nums, k):
    nums.sort()
    low, high = 0, nums[-1] - nums[0]
    ans = high
    while low <= high:
        mid = (low + high) // 2
        cnt = j = 0
        for i in range(len(nums)):
            while nums[i] - nums[j] > mid:
                j += 1
            cnt += i - j
        if cnt >= k:
            ans, high = mid, mid - 1
        else:
            low = mid + 1
    return ans`,
    complexity: "O(n log n) sort + O(n) per check × log W. O(1) extra.",
    edge: ["All equal → 0", "k = max pairs → max − min"],
    assess: [
      two(
        "Sorted [1,1,3], d = 0: pairs?",
        ["1", "Only (1,1)."],
        ["0", "The two 1s pair."],
        ["3", "Distances 2 exceed 0."],
      ),
      two(
        "Why sort first?",
        ["Window counting needs order; distances don't depend on order", "Correct."],
        ["Binary search needs sorted nums", "We search distances, not nums."],
        ["Not needed", "Needed for the window."],
      ),
    ],
    dryRun: {
      type: "answer",
      lo: 0,
      hi: 5,
      goal: "min",
      pred: (d) => pairsLE(d) >= 3,
      describe: (d) => `pairs with distance ≤ ${d}: ${pairsLE(d)} vs k = 3`,
      caption: "nums = [1,3,1] sorted [1,1,3], k = 3",
    },
  },
];
