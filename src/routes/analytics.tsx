import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { LEVELS, MISCONCEPTIONS, PRACTICE, getPractice } from "@/data/practice";
import { QUESTIONS } from "@/data/questions";
import { analytics, EMPTY_SESSION, learnerLevel } from "@/lib/practice-engine";
import { saveSession, useSession } from "@/lib/practice-store";
import { progress, streakOf, useProgress } from "@/lib/progress";
import { cn, fmtTime } from "@/lib/utils";

export const Route = createFileRoute("/analytics")({
  head: () => ({
    meta: [
      { title: "Your Analytics — Binary Search Academy" },
      {
        name: "description",
        content: "Questions done, wrong answers, repeats, average time and weak spots.",
      },
      { property: "og:title", content: "Your Binary Search Analytics" },
      { property: "og:description", content: "Track accuracy, speed and the concepts to repeat." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Analytics,
});

function Analytics() {
  const session = useSession();
  const prog = useProgress();
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  const a = analytics(
    session,
    PRACTICE.length,
    LEVELS.map((l) => l.level),
  );
  const solved = QUESTIONS.filter((q) => prog.q[q.slug]?.status === "completed").length;
  const recent = session.attempts.slice(-30);
  const maxMs = Math.max(1, ...recent.map((r) => r.ms));
  if (!hydrated)
    return <div className="mx-auto max-w-6xl px-4 py-10 text-muted-foreground">Loading…</div>;

  const cards = [
    ["Questions done", `${a.done} / ${a.total}`],
    ["Total attempts", a.attempts],
    ["Wrong answers", a.wrong],
    ["Repeated questions", a.repeats],
    ["Accuracy", a.attempts ? `${Math.round(a.accuracy * 100)}%` : "—"],
    ["Average time", a.avgMs ? fmtTime(a.avgMs) : "—"],
    ["Mastered", a.mastered],
    ["Learning streak", `${streakOf(prog)} day${streakOf(prog) === 1 ? "" : "s"}`],
  ] as const;

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-4xl font-semibold">Your analytics</h1>
          <p className="text-muted-foreground">Everything is saved in this browser.</p>
        </div>
        <Button asChild>
          <Link to="/practice">
            {a.pending.length ? `Continue — ${a.pending.length} to repeat` : "Continue practice"}
          </Link>
        </Button>
      </div>
      {(() => {
        const lv = learnerLevel(a, Object.fromEntries(LEVELS.map((l) => [l.level, l.count])));
        return (
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border bg-card p-5">
            <div className="flex gap-1.5">
              {(["Beginner", "Intermediate", "Pro"] as const).map((n) => (
                <span
                  key={n}
                  className={cn(
                    "rounded-full border px-3 py-1 text-sm",
                    lv.level === n
                      ? "border-primary bg-primary/15 font-semibold text-foreground"
                      : "text-muted-foreground",
                  )}
                >
                  {n}
                </span>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              {lv.level ? (
                <>
                  <b className="text-foreground">
                    You're {lv.level === "Intermediate" ? "an" : "a"} {lv.level}.
                  </b>{" "}
                  {lv.reason}
                </>
              ) : (
                lv.reason
              )}
            </p>
          </div>
        );
      })()}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {cards.map(([l, v]) => (
          <div key={l} className="rounded-2xl border bg-card p-4">
            <p className="text-xs uppercase tracking-wide text-muted-foreground">{l}</p>
            <p className="mt-1 font-mono text-2xl font-semibold">{v}</p>
          </div>
        ))}
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="mb-4 text-xl font-semibold">Progress by level</h2>
          <div className="space-y-4">
            {LEVELS.map((l) => {
              const s = a.byLevel.find((x) => x.level === l.level);
              return (
                <div key={l.level}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span>
                      L{l.level} · {l.name}
                    </span>
                    <span className="font-mono text-muted-foreground">
                      {s?.done ?? 0}/{l.count} ·{" "}
                      {s?.attempts ? Math.round((s.correct / s.attempts) * 100) : 0}% ·{" "}
                      {s?.avgMs ? fmtTime(s.avgMs) : "—"}
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <div
                      className="h-full bg-primary"
                      style={{ width: `${((s?.done ?? 0) / l.count) * 100}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="mb-4 text-xl font-semibold">Weak spots</h2>
          {a.weakTags.length === 0 ? (
            <p className="text-sm text-muted-foreground">No mistakes recorded yet.</p>
          ) : (
            <ul className="space-y-2">
              {a.weakTags.map((t) => (
                <li
                  key={t.tag}
                  className="flex items-center justify-between rounded-lg bg-muted/60 px-3 py-2 text-sm"
                >
                  <span>{MISCONCEPTIONS[t.tag] ?? t.tag}</span>
                  <span className="font-mono text-destructive">{t.wrong} wrong</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5">
        <h2 className="mb-1 text-xl font-semibold">Time per attempt</h2>
        <p className="mb-4 text-sm text-muted-foreground">
          Last {recent.length} attempts. Red = wrong, striped = a repeat.
        </p>
        {recent.length === 0 ? (
          <p className="text-sm text-muted-foreground">No attempts yet.</p>
        ) : (
          <div className="flex h-40 items-end gap-1">
            {recent.map((r, i) => (
              <div
                key={i}
                title={`${r.id}: ${fmtTime(r.ms)}`}
                className={cn(
                  "min-w-1 flex-1 rounded-t",
                  r.correct ? "bg-primary" : "bg-destructive",
                  r.repeat && "bg-hatch",
                )}
                style={{ height: `${Math.max(4, (r.ms / maxMs) * 100)}%` }}
              />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="mb-3 text-xl font-semibold">Coming back for another try</h2>
          {a.pending.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing waiting. Great work.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {a.pending.map((p) => (
                <li
                  key={p.id}
                  className="flex justify-between gap-3 rounded-lg bg-muted/60 px-3 py-2"
                >
                  <span className="min-w-0 truncate">{getPractice(p.id)?.question}</span>
                  <span className="shrink-0 text-muted-foreground">
                    {p.reason === "wrong" ? "wrong" : "slow"} · in{" "}
                    {Math.max(0, p.dueAt - a.attempts)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="mb-3 text-xl font-semibold">Repeat improvement</h2>
          {a.improvements.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Repeats will show your first vs latest time here.
            </p>
          ) : (
            <ul className="space-y-2 text-sm">
              {a.improvements.map((m) => (
                <li key={m.id} className="flex justify-between rounded-lg bg-muted/60 px-3 py-2">
                  <span className="font-mono">{m.id}</span>
                  <span
                    className={cn(
                      "font-mono",
                      m.lastMs < m.firstMs ? "text-success" : "text-muted-foreground",
                    )}
                  >
                    {fmtTime(m.firstMs)} → {fmtTime(m.lastMs)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="rounded-2xl border bg-card p-5">
        <h2 className="mb-1 text-xl font-semibold">Interview problems</h2>
        <p className="text-sm text-muted-foreground">
          {solved} of {QUESTIONS.length} solved with the understanding check passed.
        </p>
      </section>
      <button
        type="button"
        className="text-xs text-muted-foreground underline"
        onClick={() => {
          if (window.confirm("Reset all practice and progress?")) {
            saveSession(EMPTY_SESSION);
            progress.reset();
          }
        }}
      >
        Reset all progress
      </button>
    </div>
  );
}
