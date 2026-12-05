import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import { Eye, GraduationCap, RotateCcw, Send, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrayAnim } from "@/components/academy/ArrayAnim";
import { DryRunPlayer } from "@/components/academy/DryRunPlayer";
import { CARD } from "@/data/concept-card";
import { MAX_HINTS, MAX_TURNS, NEW_RUN, type RunState } from "@/lib/tutor-flow";
import { tutorTurn } from "@/lib/tutor.functions";
import type { TurnResult } from "@/lib/tutor.server";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/tutor")({
  head: () => ({
    meta: [
      { title: "AI Tutor — Teach, Don't Tell | Binary Search Academy" },
      {
        name: "description",
        content:
          "Explain how binary search finds 31. The AI tutor guides you with at most two hints in three turns, then labels your understanding.",
      },
      { property: "og:title", content: "AI Binary Search Tutor — Teach, Don't Tell" },
      {
        property: "og:description",
        content: "A Socratic AI tutor with strict turn and hint limits.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Tutor,
});

interface Msg {
  role: "learner" | "tutor";
  text: string;
  mode?: "ai" | "offline";
  action?: string;
}
const ACTION_TAG: Record<string, string> = {
  hint1: "Hint 1",
  hint2: "Hint 2",
  clarify: "Clarifying question",
  redirect: "Redirect",
  retry: "Try again",
  summary: "Summary",
  solution: "Worked solution",
};
const LABEL_STYLE: Record<string, string> = {
  "Demonstrated Understanding": "border-success bg-success/10 text-success",
  Developing: "border-primary bg-primary/10 text-primary",
  "Getting Started": "border-ptr-high bg-ptr-high/10 text-ptr-high",
};

function Tutor() {
  const [state, setState] = useState<RunState>(NEW_RUN);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [final, setFinal] = useState<TurnResult | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const call = useServerFn(tutorTurn);
  const m = useMutation({
    mutationFn: (v: { text: string; solutionButton: boolean }) =>
      call({
        data: {
          state,
          history: msgs.map((x) => ({ role: x.role, text: x.text.slice(0, 4000) })),
          text: v.text,
          solutionButton: v.solutionButton,
        },
      }),
    onSuccess: (res, v) => {
      if ("error" in res) {
        setError(res.error);
        return;
      }
      const r = res.result;
      setState(r.state);
      setMsgs((x) => [
        ...x,
        {
          role: "learner",
          text: v.solutionButton ? "(Show Solution)" : v.text || "(empty message)",
        },
        { role: "tutor", text: r.message, mode: r.mode, action: r.action },
      ]);
      if (r.state.done) setFinal(r);
      setText("");
    },
    onError: () =>
      setError(
        "The tutor couldn't be reached. Check your connection and send again — this didn't use a turn.",
      ),
  });
  const send = (solutionButton: boolean) => {
    setError("");
    m.mutate({ text, solutionButton });
  };
  const reset = () => {
    setState(NEW_RUN);
    setMsgs([]);
    setFinal(null);
    setText("");
    setError("");
  };

  return (
    <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_420px]">
      <section className="min-w-0 space-y-5">
        <div>
          <p className="font-mono text-xs text-primary">Teach, don't tell</p>
          <h1 className="text-3xl font-semibold sm:text-4xl">
            Explain how Binary Search finds {CARD.target}
          </h1>
          <p className="mt-2 text-muted-foreground">{CARD.objective}</p>
        </div>
        <div className="rounded-2xl border bg-card p-5">
          <p className="mb-3 text-sm">
            Sorted array · target <b className="font-mono text-primary">{CARD.target}</b>
          </p>
          <ArrayAnim
            arr={[...CARD.array]}
            low={0}
            high={CARD.array.length - 1}
            mid={null}
            showRange={false}
          />
          <p className="mt-2 text-sm font-medium">Your answer should include:</p>
          <ol className="mt-1 list-decimal space-y-0.5 pl-5 text-sm text-muted-foreground">
            <li>The initial values of low and high.</li>
            <li>The mid index and its array element in every iteration.</li>
            <li>How low or high changes after each comparison.</li>
            <li>The final index where the target is found.</li>
            <li>The number of middle elements inspected.</li>
          </ol>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <Counter label="Turns used" value={`${state.turn} / ${MAX_TURNS}`} />
          <Counter label="Hints given" value={`${state.hints} / ${MAX_HINTS}`} />
          <Counter label="Clarification" value={state.clarified ? "used" : "available"} />
        </div>
        {final && final.state.label && (
          <div className="animate-pop space-y-4 rounded-2xl border bg-card p-5">
            <div
              className={cn(
                "inline-flex rounded-full border px-3 py-1 text-sm font-semibold",
                LABEL_STYLE[final.state.label],
              )}
            >
              {final.state.label}
            </div>
            <p className="text-sm">
              <b>Why:</b> {final.labelReason}
            </p>
            {final.reference && (
              <div className="overflow-x-auto rounded-xl border">
                <table className="w-full text-left font-mono text-xs">
                  <thead className="bg-muted">
                    <tr>
                      {["Iteration", "Low", "High", "Mid", "Array[Mid]", "Decision"].map((h) => (
                        <th key={h} className="px-3 py-2">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {CARD.reference.map((r) => (
                      <tr key={r.it} className="border-t">
                        <td className="px-3 py-1.5">{r.it}</td>
                        <td className="px-3">{r.low}</td>
                        <td className="px-3">{r.high}</td>
                        <td className="px-3">{r.mid}</td>
                        <td className="px-3">{r.value}</td>
                        <td className="px-3 font-sans">{r.decision}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="rounded-xl bg-muted/60 p-3 text-sm">
              <b>Your next step:</b> {final.nextStep}
            </p>
            <div>
              <p className="mb-2 text-sm font-medium">
                See it happen — the discarded half fades away each step:
              </p>
              <DryRunPlayer
                spec={{
                  type: "array",
                  mode: "classic",
                  arr: [...CARD.array],
                  target: CARD.target,
                  caption: "Narrated review of the Concept Card problem",
                }}
              />
            </div>
            <Button onClick={reset}>
              <RotateCcw className="size-4" /> Start new run
            </Button>
          </div>
        )}
      </section>

      <section className="flex h-[720px] min-h-0 flex-col rounded-2xl border bg-card lg:sticky lg:top-20">
        <div className="flex items-center gap-2 border-b px-4 py-3">
          <div className="flex size-8 items-center justify-center rounded-full bg-primary/15 text-primary">
            <GraduationCap className="size-4" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold">Professor Binary</p>
            <p className="text-xs text-muted-foreground">AI tutor · guides, doesn't tell</p>
          </div>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
          <div className="rounded-2xl bg-muted px-3.5 py-2.5 text-sm">
            Let's solve this together. Write how Binary Search would find <b>{CARD.target}</b> in
            the array — or tell me where you're stuck. You have {MAX_TURNS} turns.
          </div>
          {msgs.map((x, i) => (
            <div
              key={i}
              className={cn(
                "max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm",
                x.role === "learner"
                  ? "ml-auto whitespace-pre-wrap bg-primary text-primary-foreground"
                  : "bg-muted",
              )}
            >
              {x.role === "tutor" && (
                <div className="mb-1 flex flex-wrap gap-1.5 text-[10px] font-semibold uppercase tracking-wide">
                  {x.action && <span className="text-primary">{ACTION_TAG[x.action]}</span>}
                  {x.mode === "offline" && (
                    <span className="flex items-center gap-1 text-destructive">
                      <WifiOff className="size-3" /> Offline mode (rule-based fallback)
                    </span>
                  )}
                </div>
              )}
              {x.role === "tutor" ? (
                <div className="space-y-2 [&_li]:ml-4 [&_ol]:list-decimal [&_ul]:list-disc">
                  <ReactMarkdown>{x.text}</ReactMarkdown>
                </div>
              ) : (
                x.text
              )}
            </div>
          ))}
          {m.isPending && (
            <div className="animate-pulse rounded-2xl bg-muted px-3.5 py-2.5 text-sm text-muted-foreground">
              Reading your answer…
            </div>
          )}
        </div>
        <div className="space-y-2 border-t p-3">
          {error && (
            <p className="text-xs text-destructive" role="alert">
              {error}
            </p>
          )}
          {state.done ? (
            <Button className="w-full" onClick={reset}>
              <RotateCcw className="size-4" /> Start new run
            </Button>
          ) : (
            <>
              <Textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                rows={4}
                maxLength={2000}
                placeholder="e.g. low = 0, high = 8. Iteration 1: mid = …"
                disabled={m.isPending}
                aria-label="Your answer"
              />
              <div className="flex gap-2">
                <Button className="flex-1" disabled={m.isPending} onClick={() => send(false)}>
                  <Send className="size-4" /> Submit (turn {state.turn + 1} of {MAX_TURNS})
                </Button>
                <Button variant="secondary" disabled={m.isPending} onClick={() => send(true)}>
                  <Eye className="size-4" /> Show solution
                </Button>
              </div>
            </>
          )}
          <p className="text-[11px] text-muted-foreground">
            Every message counts as a turn. New to this?{" "}
            <Link to="/learn" className="text-primary underline">
              Watch the visual lesson first
            </Link>
            .
          </p>
        </div>
      </section>
    </div>
  );
}

function Counter({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border bg-card px-3 py-2">
      <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="font-mono font-semibold">{value}</p>
    </div>
  );
}
