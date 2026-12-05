import { Pause, Play, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  idx: number;
  total: number;
  playing: boolean;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  restart: () => void;
  nextDisabled?: boolean;
}

export function Controls({
  idx,
  total,
  playing,
  toggle,
  next,
  prev,
  restart,
  nextDisabled,
}: Props) {
  return (
    <div className="space-y-2">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${total > 1 ? (idx / (total - 1)) * 100 : 100}%` }}
        />
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={toggle} disabled={nextDisabled && !playing}>
          {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          {playing ? "Pause" : "Play"}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={prev}
          disabled={idx === 0}
          aria-label="Step back"
        >
          <SkipBack className="size-4" /> Back
        </Button>
        <Button
          size="sm"
          variant="secondary"
          onClick={next}
          disabled={idx >= total - 1 || nextDisabled}
          aria-label="Step forward"
        >
          Next <SkipForward className="size-4" />
        </Button>
        <Button size="sm" variant="ghost" onClick={restart} aria-label="Restart">
          <RotateCcw className="size-4" /> Restart
        </Button>
        <span className="ml-auto font-mono text-xs text-muted-foreground">
          step {idx + 1} / {total}
        </span>
      </div>
    </div>
  );
}
