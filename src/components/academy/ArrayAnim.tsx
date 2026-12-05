import { cn } from "@/lib/utils";

interface Props {
  arr: number[];
  low: number;
  high: number;
  mid: number | null;
  found?: number | null;
  showRange?: boolean;
  compact?: boolean;
}

/** Animated array: cells outside [low, high] fade and get hatched; pointers slide under the cells; mid drops in above. */
export function ArrayAnim({
  arr,
  low,
  high,
  mid,
  found = null,
  showRange = true,
  compact = false,
}: Props) {
  const n = Math.max(arr.length, 1);
  const pos = (i: number) => `${((Math.min(Math.max(i, -0.6), n - 0.4) + 0.5) / n) * 100}%`;
  const crossed = low > high;
  return (
    <div className="w-full overflow-x-auto pb-1">
      <div
        className="relative mx-auto"
        style={{ minWidth: `${n * (compact ? 2.4 : 3.2)}rem`, maxWidth: `${n * 4.5}rem` }}
      >
        <div className="relative h-8">
          {mid !== null && mid >= 0 && mid < n && (
            <div
              key={mid}
              className="absolute top-0 -translate-x-1/2 animate-pop text-center transition-[left] duration-500 motion-reduce:transition-none"
              style={{ left: pos(mid) }}
            >
              <span className="rounded-md bg-ptr-mid px-2 py-0.5 font-mono text-xs font-bold text-primary-foreground">
                mid
              </span>
              <div className="mx-auto h-2 w-px bg-ptr-mid" />
            </div>
          )}
        </div>
        <div
          className="grid gap-1.5"
          style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
        >
          {arr.map((v, i) => {
            const inRange = !showRange || (i >= low && i <= high);
            const isMid = i === mid;
            const isFound = i === found;
            return (
              <div key={i} className="flex flex-col items-center gap-1">
                <div
                  className={cn(
                    "flex w-full items-center justify-center rounded-lg border font-mono font-semibold transition-all duration-500 motion-reduce:transition-none",
                    compact ? "h-10 text-sm" : "h-12 text-base",
                    inRange
                      ? "border-border bg-card text-foreground"
                      : "bg-hatch border-transparent text-muted-foreground/60 line-through opacity-50",
                    isMid &&
                      !isFound &&
                      "z-10 scale-110 border-ptr-mid bg-ptr-mid/15 text-ptr-mid shadow-lg",
                    isFound && "z-10 scale-110 border-success bg-success/20 text-success shadow-lg",
                  )}
                >
                  {v}
                </div>
                <span className="font-mono text-[10px] text-muted-foreground">{i}</span>
              </div>
            );
          })}
        </div>
        <div className="relative mt-1 h-14" aria-hidden>
          {showRange && (
            <>
              <Marker
                label="low"
                value={low}
                left={pos(low)}
                cls="bg-ptr-low text-background"
                top={crossed ? 28 : 0}
              />
              <Marker
                label="high"
                value={high}
                left={pos(high)}
                cls="bg-ptr-high text-background"
                top={low === high || crossed ? (crossed ? 0 : 28) : 0}
              />
            </>
          )}
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        low {low}, high {high}
        {mid !== null ? `, mid ${mid}` : ""}
      </p>
    </div>
  );
}

function Marker({
  label,
  value,
  left,
  cls,
  top,
}: {
  label: string;
  value: number;
  left: string;
  cls: string;
  top: number;
}) {
  return (
    <div
      className="absolute -translate-x-1/2 text-center transition-all duration-500 motion-reduce:transition-none"
      style={{ left, top }}
    >
      <div
        className={cn(
          "mx-auto h-0 w-0 border-x-[6px] border-b-[7px] border-x-transparent",
          label === "low" ? "border-b-ptr-low" : "border-b-ptr-high",
        )}
      />
      <span
        className={cn(
          "whitespace-nowrap rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold",
          cls,
        )}
      >
        {label}={value}
      </span>
    </div>
  );
}
