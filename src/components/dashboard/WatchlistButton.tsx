"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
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
  syncStatus: _syncStatus,
  onChange,
}: WatchlistButtonProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showAuthAlert, setShowAuthAlert] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthReady(true);
      return;
    }

    let mounted = true;
    supabase.auth.getUser().then(({ data }) => {
      if (mounted) {
        setUser(data.user);
        setAuthReady(true);
      }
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
    if (busy || !authReady) return;
    if (!inList && !user) {
      setShowAuthAlert(true);
      return;
    }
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
        disabled={busy || !authReady}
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
      {!user && authReady && (
        <span className="text-[10px] text-zinc-600">
          로그인 후 관심 종목을 저장할 수 있습니다
        </span>
      )}

      {showAuthAlert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="watchlist-auth-alert-title"
        >
          <button
            type="button"
            className="absolute inset-0 cursor-default"
            aria-label="닫기"
            onClick={() => setShowAuthAlert(false)}
          />
          <div className="relative w-full max-w-sm rounded-2xl border border-zinc-700 bg-zinc-900 p-5 shadow-2xl">
            <h3
              id="watchlist-auth-alert-title"
              className="text-sm font-semibold text-zinc-50"
            >
              로그인이 필요합니다
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-zinc-400">
              워치리스트에 추가하려면 로그인 또는 회원가입이 필요합니다.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
              >
                로그인
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center justify-center rounded-lg border border-zinc-600 bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-100 transition hover:bg-zinc-700"
              >
                회원가입
              </Link>
              <button
                type="button"
                onClick={() => setShowAuthAlert(false)}
                className="px-3 py-1.5 text-xs text-zinc-500 transition hover:text-zinc-300"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
