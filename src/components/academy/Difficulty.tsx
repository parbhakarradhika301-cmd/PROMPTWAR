import type { Difficulty } from "@/data/types";
import { cn } from "@/lib/utils";

export function DifficultyBadge({ d }: { d: Difficulty }) {
  return <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", d === "Easy" ? "bg-easy/15 text-easy" : d === "Medium" ? "bg-medium/15 text-medium" : "bg-hard/15 text-hard")}>{d}</span>;
}

export const fmtTime = (ms: number) => { const s = Math.round(ms / 1000); return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`; };
