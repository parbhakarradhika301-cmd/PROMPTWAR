import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BookOpen, Check, Lightbulb, MousePointer2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchPlayer } from "@/components/academy/SearchPlayer";
import { EliminationLesson } from "@/components/academy/EliminationLesson";
import { LessonDoubtPanel } from "@/components/academy/LessonDoubtPanel";
import { CARD } from "@/data/concept-card";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/learn")({
  head: () => ({
    meta: [
      { title: "Binary Search for Complete Beginners — Visual Lesson" },
      {
        name: "description",
        content:
          "A detailed, plain-English animated lesson showing exactly how binary search eliminates impossible halves and finds a target.",
      },
      { property: "og:title", content: "Binary Search for Complete Beginners — Visual Lesson" },
      {
        property: "og:description",
        content: "Watch every comparison and elimination, then predict the next move yourself.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Learn,
});

const CHAPTERS = [
  {
    short: "Eliminate half",
    title: "The big idea: eliminate what cannot be the answer",
    kicker: "Start here · no jargon",
  },
  { short: "Predict a move", title: "Now you make the decisions", kicker: "Guided practice" },
  {
    short: "Target missing",
    title: "What happens when the number is not there?",
    kicker: "One last idea",
  },
  { short: "Recap", title: "You now understand binary search", kicker: "Your next step" },
] as const;

function Learn() {
  const [chapter, setChapter] = useState(0);
  const current = CHAPTERS[chapter];
  if (!current) return null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12">
      <header className="mx-auto mb-8 max-w-3xl text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3 py-1.5 text-xs font-semibold text-primary">
          <BookOpen className="size-3.5" /> Beginner lesson · about 4 minutes
        </div>
        <h1 className="text-4xl font-bold sm:text-5xl">Binary search, without the jargon.</h1>
        <p className="mt-4 text-base leading-7 text-muted-foreground">
          You do not need to know how to code. Just follow one target, watch each decision and see
          why whole groups can be ignored.
        </p>
      </header>

      <nav
        className="mb-8 grid grid-cols-2 gap-2 rounded-lg border border-primary/10 bg-card/55 p-2 sm:grid-cols-4"
        aria-label="Lesson chapters"
      >
        {CHAPTERS.map((item, index) => (
          <button
            key={item.short}
            type="button"
            onClick={() => setChapter(index)}
            className={cn(
              "flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-xs font-semibold transition-colors",
              chapter === index
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-primary/8 hover:text-foreground",
            )}
            aria-current={chapter === index ? "step" : undefined}
          >
            <span
              className={cn(
                "flex size-5 shrink-0 items-center justify-center rounded-full border text-[10px]",
                index < chapter && "border-primary bg-primary/15 text-primary",
              )}
            >
              {index < chapter ? <Check className="size-3" /> : index + 1}
            </span>
            {item.short}
          </button>
        ))}
      </nav>

      <div key={chapter} className="animate-pop">
        <div className="mb-6">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            {current.kicker}
          </p>
          <h2 className="mt-2 text-2xl font-bold sm:text-3xl">{current.title}</h2>
        </div>

        {chapter === 0 && <BigIdea />}
        {chapter === 1 && <PredictMove />}
        {chapter === 2 && <MissingTarget />}
        {chapter === 3 && <Recap />}
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-primary/10 pt-6">
        <Button
          variant="secondary"
          onClick={() => setChapter((value) => Math.max(0, value - 1))}
          disabled={chapter === 0}
        >
          <ArrowLeft /> Previous chapter
        </Button>
        {chapter < CHAPTERS.length - 1 ? (
          <Button onClick={() => setChapter((value) => value + 1)}>
            Next chapter <ArrowRight />
          </Button>
        ) : (
          <Button asChild>
            <Link to="/practice">
              Start practice <ArrowRight />
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}

function BigIdea() {
  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-3">
        <PlainCard
          icon={<BookOpen />}
          title="Think of a dictionary"
          text="If you open it near M and need the word ‘teacher’, you would not search A, B, C next. You know to move right."
        />
        <PlainCard
          icon={<MousePointer2 />}
          title="Binary search does that"
          text="It checks a middle value, uses the sorted order and moves directly to the only side that can contain the target."
        />
        <PlainCard
          icon={<Lightbulb />}
          title="Eliminate, don’t delete"
          text="Faded numbers are still in the array. We simply stop searching them because we have proved they cannot be the answer."
        />
      </div>
      <EliminationLesson />
      <LessonDoubtPanel />
      <div className="rounded-lg border border-ptr-mid/25 bg-ptr-mid/8 p-5 text-center">
        <p className="text-sm text-muted-foreground">The sentence worth remembering</p>
        <p className="mt-1 text-xl font-bold text-ptr-mid sm:text-2xl">
          Binary search is all about eliminating the other half.
        </p>
      </div>
    </div>
  );
}

function PredictMove() {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]">
      <SearchPlayer arr={[...CARD.array]} target={CARD.target} />
      <aside className="space-y-3">
        <PlainCard
          title="1. Turn on prediction"
          text="Use the switch above the array. Before each move, decide whether the middle value is equal to, smaller than or larger than 31."
        />
        <PlainCard
          title="2. Explain it aloud"
          text="Say: ‘31 is larger than 23, so the left side is impossible.’ Explaining the reason is more valuable than getting the click right."
        />
        <PlainCard
          title="3. Watch the edges"
          text="Low is the left edge of the possible group. High is its right edge. Eliminated numbers sit outside those edges."
        />
      </aside>
    </div>
  );
}

function MissingTarget() {
  return (
    <div className="space-y-5">
      <div className="mx-auto max-w-3xl rounded-lg border border-primary/10 bg-card/60 p-5 text-center">
        <p className="leading-7 text-secondary-foreground">
          Now search for <b className="font-mono text-primary">6</b>. Each comparison removes
          another impossible side. Eventually low passes high: there are no possible positions left,
          so 6 is not present.
        </p>
      </div>
      <SearchPlayer arr={[1, 3, 5, 7, 9, 11, 13]} target={6} />
    </div>
  );
}

function Recap() {
  const rules = [
    ["Sorted", "Numbers must be in order, smallest to largest."],
    ["Middle", "Check one value in the middle of the possible group."],
    ["Compare", "Equal means found. Too small means go right. Too large means go left."],
    ["Repeat", "Keep eliminating until you find the target or nothing remains."],
  ];
  return (
    <div className="mx-auto max-w-4xl">
      <div className="grid gap-3 sm:grid-cols-2">
        {rules.map(([title, text], index) => (
          <div key={title} className="rounded-lg border border-primary/10 bg-card/65 p-5">
            <span className="font-mono text-xs text-primary">0{index + 1}</span>
            <h3 className="mt-2 text-xl font-bold">{title}</h3>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{text}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-lg border border-primary/20 bg-primary/8 p-7 text-center">
        <h3 className="text-2xl font-bold">The best test: explain your own approach.</h3>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
          The AI tutor will ask how you would find 31, respond to your doubts and give hints without
          simply handing you the answer.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg">
            <Link to="/tutor">
              Explain it to the tutor <ArrowRight />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/visualizer">Try your own numbers</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}

function PlainCard({ icon, title, text }: { icon?: React.ReactNode; title: string; text: string }) {
  return (
    <article className="rounded-lg border border-primary/10 bg-card/60 p-5">
      {icon && (
        <span className="mb-3 flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary [&_svg]:size-4">
          {icon}
        </span>
      )}
      <h3 className="font-display text-base font-bold">{title}</h3>
      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{text}</p>
    </article>
  );
}
