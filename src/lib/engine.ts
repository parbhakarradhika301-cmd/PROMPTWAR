// Pure binary-search step generators used by dry runs and the visualizer.
export type ArrayMode =
  | "classic"
  | "lower"
  | "upper"
  | "floor"
  | "first"
  | "last"
  | "rotated"
  | "minRotated"
  | "peak"
  | "nearly";

export interface ArrayStep {
  low: number;
  high: number;
  mid: number | null;
  note: string;
  ans: number | null;
  final?: boolean;
}

export interface Run<S> {
  steps: S[];
  result: number;
}

export const MODE_LABELS: Record<ArrayMode, string> = {
  classic: "Classic search (find target)",
  lower: "Lower bound (first ≥ target)",
  upper: "Upper bound (first > target)",
  floor: "Floor (last ≤ target)",
  first: "First occurrence",
  last: "Last occurrence",
  rotated: "Search in rotated array",
  minRotated: "Minimum in rotated array",
  peak: "Peak element",
  nearly: "Nearly sorted search",
};

export function runArray(mode: ArrayMode, a: number[], t: number): Run<ArrayStep> {
  const n = a.length;
  const steps: ArrayStep[] = [];
  let low = 0;
  let high = n - 1;
  let ans: number | null =
    mode === "lower" || mode === "upper" ? n : mode === "minRotated" || mode === "peak" ? null : -1;
  const v = (i: number) => a[i] ?? Number.NaN;
  const rec = (mid: number | null, note: string) => steps.push({ low, high, mid, note, ans });
  const halfOpen = mode === "minRotated" || mode === "peak";

  if (n === 0) {
    steps.push({
      low: 0,
      high: -1,
      mid: null,
      note: "The array is empty, so there is nothing to search.",
      ans: -1,
      final: true,
    });
    return { steps, result: -1 };
  }
  rec(null, `Start: low = 0, high = ${n - 1}. The whole array is the search space.`);
  let stop = false;
  let guard = 0;
  while (!stop && (halfOpen ? low < high : low <= high) && guard++ < 500) {
    const mid = low + Math.floor((high - low) / 2);
    const m = v(mid);
    const base = `mid = ${low} + (${high} − ${low}) / 2 = ${mid}, a[mid] = ${m}. `;
    switch (mode) {
      case "classic":
        if (m === t) {
          ans = mid;
          rec(mid, base + `Equal to target ${t}: found at index ${mid}.`);
          stop = true;
        } else if (m < t) {
          rec(
            mid,
            base + `${m} < ${t}: target must be to the right, so low = mid + 1 = ${mid + 1}.`,
          );
          low = mid + 1;
        } else {
          rec(
            mid,
            base + `${m} > ${t}: target must be to the left, so high = mid − 1 = ${mid - 1}.`,
          );
          high = mid - 1;
        }
        break;
      case "lower":
      case "upper": {
        const ok = mode === "lower" ? m >= t : m > t;
        const sym = mode === "lower" ? "≥" : ">";
        if (ok) {
          ans = mid;
          rec(
            mid,
            base +
              `${m} ${sym} ${t}: index ${mid} is a candidate. Look left for an earlier one: high = ${mid - 1}.`,
          );
          high = mid - 1;
        } else {
          rec(
            mid,
            base +
              `${m} is not ${sym} ${t}: everything up to mid is too small, so low = ${mid + 1}.`,
          );
          low = mid + 1;
        }
        break;
      }
      case "floor":
        if (m <= t) {
          ans = mid;
          rec(
            mid,
            base + `${m} ≤ ${t}: candidate floor. Look right for a bigger one: low = ${mid + 1}.`,
          );
          low = mid + 1;
        } else {
          rec(mid, base + `${m} > ${t}: too big, so high = ${mid - 1}.`);
          high = mid - 1;
        }
        break;
      case "first":
        if (m === t) {
          ans = mid;
          rec(
            mid,
            base + `Match. Save index ${mid}, but an earlier match may exist: high = ${mid - 1}.`,
          );
          high = mid - 1;
        } else if (m < t) {
          rec(mid, base + `${m} < ${t}: low = ${mid + 1}.`);
          low = mid + 1;
        } else {
          rec(mid, base + `${m} > ${t}: high = ${mid - 1}.`);
          high = mid - 1;
        }
        break;
      case "last":
        if (m === t) {
          ans = mid;
          rec(
            mid,
            base + `Match. Save index ${mid}, but a later match may exist: low = ${mid + 1}.`,
          );
          low = mid + 1;
        } else if (m < t) {
          rec(mid, base + `${m} < ${t}: low = ${mid + 1}.`);
          low = mid + 1;
        } else {
          rec(mid, base + `${m} > ${t}: high = ${mid - 1}.`);
          high = mid - 1;
        }
        break;
      case "rotated": {
        const lo = v(low),
          hi = v(high);
        if (m === t) {
          ans = mid;
          rec(mid, base + `Equal to target: found at index ${mid}.`);
          stop = true;
        } else if (lo === m && m === hi) {
          rec(
            mid,
            base +
              `a[low] = a[mid] = a[high] = ${m}: we can't tell which half is sorted. Shrink both ends: low++, high−−.`,
          );
          low++;
          high--;
        } else if (lo <= m) {
          if (lo <= t && t < m) {
            rec(
              mid,
              base + `Left half [${lo}..${m}] is sorted and contains ${t}: high = ${mid - 1}.`,
            );
            high = mid - 1;
          } else {
            rec(
              mid,
              base +
                `Left half [${lo}..${m}] is sorted but doesn't contain ${t}: low = ${mid + 1}.`,
            );
            low = mid + 1;
          }
        } else {
          if (m < t && t <= hi) {
            rec(
              mid,
              base + `Right half [${m}..${hi}] is sorted and contains ${t}: low = ${mid + 1}.`,
            );
            low = mid + 1;
          } else {
            rec(
              mid,
              base +
                `Right half [${m}..${hi}] is sorted but doesn't contain ${t}: high = ${mid - 1}.`,
            );
            high = mid - 1;
          }
        }
        break;
      }
      case "nearly": {
        if (m === t) {
          ans = mid;
          rec(mid, base + `Found at mid.`);
          stop = true;
          break;
        }
        if (mid - 1 >= low && v(mid - 1) === t) {
          ans = mid - 1;
          rec(mid, base + `a[mid−1] = ${t}: found at index ${mid - 1}.`);
          stop = true;
          break;
        }
        if (mid + 1 <= high && v(mid + 1) === t) {
          ans = mid + 1;
          rec(mid, base + `a[mid+1] = ${t}: found at index ${mid + 1}.`);
          stop = true;
          break;
        }
        if (m < t) {
          rec(mid, base + `Checked mid−1, mid, mid+1. ${m} < ${t}, so skip two: low = ${mid + 2}.`);
          low = mid + 2;
        } else {
          rec(
            mid,
            base + `Checked mid−1, mid, mid+1. ${m} > ${t}, so skip two: high = ${mid - 2}.`,
          );
          high = mid - 2;
        }
        break;
      }
      case "minRotated": {
        const hi = v(high);
        if (m > hi) {
          rec(
            mid,
            base +
              `${m} > a[high] = ${hi}: the drop (minimum) is to the right of mid, so low = ${mid + 1}.`,
          );
          low = mid + 1;
        } else if (m < hi) {
          rec(
            mid,
            base +
              `${m} < a[high] = ${hi}: mid..high is sorted, minimum is at mid or left: high = mid = ${mid}.`,
          );
          high = mid;
        } else {
          rec(
            mid,
            base +
              `${m} = a[high]: duplicates hide the side. Drop high safely: high = ${high - 1}.`,
          );
          high--;
        }
        break;
      }
      case "peak": {
        const nx = v(mid + 1);
        if (m < nx) {
          rec(
            mid,
            base +
              `${m} < a[mid+1] = ${nx}: we're on a rising slope, a peak lies to the right: low = ${mid + 1}.`,
          );
          low = mid + 1;
        } else {
          rec(
            mid,
            base +
              `${m} > a[mid+1] = ${nx}: falling slope, mid could be the peak: high = mid = ${mid}.`,
          );
          high = mid;
        }
        break;
      }
    }
  }
  if (halfOpen) ans = low;
  const result = ans ?? -1;
  let msg: string;
  if (mode === "lower" || mode === "upper")
    msg =
      result === n
        ? `No such element: answer is n = ${n}.`
        : `Answer: index ${result} (value ${v(result)}).`;
  else if (mode === "minRotated")
    msg = `low = high = ${low}: minimum is ${v(low)} at index ${low}.`;
  else if (mode === "peak") msg = `low = high = ${low}: peak is ${v(low)} at index ${low}.`;
  else
    msg =
      result === -1
        ? mode === "floor"
          ? "No element ≤ target: answer is −1."
          : "low passed high: target is not present, answer −1."
        : `Answer: index ${result}.`;
  steps.push({ low, high, mid: null, note: msg, ans: result, final: true });
  return { steps, result };
}

export interface AnswerStep {
  low: number;
  high: number;
  mid: number | null;
  ok: boolean | null;
  note: string;
  ans: number;
  final?: boolean;
}

/** Binary search on answer: smallest x with pred(x) true (goal "min"), or largest (goal "max"). Returns -1 if none. */
export function runAnswer(
  lo: number,
  hi: number,
  goal: "min" | "max",
  pred: (x: number) => boolean,
  describe: (x: number) => string,
): Run<AnswerStep> {
  const steps: AnswerStep[] = [];
  let low = lo;
  let high = hi;
  let ans = -1;
  steps.push({
    low,
    high,
    mid: null,
    ok: null,
    ans,
    note: `Answer range is [${lo}, ${hi}]. We want the ${goal === "min" ? "smallest" : "largest"} value that works.`,
  });
  let guard = 0;
  while (low <= high && guard++ < 200) {
    const mid = low + Math.floor((high - low) / 2);
    const ok = pred(mid);
    const d = describe(mid);
    if (goal === "min") {
      if (ok) {
        ans = mid;
        steps.push({
          low,
          high,
          mid,
          ok,
          ans,
          note: `Try ${mid}: ${d}. Works. Save it and look for something smaller: high = ${mid - 1}.`,
        });
        high = mid - 1;
      } else {
        steps.push({
          low,
          high,
          mid,
          ok,
          ans,
          note: `Try ${mid}: ${d}. Doesn't work, so nothing smaller works either: low = ${mid + 1}.`,
        });
        low = mid + 1;
      }
    } else {
      if (ok) {
        ans = mid;
        steps.push({
          low,
          high,
          mid,
          ok,
          ans,
          note: `Try ${mid}: ${d}. Works. Save it and try bigger: low = ${mid + 1}.`,
        });
        low = mid + 1;
      } else {
        steps.push({
          low,
          high,
          mid,
          ok,
          ans,
          note: `Try ${mid}: ${d}. Fails, so anything bigger fails too: high = ${mid - 1}.`,
        });
        high = mid - 1;
      }
    }
  }
  steps.push({
    low,
    high,
    mid: null,
    ok: null,
    ans,
    final: true,
    note:
      ans === -1 ? "No value in the range works: answer −1." : `low passed high. Answer = ${ans}.`,
  });
  return { steps, result: ans };
}

/** Days are YYYY-MM-DD strings. Streak counts consecutive days ending today or yesterday. */
export function computeStreak(days: string[], today: string): number {
  const set = new Set(days);
  const d = new Date(today + "T00:00:00Z");
  if (!set.has(today)) d.setUTCDate(d.getUTCDate() - 1);
  let streak = 0;
  while (set.has(d.toISOString().slice(0, 10))) {
    streak++;
    d.setUTCDate(d.getUTCDate() - 1);
  }
  return streak;
}
