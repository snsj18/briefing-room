"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Plus, TrendingUp, LineChart, Briefcase } from "lucide-react";
import type { HistoryItem, Signal } from "@/types/analysis";
import { formatTime, signalColor } from "@/lib/utils";
import AuthStatus from "@/components/auth/AuthStatus";
import WatchlistPanel from "@/components/sidebar/WatchlistPanel";
import type { WatchlistItem, WatchlistSyncStatus } from "@/types/watchlist";

interface HistorySidebarProps {
  history: HistoryItem[];
  activeId: string;
  onSelect: (id: string) => void;
  onNewAnalysis: () => void;
  syncStatus?: "idle" | "syncing" | "synced" | "offline" | "error";
  watchlistItems?: WatchlistItem[];
  watchlistSyncStatus?: WatchlistSyncStatus;
  watchlistLoggedIn?: boolean;
  onWatchlistSelect?: (item: WatchlistItem) => void;
  onWatchlistRemove?: (ticker: string) => void;
}

function SignalDot({ signal }: { signal: Signal }) {
  return (
    <span
      className="inline-block h-1.5 w-1.5 rounded-full"
      style={{ backgroundColor: signalColor(signal) }}
      aria-hidden
    />
  );
}

export default function HistorySidebar({
  history,
  activeId,
  onSelect,
  onNewAnalysis,
  syncStatus = "idle",
  watchlistItems = [],
  watchlistSyncStatus = "idle",
  watchlistLoggedIn = false,
  onWatchlistSelect,
  onWatchlistRemove,
}: HistorySidebarProps) {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const onPortfolio = pathname.startsWith("/portfolio");

  const indices = history.filter((h) => h.type === "INDEX");
  const stocks = history.filter((h) => h.type === "STOCK");

  const syncLabel = {
    idle: "Firebase 대기",
    syncing: "Firestore 동기화 중…",
    synced: "Firestore 동기화됨",
    offline: "Firebase 미연결 · 로컬 Mock 표시",
    error: "동기화 실패 · 콘솔에서 Firestore/Auth 확인",
  }[syncStatus];

  return (
    <aside className="flex h-full flex-col border-r border-zinc-800/80 bg-zinc-950">
      <div className="border-b border-zinc-800/80 px-4 py-5">
        <Link href="/" className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-500/15 ring-1 ring-emerald-500/30">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-zinc-100">
              BriefingRoom
            </p>
            <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
              Momentum Desk
            </p>
          </div>
        </Link>
        <div className="space-y-2">
          <button
            type="button"
            onClick={() => {
              if (pathname === "/") {
                onNewAnalysis();
              } else {
                router.push("/?new=1");
              }
            }}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-3 py-2.5 text-sm font-medium text-zinc-950 transition hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            새 분석 시작
          </button>
          <Link
            href="/portfolio"
            className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              onPortfolio
                ? "bg-zinc-800 text-zinc-100 ring-1 ring-zinc-600"
                : "border border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-zinc-600 hover:bg-zinc-800"
            }`}
          >
            <Briefcase className="h-4 w-4 text-amber-400" />
            내 AI 포트폴리오
          </Link>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4">
        <Section
          title="시장 지수"
          icon={<LineChart className="h-3.5 w-3.5" />}
          items={indices}
          activeId={activeId}
          onSelect={onSelect}
        />
        <Section
          title="개별 종목"
          icon={<TrendingUp className="h-3.5 w-3.5" />}
          items={stocks}
          activeId={activeId}
          onSelect={onSelect}
          className="mt-6"
        />
        {onWatchlistSelect && onWatchlistRemove && (
          <WatchlistPanel
            items={watchlistItems}
            syncStatus={watchlistSyncStatus}
            isLoggedIn={watchlistLoggedIn}
            onSelect={onWatchlistSelect}
            onRemove={onWatchlistRemove}
            className="mt-6"
          />
        )}
      </div>

      <div className="space-y-3 border-t border-zinc-800/80 px-4 py-3">
        <AuthStatus />
        <p
          className={`text-[11px] ${
            syncStatus === "synced"
              ? "text-emerald-500/80"
              : syncStatus === "error"
                ? "text-red-400/80"
                : "text-zinc-600"
          }`}
        >
          {syncLabel}
        </p>
      </div>
    </aside>
  );
}

function Section({
  title,
  icon,
  items,
  activeId,
  onSelect,
  className = "",
}: {
  title: string;
  icon: React.ReactNode;
  items: HistoryItem[];
  activeId: string;
  onSelect: (id: string) => void;
  className?: string;
}) {
  return (
    <div className={className}>
      <div className="mb-2 flex items-center gap-1.5 px-1 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
        {icon}
        {title}
      </div>
      <ul className="space-y-1">
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                className={`w-full rounded-lg px-2.5 py-2 text-left transition ${
                  active
                    ? "bg-zinc-800/80 ring-1 ring-zinc-700"
                    : "hover:bg-zinc-900"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm text-zinc-200">
                    {item.targetName}
                  </span>
                  <SignalDot signal={item.signal} />
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-zinc-500">
                  <span>{item.signal}</span>
                  <span>{item.momentumScore}점</span>
                </div>
                <p className="mt-0.5 text-[10px] text-zinc-600">
                  {formatTime(item.createdAt)}
                </p>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
