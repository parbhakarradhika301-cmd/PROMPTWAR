import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, BookOpen, Brain, ChartNoAxesCombined } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EliminationLesson } from "@/components/academy/EliminationLesson";
import { QUESTIONS } from "@/data/questions";
import { PRACTICE } from "@/data/practice";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Binary Search Academy — Learn by Thinking" },
      {
        name: "description",
        content:
          "Learn binary search through narrated animated lessons, 47 guided problems and 50 adaptive practice questions.",
      },
      { property: "og:title", content: "Binary Search Academy — Learn by Thinking" },
      {
        property: "og:description",
        content: "A visual lesson, a patient mentor and question-by-question animated reviews.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const LEVELS = [
  {
    name: "Easy",
    filter: "easy",
    color: "text-easy",
    text: "The foundations: finding a value and moving the boundaries.",
  },
  {
    name: "Medium",
    filter: "medium",
    color: "text-medium",
    text: "Rotated arrays, matrices and searching for an answer.",
  },
  {
    name: "Hard",
    filter: "hard",
    color: "text-hard",
    text: "Partitions, optimisation and more demanding decisions.",
  },
] as const;

function Home() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5 border-b pb-8">
        <div className="max-w-2xl">
          <p className="mb-3 font-mono text-xs text-primary">LEARN BY THINKING</p>
          <h1 className="text-4xl font-medium leading-tight sm:text-5xl">Binary Search Academy</h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-muted-foreground">
            Start with one idea: check the middle, rule out the impossible half, and repeat. Let’s
            work through it together.
          </p>
        </div>
        <Button asChild variant="secondary">
          <Link to="/learn">
            <BookOpen /> Continue learning <ArrowRight />
          </Link>
        </Button>
      </div>
      <section aria-label="Question bank" className="mb-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-medium">Find your next problem</h2>
          <Link to="/questions" className="text-sm text-primary">
            All {QUESTIONS.length} problems →
          </Link>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          {LEVELS.map((level) => (
            <Link
              key={level.name}
              to="/questions"
              search={{ filter: level.filter }}
              className="rounded-lg border bg-card p-5 transition-colors hover:border-primary"
            >
              <div className="flex items-center justify-between">
                <h3 className={`font-sans text-base font-semibold ${level.color}`}>{level.name}</h3>
                <span className="font-mono text-xs text-muted-foreground">
                  {QUESTIONS.filter((q) => q.difficulty === level.name).length} problems
                </span>
              </div>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{level.text}</p>
            </Link>
          ))}
        </div>
      </section>
      <section aria-label="First visual lesson" className="border-t pt-8">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-2xl font-medium">First lesson: where could 31 be?</h2>
          <span className="font-mono text-xs text-muted-foreground">9 numbers · 3 checks</span>
        </div>
        <EliminationLesson />
      </section>
      <section className="mt-10 grid gap-6 border-t pt-8 sm:grid-cols-3">
        <div>
          <BookOpen className="mb-3 size-5 text-primary" />
          <h2 className="text-lg">Practise at your pace</h2>
          <p className="my-3 text-sm leading-6 text-muted-foreground">
            {PRACTICE.length} questions, with another chance at the ones you miss.
          </p>
          <Button asChild variant="link" className="px-0">
            <Link to="/practice">
              Start practice <ArrowRight />
            </Link>
          </Button>
        </div>
        <div>
          <Brain className="mb-3 size-5 text-primary" />
          <h2 className="text-lg">Talk it through</h2>
          <p className="my-3 text-sm leading-6 text-muted-foreground">
            Ask a doubt, get a hint, and explain your approach to the mentor.
          </p>
          <Button asChild variant="link" className="px-0">
            <Link to="/tutor">
              Meet your tutor <ArrowRight />
            </Link>
          </Button>
        </div>
        <div>
          <ChartNoAxesCombined className="mb-3 size-5 text-primary" />
          <h2 className="text-lg">See your progress</h2>
          <p className="my-3 text-sm leading-6 text-muted-foreground">
            Your accuracy, timing and the questions worth revisiting.
          </p>
          <Button asChild variant="link" className="px-0">
            <Link to="/analytics">
              Your analytics <ArrowRight />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  );
}
