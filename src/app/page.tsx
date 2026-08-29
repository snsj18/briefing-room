"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { User } from "@supabase/supabase-js";
import HistorySidebar from "@/components/sidebar/HistorySidebar";
import AnalysisForm from "@/components/analysis/AnalysisForm";
import Dashboard from "@/components/dashboard/Dashboard";
import FactBot from "@/components/chat/FactBot";
import {
  demoReportsById,
  mockHistory,
  nvdaDemoReport,
  tslaDemoReport,
} from "@/constants/demoData";
import {
  loadAnalysisHistory,
  saveAnalysisReport,
} from "@/lib/historyStore";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  loadWatchlist,
  mergeLocalWatchlistToCloud,
  removeWatchlistItem,
} from "@/lib/watchlistStore";
import type { AnalysisReport, AnalysisType, HistoryItem } from "@/types/analysis";
import type { WatchlistItem, WatchlistSyncStatus } from "@/types/watchlist";
import { parseTickerFromName } from "@/types/watchlist";

type SyncStatus = "idle" | "syncing" | "synced" | "offline" | "error";

function extractEvidenceFromNews(newsText: string) {
  const candidates = [
    {
      id: "auto-e1",
      label: "가동 중단",
      quote: "일시 중단",
      polarity: "con" as const,
    },
    {
      id: "auto-e2",
      label: "가이던스",
      quote: "가이던스 하향",
      polarity: "con" as const,
    },
    {
      id: "auto-e3",
      label: "ASP 압박",
      quote: "ASP(평균판매단가) 압박",
      polarity: "con" as const,
    },
    {
      id: "auto-e4",
      label: "성장 스토리",
      quote: "성장 스토리는 훼손되지 않는다",
      polarity: "pro" as const,
    },
  ];
  return candidates.filter((c) => newsText.includes(c.quote));
}

function buildLocalReport(payload: {
  targetName: string;
  type: AnalysisType;
  newsText: string;
}): AnalysisReport {
  const isTesla = /테슬라|tsla/i.test(payload.targetName);
  const now = new Date().toISOString();
  const evidence = extractEvidenceFromNews(payload.newsText);

  if (isTesla) {
    const prevTimeline = tslaDemoReport.signalTimeline;
    return {
      id: `local-tsla-${Date.now()}`,
      type: payload.type,
      targetName: payload.targetName,
      createdAt: now,
      signal: "SELL",
      momentumScore: 34,
      sentiment: { positive: 18, neutral: 22, negative: 60 },
      metrics: {
        financialImpact: 2.4,
        macroRisk: 4.3,
        growthPotential: 3.1,
        trendStrength: 2.2,
        marketPsychology: 1.9,
      },
      summary:
        "상하이 가동 중단·ASP 압박·부정 감성 급증이 겹치며 단기 모멘텀이 급격히 훼손된 상태. 공급망 정상화 전까지 방어적 접근이 타당함.",
      pros: [
        "중단이 48시간 수준으로 제한되면 중장기 AI·에너지 스토리는 유지 가능",
        "가격 인하로 점유율 방어 여지가 일부 존재",
      ],
      cons: [
        "기가팩토리 가동 중단으로 인도량·가이던스 하향 리스크 확대",
        "유럽 ASP 압박과 마진 축소 우려가 동시에 부각",
        "옵션·SNS 부정 감성 급증으로 단기 변동성 확대 가능성",
      ],
      chatHistory: [
        {
          role: "assistant",
          content:
            "악재 샘플 잘 넣었다. 감성 부정 60%, 모멘텀 34점. '일시 중단'이라는 표현에 안심하지 말고, 리드타임·인도량 숫자를 먼저 물어봐.",
          timestamp: now,
        },
      ],
      sourceText: payload.newsText,
      evidence: evidence.length > 0 ? evidence : tslaDemoReport.evidence,
      signalTimeline: [
        ...prevTimeline,
        {
          id: `local-tsla-t-${Date.now()}`,
          createdAt: now,
          signal: "SELL",
          momentumScore: 34,
          note: "신규 악재 분석",
        },
      ],
      scenario: tslaDemoReport.scenario,
    };
  }

  return {
    id: `local-${Date.now()}`,
    type: payload.type,
    targetName: payload.targetName,
    createdAt: now,
    signal: "HOLD",
    momentumScore: 55,
    sentiment: { positive: 40, neutral: 35, negative: 25 },
    metrics: {
      financialImpact: 3.2,
      macroRisk: 3.0,
      growthPotential: 3.4,
      trendStrength: 3.1,
      marketPsychology: 3.0,
    },
    summary:
      "입력된 뉴스 문맥 기준으로 뚜렷한 방향성이 부족하다. Claude API 연동 전 Mock 결과이므로, 핵심 수치·일정·규제 문장을 보강하면 시그널 정밀도가 올라간다.",
    pros: [
      "추가 확인 시 상방 시나리오 여지 존재",
      "극단적 부정 키워드 비중은 제한적",
    ],
    cons: [
      "근거 문장이 부족해 확신도 낮음",
      "매크로·밸류에이션 리스크 미반영 가능",
    ],
    chatHistory: [
      {
        role: "assistant",
        content:
          "분석은 돌려봤는데 근거가 얇다. 숫자·일정·규제 문장을 더 넣거나, 지금 떠오르는 의심 포인트를 팩트체크 질문으로 던져봐.",
        timestamp: now,
      },
    ],
    sourceText: payload.newsText,
    evidence:
      evidence.length > 0
        ? evidence
        : [
            {
              id: "fallback-e1",
              label: "입력 원문",
              quote: payload.newsText.slice(0, 40),
              polarity: "neutral",
            },
          ],
    signalTimeline: [
      {
        id: `local-t-${Date.now()}`,
        createdAt: now,
        signal: "HOLD",
        momentumScore: 55,
        note: "첫 분석",
      },
    ],
    scenario: {
      referencePrice: 100,
      currency: "USD",
      suggestedStopLossPct: 7,
      suggestedTakeProfitPct: 10,
    },
  };
}

function mergeReports(
  remote: Record<string, AnalysisReport>,
  local: Record<string, AnalysisReport>
) {
  return { ...local, ...remote };
}

function mergeHistory(remote: HistoryItem[], local: HistoryItem[]) {
  const map = new Map<string, HistoryItem>();
  [...local, ...remote].forEach((item) => map.set(item.id, item));
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

function resolveReportIdForTicker(
  ticker: string,
  reports: Record<string, AnalysisReport>,
  history: HistoryItem[]
): string {
  const normalized = ticker.toUpperCase();
  const fromHistory = history.find(
    (item) => parseTickerFromName(item.targetName) === normalized
  );
  if (fromHistory && reports[fromHistory.id]) return fromHistory.id;

  const fromReports = Object.values(reports).find(
    (report) => parseTickerFromName(report.targetName) === normalized
  );
  if (fromReports) return fromReports.id;

  return nvdaDemoReport.id;
}

export default function HomePage() {
  const [history, setHistory] = useState<HistoryItem[]>(mockHistory);
  const [reports, setReports] =
    useState<Record<string, AnalysisReport>>(demoReportsById);
  const [activeId, setActiveId] = useState(nvdaDemoReport.id);
  const [formKey, setFormKey] = useState(0);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [watchlistItems, setWatchlistItems] = useState<WatchlistItem[]>([]);
  const [watchlistSyncStatus, setWatchlistSyncStatus] =
    useState<WatchlistSyncStatus>("loading");

  const refreshWatchlist = useCallback(async (user: User | null) => {
    setWatchlistSyncStatus("loading");
    const result = await loadWatchlist(user);
    setWatchlistItems(result.items);
    setWatchlistSyncStatus(result.status);
  }, []);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      refreshWatchlist(null);
      return;
    }

    const client = supabase;
    let mounted = true;

    async function hydrateAuth() {
      const { data } = await client.auth.getUser();
      if (!mounted) return;

      const user = data.user;
      setAuthUser(user);

      if (user) {
        try {
          await mergeLocalWatchlistToCloud(user.id);
        } catch (error) {
          console.warn("[watchlist] merge on login failed:", error);
        }
      }

      await refreshWatchlist(user);
    }

    hydrateAuth();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange(async (_event, session) => {
      const user = session?.user ?? null;
      setAuthUser(user);

      if (user) {
        try {
          await mergeLocalWatchlistToCloud(user.id);
        } catch (error) {
          console.warn("[watchlist] merge on auth change failed:", error);
        }
      }

      await refreshWatchlist(user);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [refreshWatchlist]);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      setSyncStatus("syncing");
      const remote = await loadAnalysisHistory();
      if (cancelled) return;

      if (!remote) {
        setSyncStatus("offline");
        return;
      }

      setReports((prev) => mergeReports(remote.reports, prev));
      setHistory((prev) => mergeHistory(remote.history, prev));
      setSyncStatus("synced");

      // seed demo reports once so Firebase has baseline data
      await Promise.all(
        Object.values(demoReportsById).map((report) => saveAnalysisReport(report))
      );
    }

    hydrate().catch(() => {
      if (!cancelled) setSyncStatus("error");
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const activeReport = useMemo(
    () => reports[activeId] ?? nvdaDemoReport,
    [reports, activeId]
  );

  const handleAnalyze = async (payload: {
    targetName: string;
    type: AnalysisType;
    newsText: string;
  }) => {
    const report = buildLocalReport(payload);
    setReports((prev) => ({ ...prev, [report.id]: report }));
    setHistory((prev) => [
      {
        id: report.id,
        type: report.type,
        targetName: report.targetName,
        signal: report.signal,
        momentumScore: report.momentumScore,
        createdAt: report.createdAt,
      },
      ...prev.filter((h) => h.id !== report.id),
    ]);
    setActiveId(report.id);

    setSyncStatus("syncing");
    const ok = await saveAnalysisReport(report);
    setSyncStatus(ok ? "synced" : "error");
  };

  const handleNewAnalysis = () => {
    setFormKey((k) => k + 1);
  };

  const handleSelectHistory = (id: string) => {
    setActiveId(reports[id] ? id : nvdaDemoReport.id);
  };

  const handleWatchlistChange = (
    items: WatchlistItem[],
    status: WatchlistSyncStatus
  ) => {
    setWatchlistItems(items);
    setWatchlistSyncStatus(status);
  };

  const handleWatchlistSelect = (item: WatchlistItem) => {
    const reportId = resolveReportIdForTicker(
      item.ticker,
      reports,
      history
    );
    setActiveId(reportId);
  };

  const handleWatchlistRemove = async (ticker: string) => {
    const result = await removeWatchlistItem(authUser, ticker);
    setWatchlistItems(result.items);
    setWatchlistSyncStatus(result.status);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-950 text-zinc-100">
      <div className="hidden w-[20%] min-w-[220px] max-w-[280px] shrink-0 lg:block">
        <HistorySidebar
          history={history}
          activeId={activeId}
          onSelect={handleSelectHistory}
          onNewAnalysis={handleNewAnalysis}
          syncStatus={syncStatus}
          watchlistItems={watchlistItems}
          watchlistSyncStatus={watchlistSyncStatus}
          watchlistLoggedIn={Boolean(authUser)}
          onWatchlistSelect={handleWatchlistSelect}
          onWatchlistRemove={handleWatchlistRemove}
        />
      </div>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-zinc-800/80 px-4 py-3 lg:px-5">
          <AnalysisForm key={formKey} onAnalyze={handleAnalyze} />
        </header>
        <div className="flex-1 overflow-y-auto px-4 py-5 lg:px-5">
          <Dashboard
            report={activeReport}
            watchlistItems={watchlistItems}
            watchlistSyncStatus={watchlistSyncStatus}
            onWatchlistChange={handleWatchlistChange}
          />
        </div>
      </main>

      <div className="hidden w-[30%] min-w-[300px] max-w-[420px] shrink-0 xl:block">
        <FactBot
          key={activeReport.id}
          initialHistory={activeReport.chatHistory}
          targetName={activeReport.targetName}
        />
      </div>
    </div>
  );
}
