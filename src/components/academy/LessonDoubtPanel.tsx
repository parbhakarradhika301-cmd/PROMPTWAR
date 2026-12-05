import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import {
  ChevronDown,
  GraduationCap,
  MessageCircleQuestion,
  RotateCcw,
  Send,
  WifiOff,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { CARD } from "@/data/concept-card";
import { MAX_HINTS, MAX_TURNS, NEW_RUN, type RunState } from "@/lib/tutor-flow";
import { tutorTurn } from "@/lib/tutor.functions";
import type { TurnResult } from "@/lib/tutor.server";
import { cn } from "@/lib/utils";

interface Msg {
  role: "learner" | "tutor";
  text: string;
  mode?: "ai" | "offline";
  action?: string;
}
const LABEL_STYLE: Record<string, string> = {
  "Demonstrated Understanding": "text-success",
  Developing: "text-ptr-mid",
  "Getting Started": "text-ptr-high",
};
const SUGGESTIONS = [
  "Why do we eliminate the middle number too?",
  "Why must the array be sorted?",
  "What do low and high mean?",
];

/** In-lesson doubts use the same application-enforced run as the main hackathon tutor. */
export function LessonDoubtPanel() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState<RunState>(NEW_RUN);
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [final, setFinal] = useState<TurnResult | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const call = useServerFn(tutorTurn);
  const mutation = useMutation({
    mutationFn: (value: { text: string; solutionButton: boolean }) =>
      call({
        data: {
          state,
          history: msgs.map((x) => ({ role: x.role, text: x.text.slice(0, 4000) })),
          text: value.text,
          solutionButton: value.solutionButton,
        },
      }),
    onSuccess: (response, value) => {
      if ("error" in response) {
        setError(response.error);
        return;
      }
      const result = response.result;
      setState(result.state);
      setMsgs((current) => [
        ...current,
        {
          role: "learner",
          text: value.solutionButton ? "(Show Solution)" : value.text || "(empty message)",
        },
        { role: "tutor", text: result.message, mode: result.mode, action: result.action },
      ]);
      if (result.state.done) setFinal(result);
      setText("");
    },
    onError: () =>
      setError("The tutor could not be reached. Your turn was not used; please try again."),
  });

  const send = (solutionButton: boolean) => {
    setError("");
    mutation.mutate({ text, solutionButton });
  };
  const reset = () => {
    setState(NEW_RUN);
    setMsgs([]);
    setFinal(null);
    setText("");
    setError("");
  };

  return (
    <section className="overflow-hidden rounded-3xl border border-primary/15 bg-card/65">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center gap-3 p-5 text-left"
        aria-expanded={open}
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
          <MessageCircleQuestion className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg font-bold">Have a doubt while watching?</span>
          <span className="mt-0.5 block text-xs leading-5 text-muted-foreground">
            Ask Professor Binary without leaving the lesson. Hints guide you; they do not simply
            give the answer.
          </span>
        </span>
        <ChevronDown
          className={cn(
            "size-5 shrink-0 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open && (
        <div className="border-t border-primary/10 p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <GraduationCap className="size-4 text-primary" />
              <p className="text-sm font-semibold">Professor Binary · lesson doubts</p>
            </div>
            <p className="font-mono text-[10px] text-muted-foreground">
              3 turns · 2 hints · 1 clarification
            </p>
          </div>

          <div
            className="max-h-96 space-y-3 overflow-y-auto rounded-2xl bg-stage/60 p-4"
            aria-live="polite"
          >
            <div className="max-w-[92%] rounded-2xl bg-muted px-3.5 py-2.5 text-sm leading-6">
              Let’s solve this together. Which step feels unclear? Ask your doubt, or explain how
              you think Binary Search finds {CARD.target}.
            </div>
            {msgs.map((msg, index) => (
              <div
                key={index}
                className={cn(
                  "max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-6",
                  msg.role === "learner"
                    ? "ml-auto whitespace-pre-wrap bg-primary text-primary-foreground"
                    : "bg-muted",
                )}
              >
                {msg.mode === "offline" && (
                  <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-destructive">
                    <WifiOff className="size-3" /> Offline mode · rule-based fallback
                  </p>
                )}
                {msg.role === "tutor" ? (
                  <div className="space-y-2 [&_li]:ml-4 [&_ol]:list-decimal [&_ul]:list-disc">
                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                  </div>
                ) : (
                  msg.text
                )}
              </div>
            ))}
            {mutation.isPending && (
              <div className="animate-pulse rounded-2xl bg-muted px-3.5 py-2.5 text-sm text-muted-foreground">
                Reading your doubt…
              </div>
            )}
          </div>

          {final?.state.label && (
            <div className="mt-4 rounded-2xl border border-primary/15 bg-primary/5 p-4">
              <p className={cn("font-display text-lg font-bold", LABEL_STYLE[final.state.label])}>
                {final.state.label}
              </p>
              {final.labelReason && (
                <p className="mt-1 text-xs leading-5 text-muted-foreground">{final.labelReason}</p>
              )}
              {final.nextStep && (
                <p className="mt-2 text-sm">
                  <b>Your next step:</b> {final.nextStep}
                </p>
              )}
              {final.reference && (
                <div className="mt-3 overflow-x-auto rounded-xl border bg-card">
                  <table className="w-full text-left font-mono text-xs">
                    <thead className="bg-muted">
                      <tr>
                        {["Step", "Low", "High", "Mid", "Value", "Decision"].map((heading) => (
                          <th key={heading} className="px-3 py-2">
                            {heading}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {CARD.reference.map((row) => (
                        <tr key={row.it} className="border-t">
                          <td className="px-3 py-1.5">{row.it}</td>
                          <td className="px-3">{row.low}</td>
                          <td className="px-3">{row.high}</td>
                          <td className="px-3">{row.mid}</td>
                          <td className="px-3">{row.value}</td>
                          <td className="px-3 font-sans">{row.decision}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-2 text-xs text-muted-foreground">
            <span className="rounded-full border px-2.5 py-1">
              Turns {state.turn}/{MAX_TURNS}
            </span>
            <span className="rounded-full border px-2.5 py-1">
              Hints {state.hints}/{MAX_HINTS}
            </span>
            <span className="rounded-full border px-2.5 py-1">
              Clarification {state.clarified ? "used" : "available"}
            </span>
          </div>

          {error && (
            <p className="mt-3 text-xs text-destructive" role="alert">
              {error}
            </p>
          )}
          {state.done ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button onClick={reset}>
                <RotateCcw /> Start new run
              </Button>
              <Button asChild variant="outline">
                <Link to="/tutor">Open full tutor</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setText(suggestion)}
                    disabled={mutation.isPending}
                    className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground hover:border-primary hover:text-foreground"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
              <Textarea
                className="mt-3"
                rows={3}
                maxLength={2000}
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder="Type your doubt or explain your approach…"
                aria-label="Lesson doubt"
                disabled={mutation.isPending}
              />
              <div className="mt-2 flex flex-wrap gap-2">
                <Button
                  className="flex-1"
                  disabled={mutation.isPending}
                  onClick={() => send(false)}
                >
                  <Send /> Submit · turn {state.turn + 1} of {MAX_TURNS}
                </Button>
                <Button
                  variant="secondary"
                  disabled={mutation.isPending}
                  onClick={() => send(true)}
                >
                  Show solution
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
}
