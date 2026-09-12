import type { AnalysisReport, HistoryItem } from "@/types/analysis";

export interface DemoBundle {
  reports: Record<string, AnalysisReport>;
  history: HistoryItem[];
  featuredReportIds: string[];
  source: "demo";
}
