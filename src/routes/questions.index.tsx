import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bookmark, CheckCircle2, Circle, CircleDashed, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { DifficultyBadge } from "@/components/academy/Difficulty";
import { QUESTIONS } from "@/data/questions";
import { patternName } from "@/data/patterns";
import { getQ, progress, streakOf, useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

const FILTERS = [
  "all",
  "easy",
  "medium",
  "hard",
  "not-started",
  "in-progress",
  "completed",
  "bookmarked",
] as const;
type Filter = (typeof FILTERS)[number];

export const Route = createFileRoute("/questions/")({
  validateSearch: (search: Record<string, unknown>): { filter?: Filter; q?: string } => {
    const f = search["filter"];
    const out: { filter?: Filter; q?: string } = {};
    if ((FILTERS as readonly string[]).includes(String(f)) && f !== "all") out.filter = f as Filter;
    if (typeof search["q"] === "string" && search["q"]) out.q = search["q"];
    return out;
  },
  head: () => ({
    meta: [
      { title: "Binary Search Problems — Easy, Medium, Hard" },
      {
        name: "description",
        content: `${QUESTIONS.length} curated binary search interview problems with a guided 10-step tutor.`,
      },
      { property: "og:title", content: "Binary Search Problem Bank" },
      {
        property: "og:description",
        content: "Curated Easy, Medium and Hard binary search problems.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Questions,
});

const LABEL: Record<Filter, string> = {
  all: "All",
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
  "not-started": "Not started",
  "in-progress": "In progress",
  completed: "Completed",
  bookmarked: "Bookmarked",
};

function Questions() {
  const search = Route.useSearch();
  const filter: Filter = search.filter ?? "all";
  const q = search.q ?? "";
  const navigate = Route.useNavigate();
  const p = useProgress();
  const [text, setText] = useState(q);
  useEffect(() => setText(q), [q]);

  const list = QUESTIONS.filter((x) => {
    const st = getQ(p, x.slug).status;
    const ok =
      filter === "all" ||
      (filter === "easy" && x.difficulty === "Easy") ||
      (filter === "medium" && x.difficulty === "Medium") ||
      (filter === "hard" && x.difficulty === "Hard") ||
      filter === st ||
      (filter === "bookmarked" && p.bookmarks.includes(x.slug));
    return (
      ok &&
      (q === "" ||
        x.title.toLowerCase().includes(q.toLowerCase()) ||
        patternName(x.pattern).toLowerCase().includes(q.toLowerCase()))
    );
  });
  const done = QUESTIONS.filter((x) => getQ(p, x.slug).status === "completed").length;
  const byD = (["Easy", "Medium", "Hard"] as const).map((d) => ({
    d,
    total: QUESTIONS.filter((x) => x.difficulty === d).length,
    done: QUESTIONS.filter((x) => x.difficulty === d && getQ(p, x.slug).status === "completed")
      .length,
  }));

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10">
      <div className="rounded-3xl border border-primary/15 bg-card/65 p-6 shadow-stage sm:p-8">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          {QUESTIONS.length} guided problems · Easy → Medium → Hard
        </p>
        <h1 className="mt-3 text-4xl font-bold">Choose your level. Start solving.</h1>
        <p className="mt-3 max-w-2xl leading-7 text-muted-foreground">
          Every question includes a visual dry run, two progressive hints, explained approaches and
          a knowledge check. Pick a level below or open any question from the list.
        </p>
      </div>
      <div className="grid gap-3 md:grid-cols-[repeat(3,minmax(0,1fr))_1.3fr]">
        {byD.map((b) => (
          <Link
            key={b.d}
            to="/questions"
            search={{ filter: b.d.toLowerCase() as Filter }}
            className={cn(
              "rounded-2xl border bg-card p-4 transition-all hover:-translate-y-0.5 hover:border-primary/35",
              filter === b.d.toLowerCase() && "border-primary bg-primary/8",
            )}
          >
            <div className="flex justify-between text-sm">
              <DifficultyBadge d={b.d} />
              <span className="font-mono text-muted-foreground">
                {b.done}/{b.total}
              </span>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              {b.total} questions · click to filter
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className={cn(
                  "h-full",
                  b.d === "Easy" ? "bg-easy" : b.d === "Medium" ? "bg-medium" : "bg-hard",
                )}
                style={{ width: `${(b.done / b.total) * 100}%` }}
              />
            </div>
          </Link>
        ))}
        <div className="grid grid-cols-3 gap-2 rounded-2xl border bg-card p-4 text-center">
          <div>
            <p className="font-mono text-xl font-semibold">{done}</p>
            <p className="text-xs text-muted-foreground">Completed</p>
          </div>
          <div>
            <p className="font-mono text-xl font-semibold">{QUESTIONS.length - done}</p>
            <p className="text-xs text-muted-foreground">Remaining</p>
          </div>
          <div>
            <p className="font-mono text-xl font-semibold">
              {p.answered ? `${Math.round((p.correct / p.answered) * 100)}%` : "—"}
            </p>
            <p className="text-xs text-muted-foreground">Accuracy · {streakOf(p)}d streak</p>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <Link
              key={f}
              to="/questions"
              search={(prev) => ({ ...prev, filter: f })}
              className={cn(
                "rounded-full border px-3 py-1 text-sm",
                filter === f
                  ? "border-primary bg-primary/15 text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {LABEL[f]}
            </Link>
          ))}
        </div>
        <form
          className="relative md:ml-auto md:w-64"
          onSubmit={(e) => {
            e.preventDefault();
            void navigate({ search: (prev) => ({ ...prev, q: text }) });
          }}
        >
          <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
          <Input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onBlur={() => void navigate({ search: (prev) => ({ ...prev, q: text }) })}
            placeholder="Search title or pattern"
            className="pl-9"
            aria-label="Search problems"
          />
        </form>
      </div>
      <div className="overflow-hidden rounded-2xl border">
        {list.length === 0 && (
          <p className="p-8 text-center text-muted-foreground">No problems match this filter.</p>
        )}
        {list.map((x, i) => {
          const st = getQ(p, x.slug).status;
          const bm = p.bookmarks.includes(x.slug);
          return (
            <div
              key={x.slug}
              className={cn(
                "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 bg-card px-4 py-3 sm:grid-cols-[auto_minmax(0,1fr)_auto_auto_auto]",
                i > 0 && "border-t",
              )}
            >
              <Button
                variant="ghost"
                size="icon"
                onClick={() => progress.toggleCompletion(x.slug)}
                aria-label={`${st === "completed" ? "Mark incomplete" : "Mark complete"}: ${x.title}`}
                aria-pressed={st === "completed"}
                title={st === "completed" ? "Mark incomplete" : "Mark complete"}
                className="size-10 shrink-0 [&_svg]:size-5"
              >
                {st === "completed" ? (
                  <CheckCircle2 className="text-success" />
                ) : st === "in-progress" ? (
                  <CircleDashed className="text-primary" />
                ) : (
                  <Circle className="text-muted-foreground/40" />
                )}
              </Button>
              <Link to="/questions/$slug" params={{ slug: x.slug }} className="min-w-0">
                <p className="truncate font-medium hover:text-primary">{x.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {patternName(x.pattern)} · {x.source}
                </p>
              </Link>
              <span className="hidden sm:block">
                <DifficultyBadge d={x.difficulty} />
              </span>
              <span className="hidden text-xs text-muted-foreground sm:block">
                {st.replace("-", " ")}
              </span>
              <button
                type="button"
                onClick={() => progress.toggleBookmark(x.slug)}
                aria-label={bm ? "Remove bookmark" : "Bookmark"}
                className="rounded-md p-1.5 hover:bg-accent"
              >
                <Bookmark
                  className={cn(
                    "size-4",
                    bm ? "fill-primary text-primary" : "text-muted-foreground",
                  )}
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
