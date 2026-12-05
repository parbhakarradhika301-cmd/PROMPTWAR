import { useState } from "react";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { ReviewFrame } from "@/lib/walkthrough";
import { AnimatedWalkthrough } from "./AnimatedWalkthrough";

export function AnswerReview({
  frames,
  mistakes,
}: {
  frames: ReviewFrame[];
  mistakes: { question: string; chosen: string; reason: string; correct: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [approach, setApproach] = useState("");
  return (
    <div className="space-y-4 border-t pt-5">
      <h3 className="text-xl font-semibold">Let’s review your thinking</h3>
      {mistakes.map((m, i) => (
        <div key={i} className="border-l-2 border-destructive pl-4 text-sm leading-6">
          <p className="font-medium">{m.question}</p>
          <p className="text-muted-foreground">Your answer: {m.chosen}</p>
          <p>{m.reason}</p>
          <p className="mt-1 text-success">Correct answer: {m.correct}</p>
        </div>
      ))}
      <label className="block space-y-2">
        <span className="text-sm font-medium">What approach did you use?</span>
        <Textarea
          value={approach}
          onChange={(e) => setApproach(e.target.value)}
          placeholder="I checked the middle, then…"
        />
      </label>
      {!open ? (
        <Button onClick={() => setOpen(true)}>
          <Play /> Watch full animated explanation
        </Button>
      ) : (
        <AnimatedWalkthrough frames={frames} caption="Step-by-step answer review" />
      )}
    </div>
  );
}
