import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DryRunPlayer } from "@/components/academy/DryRunPlayer";
import { MODE_LABELS, type ArrayMode } from "@/lib/engine";
import type { DryRun } from "@/data/types";

export const Route = createFileRoute("/visualizer")({
  head: () => ({
    meta: [
      { title: "Binary Search Visualizer — Binary Search Academy" },
      {
        name: "description",
        content:
          "Enter your own sorted array and target and watch binary search step by step, including binary search on the answer.",
      },
      { property: "og:title", content: "Binary Search Visualizer" },
      { property: "og:description", content: "Animate binary search on your own input." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Visualizer,
});

const parse = (s: string) =>
  s
    .split(/[\s,]+/)
    .filter(Boolean)
    .map(Number);
const SORTED_MODES: ArrayMode[] = ["classic", "lower", "upper", "floor", "first", "last"];

function Visualizer() {
  const [arrText, setArrText] = useState("2, 5, 8, 12, 16, 23, 38, 56, 72, 91");
  const [target, setTarget] = useState("23");
  const [mode, setMode] = useState<ArrayMode>("classic");
  const [spec, setSpec] = useState<DryRun | null>({
    type: "array",
    mode: "classic",
    arr: [2, 5, 8, 12, 16, 23, 38, 56, 72, 91],
    target: 23,
    caption: "Classic search for 23",
  });
  const [err, setErr] = useState("");

  const [piles, setPiles] = useState("3, 6, 7, 11");
  const [hours, setHours] = useState("8");
  const answerSpec = useMemo<DryRun | string>(() => {
    const p = parse(piles);
    const h = Number(hours);
    if (
      !p.length ||
      p.some((x) => !Number.isInteger(x) || x < 1) ||
      !Number.isInteger(h) ||
      h < p.length
    )
      return "Piles must be positive whole numbers, and hours must be at least the number of piles.";
    if (p.length > 30 || Math.max(...p) > 100000)
      return "Keep it to 30 piles of up to 100,000 bananas.";
    const hrs = (k: number) => p.reduce((t, x) => t + Math.ceil(x / k), 0);
    return {
      type: "answer",
      lo: 1,
      hi: Math.max(...p),
      goal: "min",
      pred: (k) => hrs(k) <= h,
      describe: (k) => `hours at speed ${k} = ${hrs(k)} vs ${h}`,
      caption: `Slowest speed to eat [${p.join(", ")}] in ${h} hours`,
    };
  }, [piles, hours]);

  function start() {
    const a = parse(arrText);
    const t = Number(target);
    if (!a.length || a.some(Number.isNaN)) return setErr("Enter numbers separated by commas.");
    if (a.length > 24) return setErr("Use at most 24 numbers so every cell fits on screen.");
    if (a.some((v, i) => i > 0 && v < (a[i - 1] ?? v)))
      return setErr("Binary search needs a sorted array — sort it ascending first.");
    if (Number.isNaN(t)) return setErr("Enter a numeric target.");
    setErr("");
    setSpec({
      type: "array",
      mode,
      arr: a,
      target: t,
      caption: `${MODE_LABELS[mode]} — target ${t}`,
    });
  }

  return (
    <div className="mx-auto max-w-5xl space-y-10 px-4 py-10">
      <div>
        <h1 className="text-4xl font-semibold">Visualizer</h1>
        <p className="text-muted-foreground">
          Your input, animated. Play, pause, or step one iteration at a time.
        </p>
      </div>
      <section className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px_220px_auto] sm:items-end">
          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">Sorted array</span>
            <Input
              value={arrText}
              onChange={(e) => setArrText(e.target.value)}
              className="font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">Target</span>
            <Input
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              className="font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">Algorithm</span>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value as ArrayMode)}
              className="h-9 w-full rounded-md border bg-background px-2 text-sm"
            >
              {SORTED_MODES.map((m) => (
                <option key={m} value={m}>
                  {MODE_LABELS[m]}
                </option>
              ))}
            </select>
          </label>
          <Button onClick={start}>Start</Button>
        </div>
        {err && (
          <p className="text-sm text-destructive" role="alert">
            {err}
          </p>
        )}
        {spec && (
          <DryRunPlayer
            key={JSON.stringify(
              spec.type === "array" ? [spec.arr, spec.target, spec.mode] : spec.caption,
            )}
            spec={spec}
          />
        )}
      </section>
      <section className="space-y-4">
        <div>
          <h2 className="text-2xl font-semibold">Binary search on the answer</h2>
          <p className="text-sm text-muted-foreground">
            Koko Eating Bananas: search over speeds, not over the array.
          </p>
        </div>
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_140px]">
          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">Piles</span>
            <Input value={piles} onChange={(e) => setPiles(e.target.value)} className="font-mono" />
          </label>
          <label className="space-y-1">
            <span className="text-xs text-muted-foreground">Hours</span>
            <Input value={hours} onChange={(e) => setHours(e.target.value)} className="font-mono" />
          </label>
        </div>
        {typeof answerSpec === "string" ? (
          <p className="text-sm text-destructive">{answerSpec}</p>
        ) : (
          <DryRunPlayer key={answerSpec.caption} spec={answerSpec} />
        )}
      </section>
    </div>
  );
}
