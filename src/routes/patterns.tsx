import { createFileRoute, Link } from "@tanstack/react-router";
import { PATTERNS } from "@/data/patterns";
import { getQuestion } from "@/data/questions";
import { DifficultyBadge } from "@/components/academy/Difficulty";

export const Route = createFileRoute("/patterns")({
  head: () => ({
    meta: [
      { title: "Binary Search Pattern Library — Binary Search Academy" },
      {
        name: "description",
        content:
          "14 binary search patterns with intuition, recognition cues, templates, common mistakes and practice problems.",
      },
      { property: "og:title", content: "Binary Search Pattern Library" },
      { property: "og:description", content: "Recognise every binary search pattern." },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Patterns,
});

function Patterns() {
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav className="sticky top-20 space-y-0.5">
          {PATTERNS.map((p, i) => (
            <a
              key={p.id}
              href={`#${p.id}`}
              className="block rounded-md px-2 py-1 text-sm text-muted-foreground hover:text-foreground"
            >
              <span className="mr-2 font-mono text-xs">{String(i + 1).padStart(2, "0")}</span>
              {p.name}
            </a>
          ))}
        </nav>
      </aside>
      <div className="space-y-6">
        <div>
          <h1 className="text-4xl font-semibold">Pattern library</h1>
          <p className="text-muted-foreground">Recognising the pattern is half the solution.</p>
        </div>
        {PATTERNS.map((p, i) => (
          <article key={p.id} id={p.id} className="scroll-mt-20 rounded-2xl border bg-card p-6">
            <p className="font-mono text-xs text-primary">Pattern {i + 1}</p>
            <h2 className="mb-2 text-2xl font-semibold">{p.name}</h2>
            <p className="leading-relaxed">{p.intuition}</p>
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              <div>
                <p className="mb-1 text-sm font-semibold text-primary">When to use it</p>
                <p className="text-sm text-muted-foreground">{p.when}</p>
                <p className="mb-1 mt-3 text-sm font-semibold text-primary">
                  How to recognise it in an interview
                </p>
                <ul className="list-disc space-y-0.5 pl-5 text-sm text-muted-foreground">
                  {p.recognize.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
                <p className="mb-1 mt-3 text-sm font-semibold text-destructive">Common mistakes</p>
                <ul className="list-disc space-y-0.5 pl-5 text-sm text-muted-foreground">
                  {p.mistakes.map((r) => (
                    <li key={r}>{r}</li>
                  ))}
                </ul>
              </div>
              <pre className="overflow-x-auto rounded-xl border bg-code p-4 font-mono text-xs leading-relaxed">
                {p.template}
              </pre>
            </div>
            <p className="mb-2 mt-4 text-sm font-semibold">Practice</p>
            <div className="flex flex-wrap gap-2">
              {p.practice.map((s) => {
                const q = getQuestion(s);
                return q ? (
                  <Link
                    key={s}
                    to="/questions/$slug"
                    params={{ slug: s }}
                    className="flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm hover:border-primary"
                  >
                    {q.title}
                    <DifficultyBadge d={q.difficulty} />
                  </Link>
                ) : null;
              })}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
