import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { GraduationCap, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

export interface MentorHandle {
  send: (text: string) => void;
}

/** Socratic AI mentor. The greeting is local; every later turn streams from /api/mentor with the full history. */
export function MentorChat({
  kind,
  id,
  greeting,
  suggestions,
  seed,
  className,
}: {
  kind: "problem" | "practice" | "general";
  id: string;
  greeting: string;
  suggestions: string[];
  seed?: { text: string; n: number } | null;
  className?: string;
}) {
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", content: greeting }]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMsgs([{ role: "assistant", content: greeting }]);
  }, [kind, id, greeting]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [msgs]);
  useEffect(() => {
    if (seed) void send(seed.text);
  }, [seed?.n]); // eslint-disable-line react-hooks/exhaustive-deps

  async function send(text: string) {
    const t = text.trim();
    if (!t || busy) return;
    const history: Msg[] = [...msgs, { role: "user", content: t }];
    setMsgs([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/mentor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ kind, id, messages: history.slice(-30) }),
      });
      if (!res.ok || !res.body) {
        const msg = await res.text().catch(() => "");
        setMsgs([
          ...history,
          { role: "assistant", content: msg || "The mentor couldn't respond. Please try again." },
        ]);
        return;
      }
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let acc = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        acc += dec.decode(value, { stream: true });
        setMsgs([...history, { role: "assistant", content: acc }]);
      }
      if (!acc)
        setMsgs([...history, { role: "assistant", content: "_No reply — please try again._" }]);
    } catch {
      setMsgs([
        ...history,
        { role: "assistant", content: "Network problem — check your connection and try again." },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className={cn("flex min-h-0 flex-col rounded-2xl border bg-card", className)}>
      <div className="flex items-center gap-2 border-b px-4 py-3">
        <div className="flex size-8 items-center justify-center rounded-full bg-primary/15 text-primary">
          <GraduationCap className="size-4" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold">Professor Binary</p>
          <p className="text-xs text-muted-foreground">
            Your AI mentor — guides you, never just gives answers
          </p>
        </div>
      </div>
      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto p-4">
        {msgs.map((m, i) => (
          <div
            key={i}
            className={cn(
              "max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
              m.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted",
            )}
          >
            {m.content ? (
              <div className="space-y-2 [&_code]:rounded [&_code]:bg-background/60 [&_code]:px-1 [&_code]:font-mono [&_li]:ml-4 [&_ol]:list-decimal [&_ul]:list-disc">
                <ReactMarkdown>{m.content}</ReactMarkdown>
              </div>
            ) : (
              <span className="animate-pulse text-muted-foreground">Thinking…</span>
            )}
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="space-y-2 border-t p-3">
        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((s) => (
            <button
              key={s}
              type="button"
              disabled={busy}
              onClick={() => void send(s)}
              className="rounded-full border px-2.5 py-1 text-xs text-muted-foreground hover:border-primary hover:text-foreground disabled:opacity-50"
            >
              {s}
            </button>
          ))}
        </div>
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
        >
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={2}
            placeholder="Ask a doubt or explain your approach…"
            aria-label="Ask a doubt or explain your approach"
            className="min-h-0 resize-none"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void send(input);
              }
            }}
          />
          <Button type="submit" size="icon" disabled={busy || !input.trim()} aria-label="Send">
            <Send className="size-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}
