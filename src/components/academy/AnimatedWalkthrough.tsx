import { useEffect, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReviewFrame } from "@/lib/walkthrough";
import { ArrayAnim } from "./ArrayAnim";
import { NumberLine } from "./NumberLine";
import { Controls } from "./Controls";
import { VoiceChoice } from "./VoiceChoice";
import { gentleSpeech } from "@/lib/narration";

export function AnimatedWalkthrough({
  frames,
  caption,
}: {
  frames: ReviewFrame[];
  caption: string;
}) {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [supported, setSupported] = useState(false);
  const [error, setError] = useState("");
  const [voiceKey, setVoiceKey] = useState(0);
  useEffect(() => {
    setSupported("speechSynthesis" in window);
  }, []);
  const cur = frames[idx];
  useEffect(() => {
    if (!playing || !cur) return;
    let alive = true;
    const advance = () => {
      if (!alive) return;
      if (idx < frames.length - 1) setIdx((i) => i + 1);
      else setPlaying(false);
    };
    if (supported && !muted) {
      window.speechSynthesis.cancel();
      const speech = gentleSpeech(`${cur.title}. ${cur.note}`);
      speech.onend = advance;
      speech.onerror = () => {
        if (alive) {
          setPlaying(false);
          setError("Voice could not start. Check your sound settings, then press Play again.");
        }
      };
      window.speechSynthesis.speak(speech);
      return () => {
        alive = false;
        window.speechSynthesis.cancel();
      };
    }
    const timer = window.setTimeout(advance, Math.max(4500, cur.note.split(" ").length * 330));
    return () => {
      alive = false;
      window.clearTimeout(timer);
    };
  }, [playing, cur, idx, frames.length, muted, supported, voiceKey]);
  if (!cur) return null;
  return (
    <section className="min-w-0 space-y-5 border-y py-5" aria-label="Animated explanation">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-semibold">{caption}</p>
        <VoiceChoice onChange={() => setVoiceKey((v) => v + 1)} />
        <Button
          size="sm"
          variant="ghost"
          aria-pressed={!muted}
          disabled={!supported}
          onClick={() => setMuted((v) => !v)}
        >
          {muted ? <VolumeX /> : <Volume2 />}
          {muted ? "Voice off" : "Voice on"}
        </Button>
      </div>
      <div className="min-h-48 min-w-0 overflow-hidden bg-stage px-3 py-6 sm:px-5">
        {cur.array && (
          <ArrayAnim
            arr={cur.array}
            low={cur.low ?? 0}
            high={cur.high ?? cur.array.length - 1}
            mid={cur.mid ?? null}
            found={cur.found ?? null}
          />
        )}
        {cur.range && (
          <NumberLine
            lo={cur.range.lo}
            hi={cur.range.hi}
            low={cur.low ?? 0}
            high={cur.high ?? 0}
            mid={cur.mid ?? null}
            ok={cur.range.ok}
            ans={cur.range.ans}
          />
        )}
        {!cur.array && !cur.range && (
          <ol className="flex flex-wrap gap-2" aria-label="Decision sequence">
            {frames.map((frame, i) => (
              <li
                key={i}
                className={
                  i === idx
                    ? "flex size-10 items-center justify-center rounded-full border border-primary bg-primary text-primary-foreground"
                    : "flex size-10 items-center justify-center rounded-full border text-muted-foreground"
                }
                title={frame.title}
              >
                {i + 1}
              </li>
            ))}
          </ol>
        )}
        <div key={idx} className="animate-pop mt-6 min-h-28" aria-live="polite">
          <h3 className="mb-2 text-lg font-semibold">{cur.title}</h3>
          <p className="text-sm leading-7 text-muted-foreground">{cur.note}</p>
        </div>
      </div>
      <Controls
        idx={idx}
        total={frames.length}
        playing={playing}
        toggle={() => {
          setError("");
          if (idx === frames.length - 1) setIdx(0);
          setPlaying((v) => !v);
        }}
        next={() => setIdx((i) => Math.min(frames.length - 1, i + 1))}
        prev={() => setIdx((i) => Math.max(0, i - 1))}
        restart={() => {
          setPlaying(false);
          setIdx(0);
        }}
      />
      {error && (
        <p role="status" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {!supported && (
        <p className="text-xs text-muted-foreground">
          Voice is unavailable in this browser; the written explanation remains available.
        </p>
      )}
    </section>
  );
}
