"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  addWatchlistItem,
  isTickerInWatchlist,
  removeWatchlistItem,
} from "@/lib/watchlistStore";
import { parseTickerFromName } from "@/types/watchlist";
import type { WatchlistItem, WatchlistSyncStatus } from "@/types/watchlist";

interface WatchlistButtonProps {
  targetName: string;
  items: WatchlistItem[];
  syncStatus: WatchlistSyncStatus;
  onChange: (items: WatchlistItem[], status: WatchlistSyncStatus) => void;
}

export default function WatchlistButton({
  targetName,
  items,
  syncStatus,
  onChange,
}: WatchlistButtonProps) {
  const [user, setUser] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;

    let mounted = true;
    supabase.auth.getUser().then(({ data }) => {
      if (mounted) setUser(data.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const ticker = parseTickerFromName(targetName);
  const inList = isTickerInWatchlist(items, targetName);

  const handleToggle = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const result = inList
        ? await removeWatchlistItem(user, ticker)
        : await addWatchlistItem(user, { targetName });
      onChange(result.items, result.status);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleToggle}
        disabled={busy}
        className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
          inList
            ? "border-amber-500/40 bg-amber-500/10 text-amber-300 hover:bg-amber-500/15"
            : "border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-zinc-600 hover:text-zinc-100"
        }`}
      >
        <Star
          className={`h-3.5 w-3.5 ${inList ? "fill-amber-400 text-amber-400" : ""}`}
        />
        {busy ? "처리 중…" : inList ? "워치리스트에 있음" : "워치리스트 추가"}
      </button>
      {!user && syncStatus === "local" && (
        <span className="text-[10px] text-zinc-600">
          로그인하면 다른 기기에서도 유지됩니다
        </span>
      )}
    </div>
  );
}
