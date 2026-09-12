"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { User } from "@supabase/supabase-js";
import AuthRequiredModal from "@/components/auth/AuthRequiredModal";
import ApprovalRequiredModal from "@/components/auth/ApprovalRequiredModal";
import HistorySidebar from "@/components/sidebar/HistorySidebar";
import ClientSidebarFrame from "@/components/sidebar/ClientSidebarFrame";
import AnalysisForm from "@/components/analysis/AnalysisForm";
import Dashboard from "@/components/dashboard/Dashboard";
import MarketOverviewStrip from "@/components/dashboard/MarketOverviewStrip";
import FactBot from "@/components/chat/FactBot";
import {
  demoReportsById,
  nvdaDemoReport,
  tslaDemoReport,
} from "@/constants/demoData";
import { fetchDemoBundle } from "@/lib/demo/fetchDemoBundle";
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
import { pickHomeReport } from "@/lib/homeReportPicker";
import {
  loadLastViewedReportId,
  saveLastViewedReportId,
} from "@/lib/lastViewedStore";
import { loadLiveReports, saveLiveReport } from "@/lib/liveReportStore";
import { useAccess } from "@/hooks/useAccess";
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
  const { approved, pending, authReady: accessReady } = useAccess();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [reports, setReports] = useState<Record<string, AnalysisReport>>({});
  const [demoReady, setDemoReady] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [homePickLabel, setHomePickLabel] = useState("");
  const [homeReady, setHomeReady] = useState(false);
  const [composingNew, setComposingNew] = useState(false);
  const initialPickDone = useRef(false);
  const [formKey, setFormKey] = useState(0);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [authUser, setAuthUser] = useState<User | null>(null);
  const [watchlistItems, setWatchlistItems] = useState<WatchlistItem[]>([]);
  const [watchlistSyncStatus, setWatchlistSyncStatus] =
    useState<WatchlistSyncStatus>("loading");
  const [refreshBusy, setRefreshBusy] = useState(false);
  const [refreshHint, setRefreshHint] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);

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

    async function loadDemo() {
      const bundle = await fetchDemoBundle();
      if (cancelled) return;
      setReports(bundle.reports);
      setHistory(bundle.history);
      setDemoReady(true);
    }

    loadDemo();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (initialPickDone.current) return;
    if (!demoReady) return;
    if (watchlistSyncStatus === "loading") return;
    if (syncStatus === "idle" || syncStatus === "syncing") return;

    let cancelled = false;

    async function pickInitialReport() {
      const wantsNew =
        typeof window !== "undefined" &&
        new URLSearchParams(window.location.search).get("new") === "1";

      if (wantsNew) {
        if (cancelled) return;
        setActiveId(null);
        setHomePickLabel("");
        setComposingNew(true);
        setFormKey((k) => k + 1);
        setHomeReady(true);
        initialPickDone.current = true;
        window.history.replaceState({}, "", "/");
        return;
      }

      const lastViewedId = await loadLastViewedReportId();
      if (cancelled) return;

      const pick = pickHomeReport({
        userId: authUser?.id ?? null,
        lastViewedId,
        watchlistItems,
        history,
        reports,
      });

      setActiveId(pick.reportId);
      setHomePickLabel(pick.label);
      setComposingNew(false);
      setHomeReady(true);
      initialPickDone.current = true;
    }

    pickInitialReport();

    return () => {
      cancelled = true;
    };
  }, [
    demoReady,
    authUser,
    watchlistItems,
    watchlistSyncStatus,
    history,
    reports,
    syncStatus,
  ]);

  useEffect(() => {
    if (!initialPickDone.current || !activeId) return;
    saveLastViewedReportId(activeId);
  }, [activeId]);

  useEffect(() => {
    if (!demoReady) return;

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
  }, [demoReady]);

  useEffect(() => {
    if (!demoReady) return;
    let cancelled = false;

    loadLiveReports().then((live) => {
      if (cancelled || !live) return;
      setReports((prev) => mergeReports(live.reports, prev));
      setHistory((prev) => mergeHistory(live.history, prev));
    });

    return () => {
      cancelled = true;
    };
  }, [demoReady]);

  const activeReport = useMemo(() => {
    if (!activeId) return null;
    return reports[activeId] ?? demoReportsById[activeId] ?? null;
  }, [reports, activeId]);

  const handleAnalyze = async (payload: {
    targetName: string;
    type: AnalysisType;
    newsText: string;
  }) => {
    if (!authUser) return;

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
    setHomePickLabel("최근 분석");
    setComposingNew(false);
    void saveLiveReport(report);

    setSyncStatus("syncing");
    const ok = await saveAnalysisReport(report);
    setSyncStatus(ok ? "synced" : "error");
  };

  const handleNewAnalysis = () => {
    setFormKey((k) => k + 1);
    setActiveId(null);
    setHomePickLabel("");
    setComposingNew(true);
  };

  const handleSelectHistory = (id: string) => {
    const exists = Boolean(reports[id] ?? demoReportsById[id]);
    if (!exists) {
      // Keep current briefing instead of jumping to empty "new analysis"
      setHomePickLabel("이 종목의 상세 브리핑이 아직 없습니다");
      return;
    }
    setActiveId(id);
    setHomePickLabel("히스토리에서 선택");
    setComposingNew(false);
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
    setHomePickLabel("관심 종목");
    setComposingNew(false);
  };

  const handleWatchlistRemove = async (ticker: string) => {
    const result = await removeWatchlistItem(authUser, ticker);
    setWatchlistItems(result.items);
    setWatchlistSyncStatus(result.status);
  };

  const handleMarketSymbolSelect = (symbol: string) => {
    const reportId = resolveReportIdForTicker(symbol, reports, history);
    setActiveId(reportId);
    setHomePickLabel("Market Tape");
    setComposingNew(false);
  };

  const handleRefreshAnalysis = async () => {
    if (!activeReport || refreshBusy) return;
    if (!accessReady) return;
    if (!authUser) {
      setShowAuthModal(true);
      return;
    }
    if (!approved) {
      setShowApprovalModal(true);
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setRefreshHint("Supabase 로그인이 설정되지 않았습니다.");
      return;
    }

    setRefreshBusy(true);
    setRefreshHint("Finnhub 시세·뉴스 수집 중… (클릭 시에만 Claude 호출)");

    try {
      const { data } = await supabase.auth.getSession();
      const token = data.session?.access_token;
      if (!token) {
        setShowAuthModal(true);
        return;
      }

      const res = await fetch("/api/analysis/refresh", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          reportId: activeReport.id,
          targetName: activeReport.targetName,
          type: activeReport.type,
          previousTimeline: activeReport.signalTimeline,
        }),
      });

      if (res.status === 401) {
        setShowAuthModal(true);
        return;
      }
      if (res.status === 403) {
        setShowApprovalModal(true);
        return;
      }
      if (!res.ok) {
        const err = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(err?.error || "재분석에 실패했습니다.");
      }

      const payload = (await res.json()) as {
        report: AnalysisReport;
        meta: {
          usedClaude: boolean;
          claudeError?: string | null;
          marketSource: string;
        };
      };
      const report = payload.report;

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
      setHomePickLabel(
        payload.meta.usedClaude
          ? "Finnhub + Claude 재분석"
          : "Finnhub 규칙 재분석"
      );
      setRefreshHint(
        payload.meta.usedClaude
          ? `갱신됨 · 시장=${payload.meta.marketSource} · Claude 문장 사용 (종량제 1회)`
          : `갱신됨 · 시장=${payload.meta.marketSource} · ${payload.meta.claudeError ?? "Claude 없이 템플릿 문장"}`
      );
      void saveLiveReport(report);

      setSyncStatus("syncing");
      const ok = await saveAnalysisReport(report);
      setSyncStatus(ok ? "synced" : "error");
    } catch (error) {
      setRefreshHint(
        error instanceof Error ? error.message : "재분석 중 오류가 발생했습니다."
      );
    } finally {
      setRefreshBusy(false);
    }
  };

  const activeTicker = activeReport
    ? parseTickerFromName(activeReport.targetName)
    : null;

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-950 text-zinc-100">
      <ClientSidebarFrame>
        <HistorySidebar
          history={history}
          activeId={activeId ?? ""}
          onSelect={handleSelectHistory}
          onNewAnalysis={handleNewAnalysis}
          syncStatus={syncStatus}
          watchlistItems={watchlistItems}
          watchlistSyncStatus={watchlistSyncStatus}
          watchlistLoggedIn={Boolean(authUser)}
          onWatchlistSelect={handleWatchlistSelect}
          onWatchlistRemove={handleWatchlistRemove}
        />
      </ClientSidebarFrame>

      <main className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-zinc-800/80 px-4 py-3 lg:px-5">
          <AnalysisForm
            key={formKey}
            onAnalyze={handleAnalyze}
            autoFocus={formKey > 0}
          />
        </header>
        <div className="flex-1 overflow-y-auto px-4 py-5 lg:px-5">
          <MarketOverviewStrip
            onSelectSymbol={handleMarketSymbolSelect}
            activeSymbol={activeTicker}
          />
          {pending && (
            <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-200">
              이 계정은 아직 관리자 승인을 받지 않았습니다. Claude 호출(「새로
              분석하기」)은 차단됩니다.{" "}
              <Link href="/pending" className="font-medium underline">
                승인 상태 보기
              </Link>
            </div>
          )}
          {!homeReady ? (
            <div className="space-y-4">
              <div className="h-8 w-48 animate-pulse rounded-lg bg-zinc-900" />
              <div className="h-64 animate-pulse rounded-xl bg-zinc-900/60" />
            </div>
          ) : composingNew || !activeReport ? (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 px-6 py-16 text-center">
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-emerald-500/80">
                New Analysis
              </p>
              <h2 className="mt-2 text-lg font-semibold text-zinc-100">
                새 분석을 시작해 보세요
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-500">
                위 입력창에 종목명과 뉴스·리포트 텍스트를 넣은 뒤{" "}
                <span className="text-zinc-300">AI 분석 시작</span>을 누르세요.
                샘플이 필요하면 테슬라 악재 뉴스 버튼을 이용할 수 있습니다.
              </p>
            </div>
          ) : (
            <Dashboard
              key={activeReport.id}
              report={activeReport}
              homePickLabel={homePickLabel}
              watchlistItems={watchlistItems}
              watchlistSyncStatus={watchlistSyncStatus}
              onWatchlistChange={handleWatchlistChange}
              onRefreshAnalysis={handleRefreshAnalysis}
              refreshBusy={refreshBusy}
              refreshHint={refreshHint}
            />
          )}
        </div>
      </main>

      <div className="hidden h-full min-h-0 w-[30%] min-w-[300px] max-w-[420px] shrink-0 flex-col border-l border-zinc-800/80 bg-zinc-950 xl:flex">
          {activeReport && !composingNew ? (
            <FactBot
              key={`${activeReport.id}-${activeReport.createdAt}`}
              initialHistory={activeReport.chatHistory}
              targetName={activeReport.targetName}
            />
          ) : (
            <>
              <div className="border-b border-zinc-800/80 px-4 py-4">
                <p className="text-sm font-semibold text-zinc-100">T-Bot</p>
                <p className="text-[11px] text-zinc-500">
                  분석을 열면 팩트체크 챗이 여기에 표시됩니다
                </p>
              </div>
              <div className="flex flex-1 items-center justify-center px-4 text-center text-xs text-zinc-600">
                사이드바에서 종목을 선택하거나 새 분석을 시작하세요
              </div>
            </>
          )}
      </div>

      <AuthRequiredModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        description="새로 분석하기는 로그인 후 이용할 수 있습니다. 클릭할 때만 Finnhub·Claude를 호출합니다."
        nextPath="/"
      />
      <ApprovalRequiredModal
        open={showApprovalModal}
        onClose={() => setShowApprovalModal(false)}
      />
    </div>
  );
}
