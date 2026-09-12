"use client";

import { useEffect, useState } from "react";
import { RefreshCw, TrendingDown, TrendingUp } from "lucide-react";
import type { MarketOverviewResponse, MarketSnapshot } from "@/types/market";

interface MarketOverviewStripProps {
  onSelectSymbol?: (symbol: string) => void;
  activeSymbol?: string | null;
}

const ROTATE_MS = 2000;

function formatPrice(price: number): string {
  return price.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function MarketOverviewStrip({
  onSelectSymbol,
  activeSymbol,
}: MarketOverviewStripProps) {
  const [data, setData] = useState<MarketOverviewResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [fadeKey, setFadeKey] = useState(0);
  const [fetchedAt, setFetchedAt] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadOverview = () => {
    setLoading(true);
    setError(null);

    fetch("/api/market/overview?mode=gainers&limit=5")
      .then((res) => (res.ok ? res.json() : null))
      .then((json: MarketOverviewResponse | null) => {
        if (!json?.items?.length) {
          setError("시세를 가져오지 못했습니다.");
          setData(null);
          return;
        }
        setData(json);
        setIndex(0);
        setFadeKey((k) => k + 1);
        setFetchedAt(new Date().toISOString());
      })
      .catch(() => {
        setError("시세를 가져오지 못했습니다.");
        setData(null);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  const items = data?.items ?? [];
  const count = items.length;

  useEffect(() => {
    if (count <= 1 || paused) return;

    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % count);
      setFadeKey((k) => k + 1);
    }, ROTATE_MS);

    return () => window.clearInterval(id);
  }, [count, paused]);

  useEffect(() => {
    if (index >= count && count > 0) setIndex(0);
  }, [count, index]);

  if (!data && !loading) {
    return (
      <div className="mb-4 rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold tracking-tight text-zinc-100">
              상승 Top 5
            </p>
            <p className="mt-0.5 text-[11px] leading-tight text-zinc-500">
              화면을 열 때는 호출하지 않습니다. 버튼을 눌렀을 때만 메가캡 10종
              시세를 스캔합니다.
            </p>
            {error && (
              <p className="mt-1 text-[11px] text-red-400/80">{error}</p>
            )}
          </div>
          <button
            type="button"
            onClick={loadOverview}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-xs font-medium text-emerald-400 transition hover:border-zinc-600 hover:bg-zinc-900"
          >
            <TrendingUp className="h-3.5 w-3.5" />
            시세 불러오기
          </button>
        </div>
      </div>
    );
  }

  if (loading && !data) {
    return (
      <div className="mb-4 h-[88px] animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/40" />
    );
  }

  if (!count) return null;

  const liveCount = items.filter((i) => i.source === "finnhub").length;
  const item = items[index] ?? items[0];
  const rank = index + 1;

  return (
    <div
      className="mb-4 rounded-xl border border-zinc-800 bg-zinc-900/40 px-3 py-3"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="mb-2 flex items-end justify-between gap-2 px-0.5">
        <div>
          <p className="text-sm font-semibold tracking-tight text-zinc-100">
            {data?.title || "상승 Top 5"}
          </p>
          <p className="mt-0.5 text-[11px] leading-tight text-zinc-500">
            {data?.configured && liveCount > 0 ? (
              <>
                <span className="text-emerald-500/80">Finnhub</span>
                <span className="text-zinc-700"> · </span>
                <span>{data.subtitle}</span>
              </>
            ) : (
              <>Mock · {data?.subtitle}</>
            )}
            {fetchedAt && (
              <>
                <span className="text-zinc-700"> · </span>
                <span>조회 1회</span>
              </>
            )}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="text-[10px] tabular-nums text-zinc-600">
            {rank}/{count}
            {paused ? " · 일시정지" : " · 화면만 전환"}
          </span>
          <button
            type="button"
            onClick={loadOverview}
            disabled={loading}
            aria-label="시세 다시 불러오기"
            className="rounded-md p-1 text-zinc-500 transition hover:bg-zinc-800 hover:text-zinc-200 disabled:opacity-40"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      <div className="relative min-h-[44px]">
        <TickerSlide
          key={fadeKey}
          item={item}
          rank={rank}
          active={activeSymbol === item.symbol}
          onSelect={onSelectSymbol}
        />
      </div>

      <div className="mt-2.5 flex items-center justify-center gap-1.5">
        {items.map((entry, i) => (
          <button
            key={entry.symbol}
            type="button"
            aria-label={`${i + 1}위 ${entry.symbol} 보기`}
            aria-current={i === index}
            onClick={() => {
              setIndex(i);
              setFadeKey((k) => k + 1);
            }}
            className={`h-1.5 rounded-full transition ${
              i === index
                ? "w-4 bg-emerald-400"
                : "w-1.5 bg-zinc-700 hover:bg-zinc-500"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function TickerSlide({
  item,
  rank,
  active,
  onSelect,
}: {
  item: MarketSnapshot;
  rank: number;
  active: boolean;
  onSelect?: (symbol: string) => void;
}) {
  const [entered, setEntered] = useState(false);
  const quote = item.quote;
  const interactive = Boolean(onSelect);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setEntered(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const className = `flex w-full items-center gap-3 rounded-lg border px-2.5 py-2.5 text-left transition duration-300 ease-out ${
    entered ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
  } ${
    active
      ? "border-emerald-500/40 bg-emerald-500/10"
      : "border-zinc-800/80 bg-zinc-950/50 hover:border-zinc-700"
  } ${interactive ? "cursor-pointer" : ""}`;

  const body = (
    <>
      <span className="w-5 shrink-0 text-center text-xs font-medium tabular-nums text-zinc-500">
        {rank}
      </span>
      <span className="min-w-0 flex-1 truncate text-sm font-semibold text-zinc-100">
        {item.symbol}
      </span>
      {quote ? (
        <>
          <span className="shrink-0 text-sm font-medium tabular-nums text-zinc-200">
            ${formatPrice(quote.price)}
          </span>
          {quote.changePct >= 0 ? (
            <span className="inline-flex w-[4.75rem] shrink-0 items-center justify-end gap-1 text-xs font-medium tabular-nums text-emerald-400">
              <TrendingUp className="h-3.5 w-3.5" />
              +{quote.changePct.toFixed(2)}%
            </span>
          ) : (
            <span className="inline-flex w-[4.75rem] shrink-0 items-center justify-end gap-1 text-xs font-medium tabular-nums text-red-400">
              <TrendingDown className="h-3.5 w-3.5" />
              {quote.changePct.toFixed(2)}%
            </span>
          )}
        </>
      ) : (
        <span className="text-xs text-zinc-600">시세 없음</span>
      )}
    </>
  );

  if (!interactive) {
    return <div className={className}>{body}</div>;
  }

  return (
    <button
      type="button"
      onClick={() => onSelect?.(item.symbol)}
      className={className}
    >
      {body}
    </button>
  );
}
