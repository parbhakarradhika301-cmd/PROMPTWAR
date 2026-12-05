import { cn } from "@/lib/utils";

/** Answer-space view for binary search on answer: candidates lo..hi, current window, mid and verdict. */
export function NumberLine({
  lo,
  hi,
  low,
  high,
  mid,
  ok,
  ans,
}: {
  lo: number;
  hi: number;
  low: number;
  high: number;
  mid: number | null;
  ok: boolean | null;
  ans: number;
}) {
  const span = hi - lo + 1;
  const pct = (x: number) => `${((x - lo + 0.5) / span) * 100}%`;
  const cells = span <= 40 ? Array.from({ length: span }, (_, i) => lo + i) : null;
  return (
    <div className="w-full overflow-x-auto">
      <div
        className="relative mx-auto pb-14 pt-9"
        style={{ minWidth: cells ? `${span * 1.9}rem` : "100%" }}
      >
        {mid !== null && (
          <div
            className="absolute top-0 -translate-x-1/2 transition-[left] duration-500 motion-reduce:transition-none"
            style={{ left: pct(mid) }}
          >
            <span
              className={cn(
                "rounded-md px-2 py-0.5 font-mono text-xs font-bold text-primary-foreground",
                ok === false ? "bg-destructive" : ok ? "bg-success" : "bg-ptr-mid",
              )}
            >
              try {mid}
            </span>
          </div>
        )}
        {cells ? (
          <div
            className="grid gap-1"
            style={{ gridTemplateColumns: `repeat(${span}, minmax(0,1fr))` }}
          >
            {cells.map((x) => (
              <div
                key={x}
                className={cn(
                  "flex h-10 items-center justify-center rounded-md border font-mono text-xs transition-all duration-500",
                  x >= low && x <= high
                    ? "bg-card"
                    : "bg-hatch border-transparent text-muted-foreground/50 opacity-60",
                  x === mid && "scale-110 border-ptr-mid text-ptr-mid",
                  x === ans && "border-success text-success",
                )}
              >
                {x}
              </div>
            ))}
          </div>
        ) : (
          <div className="relative h-10 rounded-md bg-hatch">
            <div
              className="absolute inset-y-0 rounded-md border bg-card transition-all duration-500"
              style={{
                left: `${((low - lo) / span) * 100}%`,
                width: `${(Math.max(0, high - low + 1) / span) * 100}%`,
              }}
            />
            <span className="absolute left-1 top-2 font-mono text-xs text-muted-foreground">
              {lo}
            </span>
            <span className="absolute right-1 top-2 font-mono text-xs text-muted-foreground">
              {hi}
            </span>
          </div>
        )}
        <span
          className="absolute bottom-6 -translate-x-1/2 rounded-md bg-ptr-low px-1.5 font-mono text-[11px] font-bold text-background transition-all duration-500"
          style={{ left: pct(Math.min(Math.max(low, lo), hi)) }}
        >
          low={low}
        </span>
        <span
          className="absolute bottom-0 -translate-x-1/2 rounded-md bg-ptr-high px-1.5 font-mono text-[11px] font-bold text-background transition-all duration-500"
          style={{ left: pct(Math.min(Math.max(high, lo), hi)) }}
        >
          high={high}
        </span>
      </div>
      <p className="text-center text-xs text-muted-foreground">
        Best answer so far:{" "}
        <b className="font-mono text-success">{ans === -1 ? "none yet" : ans}</b>
      </p>
    </div>
  );
}
