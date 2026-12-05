import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CARD } from "@/data/concept-card";
import { runArray } from "@/lib/engine";
import { cn } from "@/lib/utils";
import { gentleSpeech } from "@/lib/narration";
import { VoiceChoice } from "./VoiceChoice";

interface StoryStep {
  title: string;
  short: string;
  detail: string;
  takeaway: string;
  low: number;
  high: number;
  mid: number | null;
  found: number | null;
  comparisons: number;
}

/** The visual values come from the same search engine as practice, so the lesson cannot disagree with the answer. */
function useStory() {
  return useMemo<StoryStep[]>(() => {
    const run = runArray("classic", [...CARD.array], CARD.target);
    const [start, first, second, third] = run.steps;
    if (!start || !first || !second || !third || first.mid === null || second.mid === null)
      return [];
    const firstMid = first.mid;
    const secondMid = second.mid;

    return [
      {
        title: "Start with numbers in order",
        short: "Meet the sorted line",
        detail:
          "We want to find 31. The numbers are arranged from smallest to largest. That order is our superpower: it lets us reject a whole group after just one comparison.",
        takeaway:
          "Sorted means each number is greater than or equal to the one before it. Binary search needs this promise.",
        low: start.low,
        high: start.high,
        mid: null,
        found: null,
        comparisons: 0,
      },
      {
        title: "Check the middle first",
        short: "Inspect the middle",
        detail:
          "Instead of checking 3, then 8, then 12, we jump straight to the middle position. Here the middle is index 4, and the number stored there is 23.",
        takeaway:
          "Index simply means position. We count positions from 0, so the first number is at index 0.",
        low: first.low,
        high: first.high,
        mid: firstMid,
        found: null,
        comparisons: 1,
      },
      {
        title: "Eliminate the impossible left side",
        short: "Cross out the left half",
        detail:
          "23 is smaller than 31. Every number to its left is even smaller, so none of them can be 31. We eliminate 3, 8, 12, 17 and 23 in one decision — five numbers gone after one check.",
        takeaway:
          "The numbers are not deleted. ‘Eliminate’ means we stop looking there. Our new search starts immediately to the right of 23.",
        low: firstMid + 1,
        high: first.high,
        mid: null,
        found: null,
        comparisons: 1,
      },
      {
        title: "Repeat on the smaller group",
        short: "Find the new middle",
        detail:
          "Only four numbers are still possible: 31, 38, 42 and 56. We use exactly the same idea again. The middle of this smaller search area is index 6, which contains 38.",
        takeaway:
          "Low and high are just the two edges of the numbers that are still possible. The old, eliminated numbers stay visible but faded.",
        low: second.low,
        high: second.high,
        mid: secondMid,
        found: null,
        comparisons: 2,
      },
      {
        title: "Eliminate the impossible right side",
        short: "Cross out the right half",
        detail:
          "38 is larger than 31. Every number to its right is even larger, so 38, 42 and 56 cannot be our target. We eliminate that whole side, leaving only 31.",
        takeaway:
          "Too small → keep the right side. Too large → keep the left side. Equal → you found it. That is the entire decision rule.",
        low: second.low,
        high: secondMid - 1,
        mid: null,
        found: null,
        comparisons: 2,
      },
      {
        title: "Found it in just 3 checks",
        short: "Target found",
        detail:
          "The only remaining middle value is exactly 31, at index 5. We inspected 23, 38 and 31 — three middle values — instead of walking through the line from the beginning.",
        takeaway:
          "The big idea: every comparison removes about half of what remains. Here, 9 possibilities became 4, then 1.",
        low: third.low,
        high: third.high,
        mid: null,
        found: run.result,
        comparisons: 3,
      },
    ];
  }, []);
}

const COMPARISONS = [
  null,
  { expression: "23 ? 31", label: "Compare the target with the middle", direction: "compare" },
  { expression: "23 < 31", label: "Keep only the RIGHT side", direction: "right" },
  { expression: "38 ? 31", label: "Compare again in the smaller group", direction: "compare" },
  { expression: "38 > 31", label: "Keep only the LEFT side", direction: "left" },
  { expression: "31 = 31", label: "Target found at index 5", direction: "found" },
] as const;

export function EliminationLesson({ compact = false }: { compact?: boolean }) {
  const story = useStory();
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [muted, setMuted] = useState(false);
  const [voiceError, setVoiceError] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [narrationKey, setNarrationKey] = useState(0);
  const playingRef = useRef(playing);
  const idxRef = useRef(idx);
  playingRef.current = playing;
  idxRef.current = idx;
  const step = story[idx];
  const comparison = COMPARISONS[idx];
  const remaining = step ? Math.max(0, step.high - step.low + 1) : 0;
  const eliminated = CARD.array.length - remaining;

  useEffect(() => {
    const supported = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
    setVoiceSupported(supported);
    return () => {
      if (supported) window.speechSynthesis.cancel();
    };
  }, []);

  useEffect(() => {
    if (!playing || voiceOn) return;
    if (idx >= story.length - 1) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(
      () => setIdx((value) => Math.min(value + 1, story.length - 1)),
      1400,
    );
    return () => window.clearTimeout(timer);
  }, [idx, playing, story.length, voiceOn]);

  useEffect(() => {
    if (!voiceOn || !voiceSupported || !step) return;
    const synthesis = window.speechSynthesis;
    synthesis.cancel();
    const utterance = gentleSpeech(
      `${step.title}. ${step.detail}${compact ? "" : ` ${step.takeaway}`}`,
    );
    utterance.onend = () => {
      if (!playingRef.current) return;
      if (idxRef.current >= story.length - 1) setPlaying(false);
      else setIdx((value) => Math.min(value + 1, story.length - 1));
    };
    utterance.onerror = () => {
      setPlaying(false);
      setVoiceOn(false);
      setVoiceError(true);
    };
    synthesis.speak(utterance);
    return () => {
      utterance.onend = null;
      utterance.onerror = null;
      synthesis.cancel();
    };
  }, [compact, idx, narrationKey, step, story.length, voiceOn, voiceSupported]);

  const player = {
    idx,
    playing,
    setIdx,
    toggle: () => {
      const nextPlaying = !playing;
      if (!nextPlaying && voiceOn) {
        window.speechSynthesis.cancel();
        setVoiceOn(false);
      }
      if (nextPlaying && voiceSupported && !muted) {
        setVoiceError(false);
        setVoiceOn(true);
        setNarrationKey((value) => value + 1);
      }
      if (nextPlaying && idx === story.length - 1) setIdx(0);
      setPlaying(nextPlaying);
    },
    next: () => setIdx((value) => Math.min(value + 1, story.length - 1)),
    prev: () => setIdx((value) => Math.max(0, value - 1)),
    restart: () => {
      setPlaying(false);
      setVoiceOn(false);
      setIdx(0);
    },
  };

  if (!step) return null;
  return (
    <div className="min-w-0 overflow-hidden rounded-lg border bg-card">
      <div className={cn(!compact && "lg:grid lg:grid-cols-[220px_minmax(0,1fr)]")}>
        {!compact && (
          <aside className="border-b border-primary/10 bg-stage/60 p-4 lg:border-b-0 lg:border-r">
            <p className="mb-3 px-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
              Your visual lesson
            </p>
            <ol className="flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
              {story.map((item, index) => (
                <li key={item.title} className="min-w-44 lg:min-w-0">
                  <button
                    type="button"
                    onClick={() => player.setIdx(index)}
                    className={cn(
                      "flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                      index === player.idx
                        ? "bg-primary/12 text-foreground"
                        : "text-muted-foreground hover:bg-primary/5 hover:text-foreground",
                    )}
                    aria-current={index === player.idx ? "step" : undefined}
                  >
                    <span
                      className={cn(
                        "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full border font-mono text-[10px]",
                        index < player.idx && "border-primary bg-primary text-primary-foreground",
                        index === player.idx && "border-primary text-primary",
                      )}
                    >
                      {index < player.idx ? <Check className="size-3" /> : index + 1}
                    </span>
                    <span className="text-xs font-semibold leading-5">{item.short}</span>
                  </button>
                </li>
              ))}
            </ol>
          </aside>
        )}

        <div className={cn("min-w-0", compact ? "p-4 sm:p-5" : "p-4 sm:p-6 lg:p-7")}>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
                Target {CARD.target}
              </span>
              <span className="hidden rounded-full border border-border bg-background/50 px-3 py-1 text-[11px] font-semibold text-muted-foreground sm:inline-flex">
                Smallest → largest
              </span>
            </div>
            <span className="font-mono text-[11px] text-muted-foreground">
              {player.idx + 1} / {story.length}
            </span>
          </div>

          <GuidedArray step={step} />

          {comparison && (
            <div
              key={player.idx}
              className="animate-pop mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-lg border border-ptr-mid/20 bg-ptr-mid/7 px-4 py-3 text-center"
            >
              <span className="font-mono text-lg font-bold text-ptr-mid">
                {comparison.expression}
              </span>
              <span className="flex items-center gap-2 text-xs font-semibold text-secondary-foreground">
                {comparison.direction === "left" && <ArrowLeft className="size-4 text-ptr-mid" />}
                {comparison.label}
                {comparison.direction === "right" && <ArrowRight className="size-4 text-ptr-mid" />}
                {comparison.direction === "found" && <Check className="size-4 text-success" />}
              </span>
            </div>
          )}

          <div className="mt-4 grid grid-cols-3 gap-2 text-center">
            <Stat value={CARD.array.length} label="numbers at start" />
            <Stat value={remaining} label="still possible" highlight />
            <Stat value={eliminated} label="eliminated" />
          </div>

          <div
            className="mt-4 rounded-lg border border-primary/10 bg-background/55 p-4 sm:p-5"
            aria-live="polite"
          >
            <p className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
              Teacher explanation
            </p>
            <h3 className="text-lg font-bold tracking-tight text-foreground sm:text-xl">
              {step.title}
            </h3>
            <p className="mt-2 text-sm leading-6 text-secondary-foreground">{step.detail}</p>
            {!compact && (
              <p className="mt-3 border-l-2 border-ptr-mid pl-3 text-xs leading-5 text-muted-foreground">
                {step.takeaway}
              </p>
            )}
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex gap-1.5" aria-label="Lesson progress">
              {story.map((item, index) => (
                <button
                  key={item.title}
                  type="button"
                  aria-label={`Go to step ${index + 1}: ${item.short}`}
                  onClick={() => player.setIdx(index)}
                  className={cn(
                    "h-1.5 flex-1 rounded-full transition-colors",
                    index <= player.idx ? "bg-primary" : "bg-muted",
                  )}
                />
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <VoiceChoice onChange={() => setNarrationKey((v) => v + 1)} />
              <Button
                size={compact ? "sm" : "default"}
                variant="outline"
                disabled={!voiceSupported}
                aria-pressed={voiceOn}
                title={
                  voiceSupported
                    ? "Hear the teacher explanation aloud"
                    : "Voice narration is not available in this browser"
                }
                onClick={() => {
                  if (voiceOn) {
                    setVoiceOn(false);
                    setMuted(true);
                  } else {
                    setMuted(false);
                    setVoiceError(false);
                    setVoiceOn(true);
                    setNarrationKey((value) => value + 1);
                  }
                }}
              >
                {voiceOn ? <VolumeX /> : <Volume2 />}
                {voiceOn ? "Mute voice" : "Listen"}
              </Button>
              <Button
                size={compact ? "sm" : "default"}
                variant={voiceOn ? "secondary" : "default"}
                onClick={player.toggle}
              >
                {player.playing ? <Pause /> : <Play />}
                {player.playing
                  ? "Pause"
                  : player.idx === story.length - 1
                    ? "Replay lesson"
                    : "Play lesson"}
              </Button>
              <Button
                size={compact ? "sm" : "default"}
                variant="secondary"
                onClick={player.prev}
                disabled={player.idx === 0}
              >
                <ArrowLeft /> Back
              </Button>
              <Button
                size={compact ? "sm" : "default"}
                variant="secondary"
                onClick={player.next}
                disabled={player.idx === story.length - 1}
              >
                Next <ArrowRight />
              </Button>
              {!compact && (
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={player.restart}
                  aria-label="Restart lesson"
                >
                  <RotateCcw />
                </Button>
              )}
              <span className="ml-auto text-xs text-muted-foreground">
                {step.comparisons} {step.comparisons === 1 ? "check" : "checks"} so far
              </span>
            </div>
            {voiceError && (
              <p role="alert" className="text-sm text-destructive">
                The voice could not start. Check your browser’s sound permission, then select Listen
                to try again.
              </p>
            )}
            {!voiceSupported && (
              <p role="status" className="text-sm text-muted-foreground">
                Voice is unavailable in this browser. Try Chrome, Safari or Edge with sound enabled.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function GuidedArray({ step }: { step: StoryStep }) {
  return (
    <div className="stage-grid overflow-x-auto rounded-lg border border-primary/10 bg-stage px-3 py-5 sm:px-5">
      <div
        className="grid min-w-[520px] grid-cols-9 gap-1.5"
        role="img"
        aria-label={`Array search. ${Math.max(0, step.high - step.low + 1)} numbers still possible.`}
      >
        {CARD.array.map((value, index) => {
          const active = index >= step.low && index <= step.high;
          const isMid = index === step.mid;
          const isFound = index === step.found;
          const isLow = index === step.low;
          const isHigh = index === step.high;
          return (
            <div key={value} className="flex min-w-0 flex-col items-center">
              <div className="flex h-7 items-end justify-center pb-1">
                {isMid && (
                  <span className="animate-pop whitespace-nowrap rounded-md bg-ptr-mid px-1.5 py-0.5 font-mono text-[9px] font-bold text-primary-foreground">
                    MIDDLE
                  </span>
                )}
                {isFound && (
                  <span className="animate-pop whitespace-nowrap rounded-md bg-success px-1.5 py-0.5 font-mono text-[9px] font-bold text-primary-foreground">
                    FOUND
                  </span>
                )}
              </div>
              <div
                className={cn(
                  "relative flex h-16 w-full items-center justify-center rounded-lg border font-mono text-lg font-bold transition-all duration-500 motion-reduce:transition-none",
                  active && "border-primary/35 bg-primary/10 text-foreground shadow-cell",
                  !active &&
                    "animate-eliminate border-eliminated/15 bg-eliminated/5 text-muted-foreground/45 motion-reduce:animate-none",
                  isMid &&
                    "z-10 -translate-y-1 scale-105 border-ptr-mid bg-ptr-mid/20 text-ptr-mid shadow-mid",
                  isFound &&
                    "z-10 -translate-y-1 scale-105 border-success bg-success/20 text-success shadow-success",
                )}
              >
                <span className={cn(!active && "line-through decoration-eliminated/60")}>
                  {value}
                </span>
                {!active && (
                  <span className="absolute inset-x-1 bottom-1 text-center font-sans text-[8px] font-semibold uppercase tracking-wide text-eliminated/65">
                    not possible
                  </span>
                )}
              </div>
              <span className="mt-1.5 font-mono text-[9px] text-muted-foreground">
                index {index}
              </span>
              <div className="mt-1 flex h-9 flex-col items-center justify-start gap-0.5 text-[9px] font-bold">
                {isLow && (
                  <span className="rounded bg-ptr-low/15 px-1.5 py-0.5 text-ptr-low">LOW</span>
                )}
                {isHigh && (
                  <span className="rounded bg-ptr-high/15 px-1.5 py-0.5 text-ptr-high">HIGH</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="mt-1 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[10px] text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <i className="size-2 rounded-sm bg-primary" /> Still possible
        </span>
        <span className="flex items-center gap-1.5">
          <i className="size-2 rounded-sm bg-ptr-mid" /> Middle we check
        </span>
        <span className="flex items-center gap-1.5">
          <i className="size-2 rounded-sm bg-eliminated" /> Eliminated
        </span>
      </div>
    </div>
  );
}

function Stat({
  value,
  label,
  highlight = false,
}: {
  value: number;
  label: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border px-2 py-2.5",
        highlight ? "border-primary/25 bg-primary/10" : "border-border bg-background/35",
      )}
    >
      <p
        className={cn(
          "font-mono text-xl font-bold",
          highlight ? "text-primary" : "text-foreground",
        )}
      >
        {value}
      </p>
      <p className="text-[10px] text-muted-foreground">{label}</p>
    </div>
  );
}
