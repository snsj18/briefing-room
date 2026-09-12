import { NextResponse } from "next/server";
import {
  FEATURED_REPORT_IDS,
  demoReportsById,
  mockHistory,
} from "@/constants/demoData";
import type { DemoBundle } from "@/types/demo";

/**
 * Analysis/demo baseline for the home page.
 * Serves curated Mock reports + sidebar history (no auth, no Claude cost).
 */
export async function GET() {
  const body: DemoBundle = {
    reports: demoReportsById,
    history: mockHistory,
    featuredReportIds: [...FEATURED_REPORT_IDS],
    source: "demo",
  };

  return NextResponse.json(body, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
