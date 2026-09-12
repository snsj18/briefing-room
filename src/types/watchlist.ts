export interface WatchlistItem {
  id: string;
  ticker: string;
  name: string;
  note: string;
  createdAt: string;
}

export type WatchlistSyncStatus =
  | "idle"
  | "loading"
  | "local"
  | "synced"
  | "error";

import { resolveMarketSymbol } from "@/lib/market/symbols";

export function parseTickerFromName(targetName: string): string {
  const resolved = resolveMarketSymbol(targetName);
  if (resolved) return resolved;
  const paren = targetName.match(/\(([^)]+)\)\s*$/);
  if (paren?.[1]) return paren[1].trim().toUpperCase();
  const first = targetName.trim().split(/\s+/)[0];
  return first ? first.toUpperCase() : targetName.trim().toUpperCase();
}
