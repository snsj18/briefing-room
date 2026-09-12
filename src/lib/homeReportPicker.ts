import { FEATURED_REPORT_IDS } from "@/constants/demoData";
import type { AnalysisReport, HistoryItem } from "@/types/analysis";
import type { WatchlistItem } from "@/types/watchlist";
import { parseTickerFromName } from "@/types/watchlist";

export type HomePickReason =
  | "last_viewed"
  | "watchlist"
  | "recent_analysis"
  | "featured_daily";

export interface HomeReportPick {
  reportId: string;
  reason: HomePickReason;
  label: string;
}

function hashSeed(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(hash);
}

/** Daily rotation from curated pool — stable per user/day, varies across days */
export function pickFeaturedReportId(
  pool: readonly string[],
  userId: string | null
): string {
  if (pool.length === 0) return FEATURED_REPORT_IDS[0];
  const today = new Date().toISOString().slice(0, 10);
  const seed = `${today}:${userId ?? "guest"}`;
  return pool[hashSeed(seed) % pool.length];
}

function resolveReportIdForTicker(
  ticker: string,
  reports: Record<string, AnalysisReport>,
  history: HistoryItem[]
): string | null {
  const normalized = ticker.toUpperCase();
  const fromHistory = history.find(
    (item) => parseTickerFromName(item.targetName) === normalized
  );
  if (fromHistory && reports[fromHistory.id]) return fromHistory.id;

  const fromReports = Object.values(reports).find(
    (report) => parseTickerFromName(report.targetName) === normalized
  );
  return fromReports?.id ?? null;
}

const REASON_LABEL: Record<HomePickReason, string> = {
  last_viewed: "이전에 본 분석",
  watchlist: "관심 종목",
  recent_analysis: "최근 분석",
  featured_daily: "오늘의 추천 브리핑",
};

export function pickHomeReport(params: {
  userId: string | null;
  lastViewedId: string | null;
  watchlistItems: WatchlistItem[];
  history: HistoryItem[];
  reports: Record<string, AnalysisReport>;
  featuredPool?: readonly string[];
}): HomeReportPick {
  const pool =
    params.featuredPool ??
    FEATURED_REPORT_IDS.filter((id) => params.reports[id]);

  if (params.lastViewedId && params.reports[params.lastViewedId]) {
    return {
      reportId: params.lastViewedId,
      reason: "last_viewed",
      label: REASON_LABEL.last_viewed,
    };
  }

  if (params.userId && params.watchlistItems.length > 0) {
    for (const item of params.watchlistItems) {
      const reportId = resolveReportIdForTicker(
        item.ticker,
        params.reports,
        params.history
      );
      if (reportId) {
        return {
          reportId,
          reason: "watchlist",
          label: REASON_LABEL.watchlist,
        };
      }
    }
  }

  const sortedHistory = [...params.history].sort(
    (a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  for (const item of sortedHistory) {
    if (params.reports[item.id]) {
      return {
        reportId: item.id,
        reason: "recent_analysis",
        label: REASON_LABEL.recent_analysis,
      };
    }
  }

  const featuredId = pickFeaturedReportId(pool, params.userId);
  return {
    reportId: params.reports[featuredId]
      ? featuredId
      : pool[0] ?? FEATURED_REPORT_IDS[0],
    reason: "featured_daily",
    label: REASON_LABEL.featured_daily,
  };
}
