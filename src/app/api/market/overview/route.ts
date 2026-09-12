import { NextResponse } from "next/server";
import {
  MOVERS_UNIVERSE,
  fetchMarketOverview,
  type MarketOverviewMode,
} from "@/lib/market/finnhub";

/**
 * Home “상승 Top 5” — scan mega-cap universe via Finnhub quotes,
 * rank by changePct. Falls back to Mock quotes without a key.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const modeParam = searchParams.get("mode");
  const mode: MarketOverviewMode =
    modeParam === "fixed" ? "fixed" : "gainers";

  const raw = searchParams.get("symbols");
  const symbols = raw
    ? raw
        .split(",")
        .map((s) => s.trim().toUpperCase())
        .filter((s) => /^[A-Z0-9.^]{1,12}$/.test(s))
    : [...MOVERS_UNIVERSE];

  const limitRaw = Number(searchParams.get("limit") ?? "5");
  const limit = Number.isFinite(limitRaw) ? limitRaw : 5;

  const overview = await fetchMarketOverview({
    symbols: symbols.length > 0 ? symbols : MOVERS_UNIVERSE,
    mode,
    limit,
  });

  return NextResponse.json(overview, {
    headers: {
      "Cache-Control": "public, s-maxage=45, stale-while-revalidate=90",
    },
  });
}
