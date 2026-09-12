import localforage from "localforage";
import type { AnalysisReport, HistoryItem } from "@/types/analysis";

const STORAGE_KEY = "live_reports_v1";
const MAX_LIVE = 20;

const store = localforage.createInstance({
  name: "briefing-room",
  storeName: "live_reports",
  description: "Claude / live analysis reports kept on this device",
});

function toHistoryItem(report: AnalysisReport): HistoryItem {
  return {
    id: report.id,
    type: report.type,
    targetName: report.targetName,
    signal: report.signal,
    momentumScore: report.momentumScore,
    createdAt: report.createdAt,
  };
}

export async function loadLiveReports(): Promise<{
  reports: Record<string, AnalysisReport>;
  history: HistoryItem[];
} | null> {
  try {
    const saved = await store.getItem<Record<string, AnalysisReport>>(
      STORAGE_KEY
    );
    if (!saved || typeof saved !== "object") return null;
    const reports: Record<string, AnalysisReport> = {};
    for (const [id, report] of Object.entries(saved)) {
      if (report && typeof report.id === "string") {
        reports[id] = report;
      }
    }
    if (Object.keys(reports).length === 0) return null;
    const history = Object.values(reports)
      .map(toHistoryItem)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    return { reports, history };
  } catch (error) {
    console.warn("[liveReportStore] load failed:", error);
    return null;
  }
}

export async function saveLiveReport(report: AnalysisReport): Promise<void> {
  try {
    const current =
      (await store.getItem<Record<string, AnalysisReport>>(STORAGE_KEY)) ?? {};
    const next = { ...current, [report.id]: report };
    const ids = Object.values(next)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, MAX_LIVE)
      .map((item) => item.id);
    const trimmed: Record<string, AnalysisReport> = {};
    for (const id of ids) {
      trimmed[id] = next[id];
    }
    await store.setItem(STORAGE_KEY, trimmed);
  } catch (error) {
    console.warn("[liveReportStore] save failed:", error);
  }
}
