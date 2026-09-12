import {
  FEATURED_REPORT_IDS,
  demoReportsById,
  mockHistory,
} from "@/constants/demoData";
import type { DemoBundle } from "@/types/demo";

function localFallback(): DemoBundle {
  return {
    reports: demoReportsById,
    history: mockHistory,
    featuredReportIds: [...FEATURED_REPORT_IDS],
    source: "demo",
  };
}

/** Load curated demo reports for the home desk. Falls back to local constants. */
export async function fetchDemoBundle(): Promise<DemoBundle> {
  try {
    const res = await fetch("/api/demo/bundle", {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "default",
    });
    if (!res.ok) return localFallback();

    const data = (await res.json()) as Partial<DemoBundle>;
    if (
      !data.reports ||
      typeof data.reports !== "object" ||
      !Array.isArray(data.history)
    ) {
      return localFallback();
    }

    return {
      reports: data.reports,
      history: data.history,
      featuredReportIds: Array.isArray(data.featuredReportIds)
        ? data.featuredReportIds
        : [...FEATURED_REPORT_IDS],
      source: "demo",
    };
  } catch (error) {
    console.warn("[demo] fetchDemoBundle failed, using local fallback:", error);
    return localFallback();
  }
}
