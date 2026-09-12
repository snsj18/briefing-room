"use client";

import { RefreshCw } from "lucide-react";
import type { AnalysisReport } from "@/types/analysis";
import { formatDateTime } from "@/lib/utils";
import SignalCard from "./SignalCard";
import SentimentDonut from "./SentimentDonut";
import MomentumRadar from "./MomentumRadar";
import ProsConsCard from "./ProsConsCard";
import SignalTimeline from "./SignalTimeline";
import EvidenceHighlight from "./EvidenceHighlight";
import ScenarioSimulator from "./ScenarioSimulator";
import AnalysisMemoCard from "./AnalysisMemoCard";
import WatchlistButton from "./WatchlistButton";
import MarketSnapshotBar from "./MarketSnapshotBar";
import type { WatchlistItem, WatchlistSyncStatus } from "@/types/watchlist";

interface DashboardProps {
  report: AnalysisReport;
  homePickLabel?: string;
  watchlistItems?: WatchlistItem[];
  watchlistSyncStatus?: WatchlistSyncStatus;
  onWatchlistChange?: (
    items: WatchlistItem[],
    status: WatchlistSyncStatus
  ) => void;
  onRefreshAnalysis?: () => void | Promise<void>;
  refreshBusy?: boolean;
  refreshHint?: string | null;
}

export default function Dashboard({
  report,
  homePickLabel,
  watchlistItems = [],
  watchlistSyncStatus = "idle",
  onWatchlistChange,
  onRefreshAnalysis,
  refreshBusy = false,
  refreshHint = null,
}: DashboardProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-emerald-500/80">
            {report.briefingSource === "claude"
              ? "Claude 재분석"
              : report.id.startsWith("live-")
                ? "Live 분석"
                : "Live Demo Dashboard"}
          </p>
          {homePickLabel && (
            <p className="mt-1 text-[10px] text-amber-400/90">{homePickLabel}</p>
          )}
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-zinc-50">
            {report.targetName} 모멘텀 브리핑
          </h2>
          {onWatchlistChange && (
            <div className="mt-2">
              <WatchlistButton
                targetName={report.targetName}
                items={watchlistItems}
                syncStatus={watchlistSyncStatus}
                onChange={onWatchlistChange}
              />
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <p className="text-[11px] text-zinc-500">
            {formatDateTime(report.createdAt)}
          </p>
          {onRefreshAnalysis && (
            <button
              type="button"
              onClick={() => void onRefreshAnalysis()}
              disabled={refreshBusy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${refreshBusy ? "animate-spin" : ""}`}
              />
              {refreshBusy ? "재분석 중…" : "새로 분석하기"}
            </button>
          )}
          {refreshHint && (
            <p
              className={`max-w-[280px] text-right text-[11px] leading-snug ${
                refreshHint.includes("Claude 문장 사용")
                  ? "text-emerald-400"
                  : "text-amber-300"
              }`}
            >
              {refreshHint}
            </p>
          )}
        </div>
      </div>

      <MarketSnapshotBar targetName={report.targetName} />

      <AnalysisMemoCard
        reportId={report.id}
        targetName={report.targetName}
      />

      <div className="grid gap-4 lg:grid-cols-3">
        <SignalCard
          signal={report.signal}
          momentumScore={report.momentumScore}
          summary={report.summary}
          targetName={report.targetName}
        />
        <SentimentDonut sentiment={report.sentiment} />
        <MomentumRadar metrics={report.metrics} />
      </div>

      <ProsConsCard pros={report.pros} cons={report.cons} />

      <SignalTimeline
        points={report.signalTimeline}
        targetName={report.targetName}
      />

      <EvidenceHighlight
        sourceText={report.sourceText}
        evidence={report.evidence}
      />

      <ScenarioSimulator
        key={`scenario-${report.id}`}
        targetName={report.targetName}
        signal={report.signal}
        scenario={report.scenario}
      />
    </div>
  );
}
