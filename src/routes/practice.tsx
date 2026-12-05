import { useEffect, useMemo, useRef, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock, Lightbulb, Repeat, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AnswerReview } from "@/components/academy/AnswerReview";
import { practiceFrames } from "@/lib/walkthrough";
import { ArrayAnim } from "@/components/academy/ArrayAnim";
import { MentorChat } from "@/components/academy/MentorChat";
import { LEVELS, PRACTICE, fieldLabel, getPractice, type PracticeQ } from "@/data/practice";
import {
  analytics,
  grade,
  nextQuestionId,
  recordAttempt,
  REPEAT_GAP,
  type Pending,
} from "@/lib/practice-engine";
import { getSession, saveSession, useSession } from "@/lib/practice-store";
import { cn, fmtTime } from "@/lib/utils";

export const Route = createFileRoute("/practice")({
  head: () => ({
    meta: [
      { title: "Adaptive Binary Search Practice — Binary Search Academy" },
      {
        name: "description",
        content:
          "50 questions from foundations to advanced. Missed or slow questions come back until you master them.",
      },
      { property: "og:title", content: "Adaptive Binary Search Practice" },
      {
        property: "og:description",
        content: "50 adaptive questions with hints, a timer and an AI mentor.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Practice,
});

const ORDER = PRACTICE.map((q) => q.id);
interface Result {
  wrongKeys: string[];
  scheduled: Pending | null;
  improved: boolean | null;
  ms: number;
}

function Practice() {
  const session = useSession();
  const next = useMemo(() => nextQuestionId(session, ORDER), [session]);
  const [current, setCurrent] = useState<{ id: string; repeat: boolean } | null>(null);
  const [result, setResult] = useState<Result | null>(null);
  const [round, setRound] = useState(0);
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => setHydrated(true), []);
  useEffect(() => {
    if (!result) setCurrent(next);
  }, [next, result]);

  const stats = analytics(
    session,
    PRACTICE.length,
    LEVELS.map((l) => l.level),
  );
  if (!hydrated)
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 text-muted-foreground">
        Loading your session…
      </div>
    );
  const q = current ? getPractice(current.id) : undefined;

  if (!q) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Trophy className="mx-auto mb-4 size-14 text-primary" />
        <h1 className="text-4xl font-semibold">Binary Search Master</h1>
        <p className="mt-3 text-muted-foreground">
          You've completed all {PRACTICE.length} questions, and every repeat is cleared.{" "}
          {stats.attempts} attempts, {Math.round(stats.accuracy * 100)}% accuracy,{" "}
          {fmtTime(stats.avgMs)} average per question.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button asChild>
            <Link to="/analytics">See full analytics</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link to="/questions">Try interview problems</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <StatsStrip
        done={stats.done}
        wrong={stats.wrong}
        repeats={stats.repeats}
        avg={stats.avgMs}
        pending={stats.pending.length}
      />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <QuestionCard
          key={`${q.id}-${round}`}
          q={q}
          repeat={current?.repeat ?? false}
          result={result}
          onSubmit={(given, ms, hints) => {
            const wrongKeys = grade(q.answer, given);
            const r = recordAttempt(
              getSession(),
              {
                id: q.id,
                correct: wrongKeys.length === 0,
                ms,
                hints,
                level: q.level,
                tag: q.misconceptionTag,
              },
              Date.now(),
            );
            setResult({ wrongKeys, scheduled: r.scheduled, improved: r.improved, ms });
            saveSession(r.session);
          }}
          onNext={() => {
            setResult(null);
            setRound((r) => r + 1);
          }}
        />
        <MentorChat
          className="h-[640px] lg:sticky lg:top-20"
          kind="practice"
          id={q.id}
          greeting={`Let's solve this together. Read the question and tell me what you notice first — or ask me any doubt. I'll guide you, not give it away.`}
          suggestions={["I don't understand the question", "Give me a hint", "Explain the concept"]}
        />
      </div>
    </div>
  );
}

function StatsStrip({
  done,
  wrong,
  repeats,
  avg,
  pending,
}: {
  done: number;
  wrong: number;
  repeats: number;
  avg: number;
  pending: number;
}) {
  const items = [
    { label: "Questions done", value: `${done}/${PRACTICE.length}` },
    { label: "Wrong answers", value: wrong },
    { label: "Repeats done", value: repeats },
    { label: "Waiting to repeat", value: pending },
    { label: "Avg time", value: avg ? fmtTime(avg) : "—" },
  ];
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
      {items.map((i) => (
        <div key={i.label} className="rounded-xl border bg-card px-3 py-2">
          <p className="text-[11px] uppercase tracking-wide text-muted-foreground">{i.label}</p>
          <p className="font-mono text-lg font-semibold">{i.value}</p>
        </div>
      ))}
      <div className="col-span-2 h-1.5 overflow-hidden rounded-full bg-muted sm:col-span-5">
        <div
          className="h-full bg-primary transition-all"
          style={{ width: `${(done / PRACTICE.length) * 100}%` }}
        />
      </div>
    </div>
  );
}

function QuestionCard({
  q,
  repeat,
  result,
  onSubmit,
  onNext,
}: {
  q: PracticeQ;
  repeat: boolean;
  result: Result | null;
  onSubmit: (given: Record<string, string>, ms: number, hints: number) => void;
  onNext: () => void;
}) {
  const start = useRef(Date.now());
  const [elapsed, setElapsed] = useState(0);
  const [given, setGiven] = useState<Record<string, string>>({});
  const [hints, setHints] = useState(0);
  useEffect(() => {
    start.current = Date.now();
    const t = setInterval(() => setElapsed(Date.now() - start.current), 1000);
    return () => clearInterval(t);
  }, []);
  const fields = typeof q.answer === "object" ? Object.entries(q.answer) : null;
  const ready =
    q.type === "mcq"
      ? !!given["value"]
      : fields
        ? fields.every(([k]) => (given[k] ?? "").trim() !== "")
        : (given["value"] ?? "").trim() !== "";
  const level = LEVELS.find((l) => l.level === q.level);

  return (
    <div className="space-y-5 rounded-2xl border bg-card p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-primary/15 px-2 py-0.5 font-medium text-primary">
          Level {q.level} · {level?.name}
        </span>
        <span className="font-mono text-muted-foreground">{q.id}</span>
        {repeat && (
          <span className="flex items-center gap-1 rounded-full bg-ptr-high/15 px-2 py-0.5 text-ptr-high">
            <Repeat className="size-3" /> Repeat — beat your last time
          </span>
        )}
        <span className="ml-auto flex items-center gap-1 font-mono text-muted-foreground">
          <Clock className="size-3.5" />
          {fmtTime(result ? result.ms : elapsed)}
        </span>
      </div>
      <h1 className="font-sans text-xl font-semibold leading-relaxed">{q.question}</h1>
      {q.array && q.array.length <= 16 && (
        <ArrayAnim
          arr={q.array}
          low={0}
          high={q.array.length - 1}
          mid={null}
          showRange={false}
          compact
        />
      )}

      {q.type === "mcq" && q.options && (
        <div className="space-y-2">
          {q.options.map((o) => {
            const chosen = given["value"] === o.id;
            const isAns = result && o.id === q.answer;
            return (
              <button
                key={o.id}
                type="button"
                disabled={!!result}
                onClick={() => setGiven({ value: o.id })}
                className={cn(
                  "flex w-full items-start gap-3 rounded-xl border p-3 text-left text-sm transition-colors",
                  !result && "hover:border-primary",
                  chosen && !result && "border-primary bg-primary/10",
                  result && isAns && "border-success bg-success/10",
                  result && chosen && !isAns && "border-destructive bg-destructive/10",
                )}
              >
                <span className="font-mono font-bold text-muted-foreground">{o.id}</span>
                <span>{o.text}</span>
              </button>
            );
          })}
        </div>
      )}
      {q.type !== "mcq" && (
        <div className="grid gap-3 sm:grid-cols-2">
          {(fields ?? [["value", q.answer] as const]).map(([k, v]) => (
            <label key={k} className="space-y-1">
              <span className="text-xs text-muted-foreground">
                {fields ? fieldLabel(k) : "Your answer"}
              </span>
              {typeof v === "boolean" ? (
                <div className="flex gap-2">
                  {["true", "false"].map((b) => (
                    <Button
                      key={b}
                      type="button"
                      size="sm"
                      variant={given[k] === b ? "default" : "secondary"}
                      disabled={!!result}
                      onClick={() => setGiven((g) => ({ ...g, [k]: b }))}
                    >
                      {b === "true" ? "Yes" : "No"}
                    </Button>
                  ))}
                </div>
              ) : (
                <Input
                  value={given[k] ?? ""}
                  disabled={!!result}
                  inputMode={typeof v === "number" ? "numeric" : "text"}
                  onChange={(e) => setGiven((g) => ({ ...g, [k]: e.target.value }))}
                  className={cn(
                    "font-mono",
                    result &&
                      (result.wrongKeys.includes(k) ? "border-destructive" : "border-success"),
                  )}
                />
              )}
              {result && result.wrongKeys.includes(k) && (
                <span className="text-xs text-success">Correct: {String(v)}</span>
              )}
            </label>
          ))}
        </div>
      )}

      {hints > 0 && (
        <div className="space-y-2">
          {q.hints.slice(0, hints).map((h, i) => (
            <p key={i} className="flex gap-2 rounded-lg border border-dashed p-3 text-sm">
              <Lightbulb className="size-4 shrink-0 text-primary" />
              <span>
                <b>Hint {i + 1}:</b> {h}
              </span>
            </p>
          ))}
        </div>
      )}

      {!result ? (
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={!ready}
            onClick={() => onSubmit(given, Date.now() - start.current, hints)}
          >
            Check answer
          </Button>
          <Button
            variant="secondary"
            disabled={hints >= q.hints.length}
            onClick={() => setHints((h) => h + 1)}
          >
            <Lightbulb className="size-4" /> Hint ({q.hints.length - hints} left)
          </Button>
        </div>
      ) : (
        <Feedback q={q} result={result} given={given} onNext={onNext} />
      )}
    </div>
  );
}

function Feedback({
  q,
  result,
  given,
  onNext,
}: {
  q: PracticeQ;
  result: Result;
  given: Record<string, string>;
  onNext: () => void;
}) {
  const ok = result.wrongKeys.length === 0;
  return (
    <div className="animate-pop space-y-4">
      <div
        className={cn(
          "rounded-xl border p-4",
          ok ? "border-success/50 bg-success/10" : "border-destructive/50 bg-destructive/10",
        )}
      >
        <p className="font-semibold">
          {ok ? "Correct!" : "Not quite."}{" "}
          <span className="font-normal text-muted-foreground">({fmtTime(result.ms)})</span>
        </p>
        {!ok && q.hints[0] && (
          <p className="mt-1 text-sm">
            <b>Think about it:</b> {q.hints[q.hints.length - 1]}
          </p>
        )}
        <p className="mt-2 text-sm text-muted-foreground">
          <b className="text-foreground">Why:</b> {q.explanation}
        </p>
        {result.improved === true && (
          <p className="mt-2 text-sm text-success">
            You beat your previous attempt on this question. Cleared from your repeat list.
          </p>
        )}
        {result.scheduled && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-ptr-high">
            <Repeat className="size-4" />
            {result.scheduled.reason === "wrong"
              ? "This question will come back"
              : "You took longer than usual here — it will come back"}{" "}
            after {REPEAT_GAP} more questions.
          </p>
        )}
        {ok && (
          <p className="mt-2 text-sm">
            Tell Professor Binary which approach you used — explaining it locks in the idea.
          </p>
        )}
      </div>
      <AnswerReview
        frames={practiceFrames(q)}
        mistakes={result.wrongKeys.map((key) => ({
          question: key === "value" ? q.question : fieldLabel(key),
          chosen: given[key] ?? "No answer",
          reason: q.explanation,
          correct:
            typeof q.answer === "object"
              ? String(q.answer[key])
              : (q.options?.find((o) => o.id === q.answer)?.text ?? String(q.answer)),
        }))}
      />
      {q.trace && (
        <div className="overflow-x-auto rounded-xl border">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                {["step", "low", "high", "mid", "value", "compare", "action"].map((h) => (
                  <th key={h} className="px-3 py-2 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {q.trace.map((t) => (
                <tr key={t.step} className="border-t">
                  <td className="px-3 py-1.5">{t.step}</td>
                  <td className="px-3 text-ptr-low">{t.low}</td>
                  <td className="px-3 text-ptr-high">{t.high}</td>
                  <td className="px-3 text-ptr-mid">{t.mid}</td>
                  <td className="px-3">{t.value}</td>
                  <td className="px-3">{t.comparison}</td>
                  <td className="px-3">{t.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <Button onClick={onNext}>
        Next question <ArrowRight className="size-4" />
      </Button>
    </div>
  );
}
