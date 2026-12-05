import { useMemo } from "react";
import type { DryRun } from "@/data/types";
import { dryRunFrames } from "@/lib/walkthrough";
import { AnimatedWalkthrough } from "./AnimatedWalkthrough";

export function DryRunPlayer({ spec }: { spec: DryRun }) {
  const frames = useMemo(() => dryRunFrames(spec), [spec]);
  return <AnimatedWalkthrough frames={frames} caption={spec.caption} />;
}
