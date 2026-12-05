import { useEffect, useState } from "react";

export function usePlayer(total: number, ms = 1400, shouldPause?: (idx: number) => boolean) {
  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const paused = shouldPause ? shouldPause(idx) : false;
  useEffect(() => {
    if (!playing || paused) return;
    if (idx >= total - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setIdx((i) => Math.min(i + 1, total - 1)), ms);
    return () => clearTimeout(t);
  }, [playing, paused, idx, total, ms]);
  useEffect(() => {
    setIdx(0);
    setPlaying(false);
  }, [total]);
  return {
    idx,
    playing,
    setIdx,
    toggle: () => {
      if (idx >= total - 1) setIdx(0);
      setPlaying((p) => !p);
    },
    next: () => setIdx((i) => Math.min(i + 1, total - 1)),
    prev: () => setIdx((i) => Math.max(i - 1, 0)),
    restart: () => {
      setIdx(0);
      setPlaying(false);
    },
  };
}
