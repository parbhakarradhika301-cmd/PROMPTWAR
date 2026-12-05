import { useState } from "react";
import type { MCQ } from "@/data/types";
import { cn } from "@/lib/utils";
import { CheckCircle2, XCircle } from "lucide-react";

/** One multiple-choice question. Calls onAnswer once per pick; locked after `locked` becomes true. */
export function Mcq({
  mcq,
  onAnswer,
  locked,
  showClarify,
}: {
  mcq: MCQ;
  onAnswer: (correct: boolean, idx: number) => void;
  locked?: boolean;
  showClarify?: boolean;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div className="space-y-3">
      <p className="font-medium leading-relaxed">{mcq.q}</p>
      {showClarify && mcq.c && (
        <p className="rounded-lg border border-dashed p-2 text-sm text-muted-foreground">
          In other words: {mcq.c}
        </p>
      )}
      <div className="space-y-2">
        {mcq.o.map(([text, why], i) => {
          const chosen = picked === i;
          const right = i === mcq.a;
          return (
            <button
              key={i}
              type="button"
              disabled={locked || picked !== null}
              onClick={() => {
                setPicked(i);
                onAnswer(right, i);
              }}
              className={cn(
                "w-full rounded-xl border p-3 text-left text-sm transition-colors",
                picked === null && !locked ? "hover:border-primary hover:bg-accent" : "",
                chosen && right && "border-success bg-success/10",
                chosen && !right && "border-destructive bg-destructive/10",
              )}
            >
              <div className="flex items-start gap-2">
                {chosen &&
                  (right ? (
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />
                  ) : (
                    <XCircle className="mt-0.5 size-4 shrink-0 text-destructive" />
                  ))}
                <span>{text}</span>
              </div>
              {chosen && (
                <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{why}</p>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
