"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Newspaper, TrendingDown, TrendingUp } from "lucide-react";
import type { MarketSnapshot } from "@/types/market";
import { parseTickerFromName } from "@/types/watchlist";

interface MarketSnapshotBarProps {
  targetName: string;
}

function formatPrice(price: number): string {
  return price.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export default function MarketSnapshotBar({ targetName }: MarketSnapshotBarProps) {
  const [snapshot, setSnapshot] = useState<MarketSnapshot | null>(null);
  const [loading, setLoading] = useState(true);

  const ticker = parseTickerFromName(targetName);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    fetch(`/api/market/snapshot?symbol=${encodeURIComponent(ticker)}&news=0`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: MarketSnapshot | null) => {
        if (!cancelled && data) setSnapshot(data);
      })
      .catch(() => {
        if (!cancelled) setSnapshot(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [ticker]);

  if (loading) {
    return (
      <div className="h-14 animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/40" />
    );
  }

  if (!snapshot) return null;

  const { quote, news, source } = snapshot;
  const up = (quote?.change ?? 0) >= 0;
  const currencyPrefix = quote?.currency === "KRW" ? "₩" : "$";
  const topNews = news[0];

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch sm:justify-between">
        <div className="min-w-[140px] shrink-0">
          <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-500">
            Live Market · {ticker}
            <span className="ml-2 text-zinc-600">
              {source === "finnhub" ? "Finnhub" : "Mock"}
            </span>
          </p>
          {quote ? (
            <div className="mt-1 flex flex-wrap items-baseline gap-2">
              <span className="text-lg font-semibold tabular-nums text-zinc-100">
                {currencyPrefix}
                {formatPrice(quote.price)}
              </span>
              <span
                className={`inline-flex items-center gap-0.5 text-sm font-medium tabular-nums ${
                  up ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {up ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {up ? "+" : ""}
                {quote.change.toFixed(2)} ({quote.changePct.toFixed(2)}%)
              </span>
            </div>
          ) : (
            <p className="mt-1 text-xs text-zinc-500">
              실시간 시세 미지원 종목 — 브리핑 리포트만 표시됩니다.
            </p>
          )}
        </div>

        {topNews && (
          <a
            href={topNews.url !== "#" ? topNews.url : undefined}
            target={topNews.url !== "#" ? "_blank" : undefined}
            rel={topNews.url !== "#" ? "noopener noreferrer" : undefined}
            className="min-w-0 flex-1 rounded-lg border border-zinc-800/80 bg-zinc-950/60 px-3 py-2 transition hover:border-zinc-700"
          >
            <div className="flex items-start gap-2">
              <Newspaper className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-500" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-zinc-200">
                  {topNews.headline}
                </p>
                <p className="mt-0.5 line-clamp-2 break-keep text-[10px] leading-relaxed text-zinc-500">
                  {topNews.summary || topNews.source}
                </p>
              </div>
              {topNews.url !== "#" && (
                <ExternalLink className="h-3 w-3 shrink-0 text-zinc-600" />
              )}
            </div>
          </a>
        )}
      </div>
    </div>
  );
}
