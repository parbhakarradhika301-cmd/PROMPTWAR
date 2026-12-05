import { useEffect, useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Bookmark, Check, Play, Eye, Lightbulb, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DifficultyBadge } from "@/components/academy/Difficulty";
import { AnswerReview } from "@/components/academy/AnswerReview";
import { dryRunFrames } from "@/lib/walkthrough";
import { DryRunPlayer } from "@/components/academy/DryRunPlayer";
import { CodeTabs } from "@/components/academy/CodeTabs";
import { Mcq } from "@/components/academy/Mcq";
import { MentorChat } from "@/components/academy/MentorChat";
import { getQuestion } from "@/data/questions";
import { patternName, POINTER_WHYS } from "@/data/patterns";
import type { Question } from "@/data/types";
import { getQ, progress, useProgress } from "@/lib/progress";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/questions/$slug")({
  loader: ({ params }) => {
    const q = getQuestion(params.slug);
    if (!q) throw notFound();
    return { slug: q.slug, title: q.title, difficulty: q.difficulty };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.title} — Binary Search Academy` },
          {
            name: "description",
            content: `Learn to solve ${loaderData.title} (${loaderData.difficulty}) step by step with hints, dry runs and an AI mentor.`,
          },
          { property: "og:title", content: `${loaderData.title} — Binary Search Academy` },
          { property: "og:description", content: `Guided lesson for ${loaderData.title}.` },
          { property: "og:type", content: "article" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: "Problem not found" }, { name: "robots", content: "noindex" }],
  }),
  notFoundComponent: () => (
    <div className="mx-auto max-w-md py-24 text-center">
      <h1 className="text-2xl font-semibold">Problem not found</h1>
      <Link to="/questions" className="mt-4 inline-block text-primary">
        Back to all problems
      </Link>
    </div>
  ),
  errorComponent: () => (
    <div className="mx-auto max-w-md py-24 text-center">
      This problem didn't load.{" "}
      <Link to="/questions" className="text-primary">
        Back to problems
      </Link>
    </div>
  ),
  component: Page,
});

const STEPS = [
  "Understand",
  "Identify pattern",
  "Think",
  "Hints",
  "Approaches",
  "Dry run",
  "Code",
  "Complexity",
  "Check understanding",
  "Solution",
];

function Page() {
  const { slug } = Route.useLoaderData();
  const q = getQuestion(slug);
  if (!q) return null;
  return <Lesson key={q.slug} q={q} />;
}

function Lesson({ q }: { q: Question }) {
  const p = useProgress();
  const st = getQ(p, q.slug);
  const [step, setStep] = useState(0);
  const [seed, setSeed] = useState<{ text: string; n: number } | null>(null);
  useEffect(() => {
    progress.start(q.slug);
  }, [q.slug]);
  const bm = p.bookmarks.includes(q.slug);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Link
        to="/questions"
        className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" /> All problems
      </Link>
      <div className="mb-6 flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
            <DifficultyBadge d={q.difficulty} />
            <span className="text-muted-foreground">
              {patternName(q.pattern)} · {q.source}
            </span>
            {st.status === "completed" && (
              <span className="flex items-center gap-1 text-success">
                <Check className="size-3.5" /> Completed
              </span>
            )}
          </div>
          <h1 className="text-3xl font-semibold sm:text-4xl">{q.title}</h1>
        </div>
        <Button variant="secondary" size="sm" onClick={() => progress.toggleBookmark(q.slug)}>
          <Bookmark className={cn("size-4", bm && "fill-primary text-primary")} />
          {bm ? "Bookmarked" : "Bookmark"}
        </Button>
        <Button size="sm" onClick={() => setStep(9)}>
          <Eye className="size-4" /> Show solution
        </Button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2 border-y py-3">
        <Button onClick={() => setStep(8)}>
          Try this problem <ArrowRight />
        </Button>
        <Button variant="secondary" onClick={() => setStep(5)}>
          <Play /> Animated explanation
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            setSeed({
              text: "I have a doubt about this problem. Please help me understand the concept without giving the answer.",
              n: Date.now(),
            });
            document
              .getElementById("problem-mentor")
              ?.scrollIntoView({ block: "start", behavior: "smooth" });
          }}
        >
          <Lightbulb /> Ask a doubt
        </Button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[200px_minmax(0,1fr)_360px]">
        <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Lesson steps">
          {STEPS.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => setStep(i)}
              className={cn(
                "flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-left text-sm",
                step === i
                  ? "bg-accent text-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <span
                className={cn(
                  "flex size-5 items-center justify-center rounded-full font-mono text-[10px]",
                  i < step ? "bg-primary text-primary-foreground" : "border",
                )}
              >
                {i + 1}
              </span>
              {s}
            </button>
          ))}
        </nav>
        <section className="min-w-0 space-y-6">
          <div className="rounded-lg border bg-card p-5">
            <p className="leading-relaxed">{q.statement}</p>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {q.examples.map((e, i) => (
                <div key={i} className="rounded-lg bg-muted/60 p-3 font-mono text-xs">
                  <p>
                    <span className="text-muted-foreground">Input:</span> {e.input}
                  </p>
                  <p>
                    <span className="text-muted-foreground">Output:</span> {e.output}
                  </p>
                  {e.explain && <p className="mt-1 font-sans text-muted-foreground">{e.explain}</p>}
                </div>
              ))}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {q.constraints.map((c) => (
                <li key={c} className="font-mono">
                  {c}
                </li>
              ))}
            </ul>
          </div>
          <div key={step} className="animate-pop space-y-4">
            <h2 className="text-2xl font-semibold">
              Step {step + 1}: {STEPS[step]}
            </h2>
            <StepBody step={step} q={q} onAskMentor={(text) => setSeed({ text, n: Date.now() })} />
          </div>
          <div className="flex justify-between">
            <Button variant="secondary" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
              <ArrowLeft className="size-4" /> Previous
            </Button>
            {step < 9 && (
              <Button onClick={() => setStep((s) => s + 1)}>
                Next step <ArrowRight className="size-4" />
              </Button>
            )}
          </div>
        </section>
        <div id="problem-mentor" className="min-w-0 scroll-mt-40">
          <MentorChat
            className="h-[600px] lg:sticky lg:top-20"
            kind="problem"
            id={q.slug}
            seed={seed}
            greeting={`Let's solve **${q.title}** together. Before any code: in your own words, what are we given and what do we need to find?`}
            suggestions={[
              "Explain the concept",
              "Give me a hint",
              "Here's my approach…",
              "Why binary search here?",
            ]}
          />
        </div>
      </div>
    </div>
  );
}

function StepBody({
  step,
  q,
  onAskMentor,
}: {
  step: number;
  q: Question;
  onAskMentor: (t: string) => void;
}) {
  const p = useProgress();
  const st = getQ(p, q.slug);
  switch (step) {
    case 0: {
      const u = q.understand;
      return (
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            ["What is given?", u.given],
            ["What do we need to find?", u.find],
            ["Expected output", u.output],
            ["Why binary search?", u.why],
          ].map(([h, t]) => (
            <div key={h} className="rounded-lg border bg-card p-4">
              <p className="mb-1 text-sm font-semibold text-primary">{h}</p>
              <p className="text-sm text-muted-foreground">{t}</p>
            </div>
          ))}
          {u.analogy && (
            <div className="rounded-lg border border-dashed p-4 sm:col-span-2">
              <p className="mb-1 text-sm font-semibold">Real-world analogy</p>
              <p className="text-sm text-muted-foreground">{u.analogy}</p>
            </div>
          )}
        </div>
      );
    }
    case 1:
      return <Identify q={q} />;
    case 2:
      return <Think q={q} />;
    case 3:
      return <Hints q={q} />;
    case 4:
      return (
        <div className="space-y-3">
          {q.approaches.map((a, i) => (
            <div key={a.name} className="rounded-lg border bg-card p-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-sans text-lg font-semibold">
                  Approach {i + 1}: {a.name}
                </h3>
                <span className="font-mono text-xs text-muted-foreground">
                  Time {a.time} · Space {a.space}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                <b className="text-foreground">Intuition:</b> {a.intuition}
              </p>
              <ol className="mt-2 list-decimal space-y-0.5 pl-5 text-sm">
                {a.steps.map((s) => (
                  <li key={s}>{s}</li>
                ))}
              </ol>
              <p className="mt-2 text-sm text-muted-foreground">
                <b className="text-foreground">Verdict:</b> {a.verdict}
              </p>
            </div>
          ))}
        </div>
      );
    case 5:
      return <DryRunPlayer spec={q.dryRun} />;
    case 6:
      return (
        <div className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            {POINTER_WHYS.map((w) => (
              <div key={w.q} className="rounded-lg border bg-card p-3">
                <p className="font-mono text-sm font-semibold text-primary">{w.q}</p>
                <p className="text-sm text-muted-foreground">{w.a}</p>
              </div>
            ))}
          </div>
          <p className="text-sm">
            This problem uses{" "}
            <code className="rounded bg-muted px-1.5 font-mono">while (low {q.loop} high)</code>.
          </p>
          {st.solution ? (
            <CodeTabs cpp={q.cpp} py={q.py} />
          ) : (
            <Locked onShow={() => progress.showSolution(q.slug)} />
          )}
        </div>
      );
    case 7:
      return (
        <div className="space-y-4">
          <p className="leading-relaxed text-muted-foreground">{q.complexity}</p>
          <div className="overflow-x-auto rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted text-left">
                <tr>
                  <th className="px-4 py-2">Approach</th>
                  <th className="px-4 py-2">Time</th>
                  <th className="px-4 py-2">Space</th>
                </tr>
              </thead>
              <tbody>
                {q.approaches.map((a) => (
                  <tr key={a.name} className="border-t">
                    <td className="px-4 py-2">{a.name}</td>
                    <td className="px-4 py-2 font-mono">{a.time}</td>
                    <td className="px-4 py-2 font-mono">{a.space}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="rounded-lg border bg-card p-4">
            <p className="mb-2 text-sm font-semibold">Edge cases to test</p>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {q.edge.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
          </div>
        </div>
      );
    case 8:
      return <Assess q={q} onAskMentor={onAskMentor} />;
    default:
      return (
        <div className="space-y-4">
          {st.solution ? (
            <>
              <div className="rounded-lg border bg-card p-4">
                <p className="font-semibold">{q.approaches[q.approaches.length - 1]?.name}</p>
                <ol className="mt-2 list-decimal pl-5 text-sm">
                  {q.approaches[q.approaches.length - 1]?.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ol>
              </div>
              <CodeTabs cpp={q.cpp} py={q.py} />
              <p className="text-sm text-muted-foreground">
                Viewing the solution doesn't complete the problem — pass the understanding check in
                step 9 to mark it done.
              </p>
            </>
          ) : (
            <Locked onShow={() => progress.showSolution(q.slug)} />
          )}
        </div>
      );
  }
}

function Locked({ onShow }: { onShow: () => void }) {
  return (
    <div className="rounded-lg border border-dashed p-8 text-center">
      <Lock className="mx-auto mb-2 size-6 text-muted-foreground" />
      <p className="mb-4 text-sm text-muted-foreground">
        Try the hints and the mentor first. When you're ready, reveal the full solution.
      </p>
      <Button onClick={onShow}>
        <Eye className="size-4" /> Show solution
      </Button>
    </div>
  );
}

const IDENT: { key: "sorted" | "monotonic" | "element" | "boundary" | "onAnswer"; q: string }[] = [
  { key: "sorted", q: "Is the input array sorted?" },
  { key: "monotonic", q: "Is there a monotonic condition (false…false, true…true)?" },
  { key: "element", q: "Are we searching for a specific element?" },
  { key: "boundary", q: "Are we looking for the first or last valid position/answer?" },
  { key: "onAnswer", q: "Is this binary search on the answer?" },
];

function Identify({ q }: { q: Question }) {
  const [ans, setAns] = useState<Record<string, boolean>>({});
  const [checked, setChecked] = useState(false);
  return (
    <div className="space-y-3">
      {IDENT.map((it) => {
        const truth = q.identify[it.key];
        return (
          <div
            key={it.key}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border bg-card p-3"
          >
            <p className="text-sm">{it.q}</p>
            <div className="flex gap-1.5">
              {[true, false].map((v) => (
                <button
                  key={String(v)}
                  type="button"
                  disabled={checked}
                  onClick={() => setAns((a) => ({ ...a, [it.key]: v }))}
                  className={cn(
                    "rounded-md border px-3 py-1 text-xs",
                    ans[it.key] === v && "border-primary bg-primary/15",
                    checked && truth === v && "border-success text-success",
                    checked &&
                      ans[it.key] === v &&
                      truth !== v &&
                      "border-destructive text-destructive",
                  )}
                >
                  {v ? "Yes" : "No"}
                </button>
              ))}
            </div>
          </div>
        );
      })}
      {!checked ? (
        <Button
          disabled={Object.keys(ans).length < IDENT.length}
          onClick={() => {
            setChecked(true);
            IDENT.forEach((it) => progress.answer(ans[it.key] === q.identify[it.key]));
          }}
        >
          Check my pattern reading
        </Button>
      ) : (
        <div className="rounded-lg border border-primary/40 bg-primary/10 p-4 text-sm">
          <b>Pattern: {patternName(q.pattern)}.</b> {q.identify.why}
        </div>
      )}
    </div>
  );
}

const MAX_TURNS = 3;
function Think({ q }: { q: Question }) {
  const [qi, setQi] = useState(0);
  const [turns, setTurns] = useState(0);
  const [answered, setAnswered] = useState<boolean | null>(null);
  const [clarified, setClarified] = useState(false);
  const [showClar, setShowClar] = useState(false);
  const cur = q.think[qi];
  const out = turns >= MAX_TURNS;
  if (!cur)
    return (
      <p className="rounded-lg border bg-card p-4 text-sm">
        You've worked through the thinking questions. Move on to hints, or tell the mentor your
        plan.
      </p>
    );
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>
          Question {qi + 1} of {q.think.length}
        </span>
        <span>
          Turns used {turns} / {MAX_TURNS}
        </span>
      </div>
      <div className="rounded-lg border bg-card p-4">
        <Mcq
          key={`${qi}-${turns}`}
          mcq={cur}
          showClarify={showClar}
          locked={out && answered === null}
          onAnswer={(c) => {
            setAnswered(c);
            setTurns((t) => t + 1);
            progress.answer(c);
          }}
        />
      </div>
      <div className="flex flex-wrap gap-2">
        {answered === false && !out && (
          <Button variant="secondary" onClick={() => setAnswered(null)}>
            Try again
          </Button>
        )}
        {(answered === true || out) && qi < q.think.length && (
          <Button
            onClick={() => {
              setQi((i) => i + 1);
              setAnswered(null);
            }}
          >
            {qi + 1 < q.think.length ? "Next question" : "Finish"}
          </Button>
        )}
        {!clarified && cur.c && (
          <Button
            variant="ghost"
            onClick={() => {
              setClarified(true);
              setShowClar(true);
            }}
          >
            Clarify this question (1 use)
          </Button>
        )}
      </div>
      {out && answered === false && (
        <p className="text-sm text-muted-foreground">
          Out of turns — the correct idea: <b className="text-foreground">{cur.o[cur.a]?.[0]}</b>.{" "}
          {cur.o[cur.a]?.[1]}
        </p>
      )}
    </div>
  );
}

function Hints({ q }: { q: Question }) {
  const p = useProgress();
  const used = getQ(p, q.slug).hints;
  return (
    <div className="space-y-3">
      {q.hints.map((h, i) =>
        used > i ? (
          <div key={i} className="flex gap-3 rounded-lg border bg-card p-4 text-sm">
            <Lightbulb className="size-5 shrink-0 text-primary" />
            <p>
              <b>
                Hint {i + 1}
                {i === 0 ? " — direction" : " — key observation"}:
              </b>{" "}
              {h}
            </p>
          </div>
        ) : (
          <Button
            key={i}
            variant={i === used ? "default" : "secondary"}
            disabled={i !== used}
            onClick={() => progress.useHint(q.slug, i + 1)}
          >
            <Lightbulb className="size-4" /> Reveal hint {i + 1}
          </Button>
        ),
      )}
      <p className="text-xs text-muted-foreground">
        Maximum 2 hints. They point the way without giving the answer.
      </p>
    </div>
  );
}

function Assess({ q, onAskMentor }: { q: Question; onAskMentor: (t: string) => void }) {
  const [res, setRes] = useState<(boolean | null)[]>(q.assess.map(() => null));
  const [round, setRound] = useState(0);
  const [picks, setPicks] = useState<(number | null)[]>(q.assess.map(() => null));
  const all = res.every((r) => r !== null);
  const passed = all && res.every((r) => r === true);
  useEffect(() => {
    if (passed) progress.complete(q.slug);
  }, [passed, q.slug]);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Answer these to complete the problem. Copying code isn't enough — we check pointer movement,
        edge cases and complexity.
      </p>
      {q.assess.map((m, i) => (
        <div key={`${round}-${i}`} className="rounded-lg border bg-card p-4">
          <Mcq
            mcq={m}
            onAnswer={(c, picked) => {
              setRes((r) => r.map((x, j) => (j === i ? c : x)));
              setPicks((r) => r.map((x, j) => (j === i ? picked : x)));
              progress.answer(c);
            }}
          />
        </div>
      ))}
      {all && (
        <AnswerReview
          key={round}
          frames={dryRunFrames(q.dryRun)}
          mistakes={q.assess.flatMap((m, i) => {
            const picked = picks[i];
            if (picked === null || picked === undefined || picked === m.a) return [];
            const chosen = m.o[picked];
            const correct = m.o[m.a];
            return chosen && correct
              ? [{ question: m.q, chosen: chosen[0], reason: chosen[1], correct: correct[0] }]
              : [];
          })}
        />
      )}
      {all &&
        (passed ? (
          <div className="rounded-lg border border-success/50 bg-success/10 p-4 text-sm">
            <b>Completed!</b> You understand this one. Explain your approach to the mentor to lock
            it in.
            <div className="mt-3">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => onAskMentor("I passed the check. Can I explain my approach to you?")}
              >
                Explain my approach to the mentor
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-sm">
            Not yet — review the explanations above, revisit the dry run, then retry.
            <div className="mt-3">
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setRes(q.assess.map(() => null));
                  setPicks(q.assess.map(() => null));
                  setRound((r) => r + 1);
                }}
              >
                Retry the check
              </Button>
            </div>
          </div>
        ))}
    </div>
  );
}
