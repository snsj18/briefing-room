"use client";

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
import type { WatchlistItem, WatchlistSyncStatus } from "@/types/watchlist";

interface DashboardProps {
  report: AnalysisReport;
  watchlistItems?: WatchlistItem[];
  watchlistSyncStatus?: WatchlistSyncStatus;
  onWatchlistChange?: (
    items: WatchlistItem[],
    status: WatchlistSyncStatus
  ) => void;
}

export default function Dashboard({
  report,
  watchlistItems = [],
  watchlistSyncStatus = "idle",
  onWatchlistChange,
}: DashboardProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-emerald-500/80">
            Live Demo Dashboard
          </p>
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
        <p className="text-[11px] text-zinc-500">
          {formatDateTime(report.createdAt)}
        </p>
      </div>

      <AnalysisMemoCard
        key={report.id}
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
        key={report.id}
        targetName={report.targetName}
        signal={report.signal}
        scenario={report.scenario}
      />
    </div>
  );
}
