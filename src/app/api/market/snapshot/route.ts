import { NextResponse } from "next/server";
import {
  fetchMarketQuoteSnapshot,
  fetchMarketSnapshot,
} from "@/lib/market/finnhub";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get("symbol")?.trim().toUpperCase();

  if (!symbol || !/^[A-Z0-9.^]{1,12}$/.test(symbol)) {
    return NextResponse.json(
      { error: "Invalid or missing symbol query param" },
      { status: 400 }
    );
  }

  const quotesOnly =
    searchParams.get("news") === "0" || searchParams.get("quotesOnly") === "1";
  const snapshot = quotesOnly
    ? await fetchMarketQuoteSnapshot(symbol)
    : await fetchMarketSnapshot(symbol);
  return NextResponse.json(snapshot);
}
