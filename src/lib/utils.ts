import type { Signal } from "@/types/analysis";

export function signalColor(signal: Signal): string {
  switch (signal) {
    case "BUY":
      return "#22c55e";
    case "HOLD":
      return "#eab308";
    case "SELL":
      return "#ef4444";
  }
}

export function scoreToSignalColor(score: number): string {
  if (score >= 70) return "#22c55e";
  if (score >= 40) return "#eab308";
  return "#ef4444";
}

/** Deterministic KST labels — avoids SSR/client timezone hydration mismatches. */
const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

function partsInKst(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  const kst = new Date(d.getTime() + KST_OFFSET_MS);
  return {
    y: kst.getUTCFullYear(),
    month: kst.getUTCMonth() + 1,
    day: kst.getUTCDate(),
    hh: String(kst.getUTCHours()).padStart(2, "0"),
    mm: String(kst.getUTCMinutes()).padStart(2, "0"),
  };
}

export function formatTime(iso: string): string {
  const p = partsInKst(iso);
  if (!p) return iso;
  return `${p.month}/${p.day} ${p.hh}:${p.mm}`;
}

export function formatDateTime(iso: string): string {
  const p = partsInKst(iso);
  if (!p) return iso;
  return `${p.y}.${String(p.month).padStart(2, "0")}.${String(p.day).padStart(2, "0")} ${p.hh}:${p.mm}`;
}
