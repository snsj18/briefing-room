import localforage from "localforage";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { WatchlistItem, WatchlistSyncStatus } from "@/types/watchlist";
import { parseTickerFromName } from "@/types/watchlist";

const LOCAL_STORAGE_KEY = "user_watchlist";

const watchlistStore = localforage.createInstance({
  name: "briefing-room",
  storeName: "watchlist",
  description: "Local watchlist when not logged in",
});

type DbRow = {
  id: string;
  ticker: string;
  name: string;
  note: string;
  created_at: string;
};

function isValidItem(value: unknown): value is WatchlistItem {
  if (!value || typeof value !== "object") return false;
  const item = value as WatchlistItem;
  return (
    typeof item.id === "string" &&
    typeof item.ticker === "string" &&
    typeof item.name === "string" &&
    typeof item.note === "string" &&
    typeof item.createdAt === "string"
  );
}

function rowToItem(row: DbRow): WatchlistItem {
  return {
    id: row.id,
    ticker: row.ticker,
    name: row.name,
    note: row.note ?? "",
    createdAt: row.created_at,
  };
}

function sortItems(items: WatchlistItem[]): WatchlistItem[] {
  return [...items].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

function dedupeByTicker(items: WatchlistItem[]): WatchlistItem[] {
  const seen = new Set<string>();
  const result: WatchlistItem[] = [];
  for (const item of sortItems(items)) {
    const key = item.ticker.toUpperCase();
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }
  return result;
}

export async function loadLocalWatchlist(): Promise<WatchlistItem[]> {
  try {
    const saved = await watchlistStore.getItem<WatchlistItem[]>(LOCAL_STORAGE_KEY);
    if (Array.isArray(saved)) {
      return dedupeByTicker(saved.filter(isValidItem));
    }
  } catch (error) {
    console.warn("[watchlistStore] local load failed:", error);
  }
  return [];
}

async function saveLocalWatchlist(items: WatchlistItem[]): Promise<void> {
  try {
    await watchlistStore.setItem(LOCAL_STORAGE_KEY, dedupeByTicker(items));
  } catch (error) {
    console.warn("[watchlistStore] local save failed:", error);
  }
}

async function fetchCloudWatchlist(userId: string): Promise<WatchlistItem[]> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("watchlist_items")
    .select("id, ticker, name, note, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) {
    console.warn("[watchlistStore] cloud load failed:", error.message);
    throw error;
  }

  return (data ?? []).map((row) => rowToItem(row as DbRow));
}

async function upsertCloudItem(
  userId: string,
  item: Pick<WatchlistItem, "ticker" | "name" | "note">
): Promise<WatchlistItem | null> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("watchlist_items")
    .upsert(
      {
        user_id: userId,
        ticker: item.ticker.toUpperCase(),
        name: item.name,
        note: item.note,
      },
      { onConflict: "user_id,ticker" }
    )
    .select("id, ticker, name, note, created_at")
    .single();

  if (error) {
    console.warn("[watchlistStore] cloud upsert failed:", error.message);
    throw error;
  }

  return rowToItem(data as DbRow);
}

async function deleteCloudItem(userId: string, ticker: string): Promise<void> {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) return;

  const { error } = await supabase
    .from("watchlist_items")
    .delete()
    .eq("user_id", userId)
    .eq("ticker", ticker.toUpperCase());

  if (error) {
    console.warn("[watchlistStore] cloud delete failed:", error.message);
    throw error;
  }
}

/** Merge local items into cloud on first login; local copy cleared after success. */
export async function mergeLocalWatchlistToCloud(userId: string): Promise<void> {
  const local = await loadLocalWatchlist();
  if (local.length === 0) return;

  for (const item of local) {
    await upsertCloudItem(userId, item);
  }
  await saveLocalWatchlist([]);
}

export async function loadWatchlist(user: User | null): Promise<{
  items: WatchlistItem[];
  status: WatchlistSyncStatus;
}> {
  if (!user) {
    const items = await loadLocalWatchlist();
    return { items, status: "local" };
  }

  try {
    const items = await fetchCloudWatchlist(user.id);
    return { items, status: "synced" };
  } catch {
    const items = await loadLocalWatchlist();
    return { items, status: "error" };
  }
}

export async function addWatchlistItem(
  user: User | null,
  payload: { targetName: string; note?: string }
): Promise<{ items: WatchlistItem[]; status: WatchlistSyncStatus }> {
  const ticker = parseTickerFromName(payload.targetName);
  const name = payload.targetName.trim();
  const note = payload.note?.trim() ?? "";

  if (!user) {
    const current = await loadLocalWatchlist();
    const existing = current.find(
      (item) => item.ticker.toUpperCase() === ticker
    );
    if (existing) {
      return { items: current, status: "local" };
    }

    const nextItem: WatchlistItem = {
      id: `local-${ticker}-${Date.now()}`,
      ticker,
      name,
      note,
      createdAt: new Date().toISOString(),
    };
    const items = dedupeByTicker([nextItem, ...current]);
    await saveLocalWatchlist(items);
    return { items, status: "local" };
  }

  try {
    await upsertCloudItem(user.id, { ticker, name, note });
    const items = await fetchCloudWatchlist(user.id);
    return { items, status: "synced" };
  } catch {
    const current = await loadLocalWatchlist();
    const nextItem: WatchlistItem = {
      id: `local-${ticker}-${Date.now()}`,
      ticker,
      name,
      note,
      createdAt: new Date().toISOString(),
    };
    const items = dedupeByTicker([nextItem, ...current]);
    await saveLocalWatchlist(items);
    return { items, status: "error" };
  }
}

export async function removeWatchlistItem(
  user: User | null,
  ticker: string
): Promise<{ items: WatchlistItem[]; status: WatchlistSyncStatus }> {
  const normalized = ticker.toUpperCase();

  if (!user) {
    const current = await loadLocalWatchlist();
    const items = current.filter(
      (item) => item.ticker.toUpperCase() !== normalized
    );
    await saveLocalWatchlist(items);
    return { items, status: "local" };
  }

  try {
    await deleteCloudItem(user.id, normalized);
    const items = await fetchCloudWatchlist(user.id);
    return { items, status: "synced" };
  } catch {
    const items = await loadLocalWatchlist();
    return { items, status: "error" };
  }
}

export function isTickerInWatchlist(
  items: WatchlistItem[],
  targetName: string
): boolean {
  const ticker = parseTickerFromName(targetName);
  return items.some((item) => item.ticker.toUpperCase() === ticker);
}

export function findWatchlistItemByTicker(
  items: WatchlistItem[],
  ticker: string
): WatchlistItem | undefined {
  const normalized = ticker.toUpperCase();
  return items.find((item) => item.ticker.toUpperCase() === normalized);
}
