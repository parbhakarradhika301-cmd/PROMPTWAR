import { useMemo, useState } from "react";
import { runArray } from "@/lib/engine";
import { ArrayAnim } from "./ArrayAnim";
import { Controls } from "./Controls";
import { usePlayer } from "./usePlayer";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

type Branch = "equal" | "smaller" | "larger";
const BRANCHES: { id: Branch; title: string; action: string }[] = [
  { id: "equal", title: "a[mid] == target", action: "Found it — return mid" },
  { id: "smaller", title: "a[mid] < target", action: "Go right: low = mid + 1" },
  { id: "larger", title: "a[mid] > target", action: "Go left: high = mid − 1" },
];

/** Classic binary search, animated, with a decision panel and an optional predict-each-comparison mode. */
export function SearchPlayer({ arr, target }: { arr: number[]; target: number }) {
  const run = useMemo(() => runArray("classic", arr, target), [arr, target]);
  const [predict, setPredict] = useState(false);
  const [picks, setPicks] = useState<Record<number, Branch>>({});
  const step = run.steps[0] ? run.steps : [];
  const waiting = (i: number) => predict && step[i]?.mid != null && !picks[i];
  const p = usePlayer(step.length, 1600, waiting);
  const s = step[p.idx];
  if (!s) return null;
  const isWaiting = waiting(p.idx);
  const v = s.mid != null ? (arr[s.mid] ?? 0) : null;
  const branch: Branch | null =
    v == null ? null : v === target ? "equal" : v < target ? "smaller" : "larger";
  const comparisons = step.slice(0, p.idx + 1).filter((x) => x.mid != null).length;
  const remaining = Math.max(0, s.high - s.low + 1);
  const pick = picks[p.idx];

  return (
    <div className="space-y-5 rounded-2xl border bg-card p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
        <span>
          Target <b className="font-mono text-primary">{target}</b>
        </span>
        <span>
          Still possible <b className="font-mono">{s.final && run.result >= 0 ? 1 : remaining}</b>
        </span>
        <span>
          Comparisons <b className="font-mono">{comparisons}</b>
        </span>
        <label className="ml-auto flex items-center gap-2 text-muted-foreground">
          <Switch
            checked={predict}
            onCheckedChange={(c) => {
              setPredict(c);
              setPicks({});
              p.restart();
            }}
          />{" "}
          Let me predict each comparison
        </label>
      </div>
      <ArrayAnim
        arr={arr}
        low={s.final && run.result >= 0 ? run.result : s.low}
        high={s.final && run.result >= 0 ? run.result : s.high}
        mid={s.mid}
        found={
          s.final && run.result >= 0
            ? run.result
            : s.mid != null && branch === "equal" && !isWaiting
              ? s.mid
              : null
        }
      />
      <div className="grid gap-2 sm:grid-cols-3">
        {BRANCHES.map((b) => {
          const taken = !isWaiting && branch === b.id;
          const wrongPick = predict && pick === b.id && pick !== branch;
          return (
            <button
              key={b.id}
              type="button"
              disabled={!isWaiting}
              onClick={() => setPicks((x) => ({ ...x, [p.idx]: b.id }))}
              className={cn(
                "rounded-xl border p-3 text-left transition-all duration-300",
                isWaiting
                  ? "cursor-pointer hover:border-primary hover:bg-accent"
                  : "cursor-default",
                branch && !isWaiting ? (taken ? "border-primary bg-primary/10" : "opacity-35") : "",
                wrongPick && "border-dashed border-destructive opacity-100",
              )}
            >
              <div className="font-mono text-sm font-semibold">{b.title}</div>
              <div className="text-xs text-muted-foreground">{b.action}</div>
            </button>
          );
        })}
      </div>
      <div
        className="min-h-16 rounded-xl bg-muted/60 p-3 text-sm leading-relaxed"
        aria-live="polite"
      >
        {isWaiting && v != null ? (
          <span>
            mid = {s.low} + ({s.high} − {s.low}) / 2 = <b>{s.mid}</b>. Is{" "}
            <b className="font-mono">{v}</b> equal to, smaller than, or larger than{" "}
            <b className="font-mono">{target}</b>? Pick a path above.
          </span>
        ) : (
          <>
            {predict && pick && (
              <span
                className={cn(
                  "mr-2 font-semibold",
                  pick === branch ? "text-success" : "text-destructive",
                )}
              >
                {pick === branch ? "Correct!" : "Not quite —"}
              </span>
            )}
            {s.final && run.result === -1 ? (
              <span>
                low ({s.low}) has passed high ({s.high}). <b>Nothing is left to search</b>, so the
                answer is −1.
              </span>
            ) : (
              s.note
            )}
          </>
        )}
      </div>
      <Controls {...p} total={step.length} nextDisabled={isWaiting} />
    </div>
  );
}
