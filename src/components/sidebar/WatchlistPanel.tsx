"use client";

import Link from "next/link";
import { Star, Trash2 } from "lucide-react";
import type { WatchlistItem, WatchlistSyncStatus } from "@/types/watchlist";

interface WatchlistPanelProps {
  items: WatchlistItem[];
  syncStatus: WatchlistSyncStatus;
  isLoggedIn: boolean;
  onSelect: (item: WatchlistItem) => void;
  onRemove: (ticker: string) => void;
  className?: string;
}

const statusLabel: Record<WatchlistSyncStatus, string> = {
  idle: "",
  loading: "불러오는 중…",
  local: "이 기기에만 저장 · 로그인 시 동기화",
  synced: "계정에 동기화됨",
  error: "동기화 실패 · 로컬 표시",
};

export default function WatchlistPanel({
  items,
  syncStatus,
  isLoggedIn,
  onSelect,
  onRemove,
  className = "",
}: WatchlistPanelProps) {
  const hint = statusLabel[syncStatus];

  return (
    <div className={className}>
      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          <Star className="h-3.5 w-3.5 text-amber-400" />
          관심 종목
        </div>
        {items.length > 0 && (
          <span className="text-[10px] text-zinc-600">{items.length}</span>
        )}
      </div>

      {items.length === 0 ? (
        <div className="px-1 text-[11px] leading-relaxed text-zinc-600">
          분석 화면에서 종목을 워치리스트에 추가하세요.
          {!isLoggedIn && (
            <>
              {" "}
              <Link href="/login" className="text-emerald-500/80 hover:underline">
                로그인
              </Link>
              하면 기기 간 동기화됩니다.
            </>
          )}
        </div>
      ) : (
        <ul className="space-y-1">
          {items.map((item) => (
            <li key={item.id}>
              <div className="group flex items-stretch gap-0.5">
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className="min-w-0 flex-1 rounded-lg px-2.5 py-2 text-left transition hover:bg-zinc-900"
                >
                  <p className="truncate text-sm text-zinc-200">{item.name}</p>
                  <p className="mt-0.5 text-[10px] text-zinc-500">
                    {item.ticker}
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(item.ticker)}
                  className="rounded-lg px-2 text-zinc-600 opacity-0 transition hover:bg-zinc-900 hover:text-red-400 group-hover:opacity-100"
                  aria-label={`${item.name} 워치리스트에서 제거`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {hint && (
        <p
          className={`mt-2 px-1 text-[10px] leading-relaxed ${
            syncStatus === "synced"
              ? "text-emerald-500/70"
              : syncStatus === "error"
                ? "text-red-400/70"
                : "text-zinc-600"
          }`}
        >
          {hint}
        </p>
      )}
    </div>
  );
}
