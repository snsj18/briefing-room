import type { MarketNewsItem, MarketQuote, MarketSnapshot } from "@/types/market";

const FINNHUB_BASE = "https://finnhub.io/api/v1";

/**
 * Liquid mega-cap universe we scan for “상승 Top 5”.
 * Finnhub free tier has no official gainers endpoint, so we quote this set
 * and rank by changePct (cached via the API route).
 */
export const MOVERS_UNIVERSE = [
  "NVDA",
  "TSLA",
  "AAPL",
  "MSFT",
  "GOOGL",
  "AMZN",
  "META",
  "AMD",
  "INTC",
  "NFLX",
] as const;

/** @deprecated use MOVERS_UNIVERSE — kept for any older imports */
export const HOME_MARKET_SYMBOLS = MOVERS_UNIVERSE;

function isIndexSymbol(symbol: string): boolean {
  return symbol === "KOSPI" || symbol === "NDX";
}

/** US-style tickers can use Finnhub quote + company-news when a key is set. */
function finnhubSupports(symbol: string): boolean {
  const upper = symbol.toUpperCase();
  if (isIndexSymbol(upper)) return false;
  return /^[A-Z]{1,5}(\.[A-Z]{1,3})?$/.test(upper);
}

const MOCK_QUOTES: Record<string, Omit<MarketQuote, "symbol" | "asOf">> = {
  NVDA: {
    price: 875.28,
    change: 12.44,
    changePct: 1.44,
    high: 882.1,
    low: 860.5,
    open: 864.0,
    prevClose: 862.84,
    currency: "USD",
  },
  TSLA: {
    price: 248.48,
    change: -4.22,
    changePct: -1.67,
    high: 255.2,
    low: 246.1,
    open: 252.9,
    prevClose: 252.7,
    currency: "USD",
  },
  AAPL: {
    price: 218.36,
    change: 1.12,
    changePct: 0.52,
    high: 219.8,
    low: 216.4,
    open: 217.1,
    prevClose: 217.24,
    currency: "USD",
  },
  MSFT: {
    price: 425.2,
    change: 3.15,
    changePct: 0.75,
    high: 428.0,
    low: 421.4,
    open: 422.1,
    prevClose: 422.05,
    currency: "USD",
  },
  GOOGL: {
    price: 176.45,
    change: -0.88,
    changePct: -0.5,
    high: 178.2,
    low: 175.6,
    open: 177.1,
    prevClose: 177.33,
    currency: "USD",
  },
  AMZN: {
    price: 186.2,
    change: 4.1,
    changePct: 2.25,
    high: 187.5,
    low: 182.0,
    open: 183.1,
    prevClose: 182.1,
    currency: "USD",
  },
  META: {
    price: 512.4,
    change: 8.9,
    changePct: 1.77,
    high: 516.0,
    low: 505.2,
    open: 506.0,
    prevClose: 503.5,
    currency: "USD",
  },
  AMD: {
    price: 158.3,
    change: 5.2,
    changePct: 3.4,
    high: 160.1,
    low: 154.0,
    open: 154.8,
    prevClose: 153.1,
    currency: "USD",
  },
  INTC: {
    price: 22.4,
    change: 0.35,
    changePct: 1.59,
    high: 22.7,
    low: 21.9,
    open: 22.0,
    prevClose: 22.05,
    currency: "USD",
  },
  NFLX: {
    price: 702.1,
    change: 9.4,
    changePct: 1.36,
    high: 708.0,
    low: 694.0,
    open: 695.5,
    prevClose: 692.7,
    currency: "USD",
  },
  KOSPI: {
    price: 2680.4,
    change: 8.2,
    changePct: 0.31,
    high: 2692.0,
    low: 2668.0,
    open: 2672.0,
    prevClose: 2672.2,
    currency: "KRW",
  },
  NDX: {
    price: 19840.6,
    change: 142.3,
    changePct: 0.72,
    high: 19910.0,
    low: 19680.4,
    open: 19720.0,
    prevClose: 19698.3,
    currency: "USD",
  },
};

function mockNews(symbol: string): MarketNewsItem[] {
  const now = Date.now();
  return [
    {
      id: `${symbol}-n1`,
      headline: `${symbol} — 시장 브리핑 헤드라인 (Mock)`,
      summary:
        "Finnhub API 키가 없거나 지수 종목이라 Mock 뉴스를 표시합니다. FINNHUB_API_KEY를 설정하면 실시간 헤드라인을 가져옵니다.",
      source: "BriefingRoom Mock",
      url: "#",
      publishedAt: new Date(now - 3600_000).toISOString(),
    },
    {
      id: `${symbol}-n2`,
      headline: `${symbol} 관련 매크로·수급 이슈 점검`,
      summary: "변동성 확대 구간에서는 손절·비중 규칙을 먼저 정하고 진입하세요.",
      source: "BriefingRoom Mock",
      url: "#",
      publishedAt: new Date(now - 7200_000).toISOString(),
    },
  ];
}

function buildMockSnapshot(symbol: string): MarketSnapshot {
  const upper = symbol.toUpperCase();
  const mock = MOCK_QUOTES[upper];
  const asOf = new Date().toISOString();
  return {
    symbol: upper,
    quote: mock
      ? { symbol: upper, asOf, ...mock }
      : null,
    news: mockNews(upper),
    source: "mock",
  };
}

function formatDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

/** Drop promo / unrelated tape headlines that make the UI look broken. */
function isLowQualityNews(
  item: { headline: string; summary: string; source: string },
  symbol: string
): boolean {
  const blob = `${item.headline} ${item.summary} ${item.source}`.toLowerCase();
  const spamHints = [
    "get insights",
    "sign up",
    "subscribe",
    "click here",
    "chartmill",
    "whats going on in today's session",
    "what's going on in today's session",
    "top gainers and losers",
  ];
  if (spamHints.some((hint) => blob.includes(hint))) return true;

  const companyHints: Record<string, string[]> = {
    AAPL: ["aapl", "apple"],
    NVDA: ["nvda", "nvidia"],
    TSLA: ["tsla", "tesla"],
    MSFT: ["msft", "microsoft"],
    GOOGL: ["googl", "google", "alphabet"],
    AMZN: ["amzn", "amazon"],
    META: ["meta", "facebook"],
    AMD: ["amd"],
    INTC: ["intc", "intel"],
    NFLX: ["nflx", "netflix"],
  };
  const hints = companyHints[symbol] ?? [symbol.toLowerCase()];
  const mentionsCompany = hints.some((h) => blob.includes(h));
  // Company-news endpoints still mix in unrelated tape items — keep only on-ticker copy.
  if (!mentionsCompany) return true;
  return false;
}

export function isFinnhubConfigured(): boolean {
  return Boolean(process.env.FINNHUB_API_KEY?.trim());
}

type FinnhubQuoteJson = {
  c?: number;
  d?: number;
  dp?: number;
  h?: number;
  l?: number;
  o?: number;
  pc?: number;
  t?: number;
};

async function fetchFinnhubQuoteJson(
  symbol: string,
  apiKey: string
): Promise<FinnhubQuoteJson | null> {
  const quoteUrl = `${FINNHUB_BASE}/quote?symbol=${encodeURIComponent(symbol)}&token=${apiKey}`;
  const quoteRes = await fetch(quoteUrl, { next: { revalidate: 60 } });
  if (!quoteRes.ok) {
    console.warn("[market] Finnhub quote failed:", quoteRes.status, symbol);
    return null;
  }
  return (await quoteRes.json()) as FinnhubQuoteJson;
}

function quoteFromFinnhubJson(
  symbol: string,
  quoteJson: FinnhubQuoteJson
): MarketQuote | null {
  if (!quoteJson.c || quoteJson.c <= 0) return null;
  const asOf = quoteJson.t
    ? new Date(quoteJson.t * 1000).toISOString()
    : new Date().toISOString();

  return {
    symbol,
    price: quoteJson.c,
    change: quoteJson.d ?? 0,
    changePct: quoteJson.dp ?? 0,
    high: quoteJson.h ?? quoteJson.c,
    low: quoteJson.l ?? quoteJson.c,
    open: quoteJson.o ?? quoteJson.c,
    prevClose: quoteJson.pc ?? quoteJson.c,
    currency: "USD",
    asOf,
  };
}

/** Quote-only fetch for the home tape (saves Finnhub news quota). */
export async function fetchMarketQuoteSnapshot(
  symbol: string
): Promise<MarketSnapshot> {
  const upper = symbol.toUpperCase();
  const apiKey = process.env.FINNHUB_API_KEY?.trim();

  if (!apiKey || !finnhubSupports(upper)) {
    const mock = buildMockSnapshot(upper);
    return { ...mock, news: [] };
  }

  try {
    const quoteJson = await fetchFinnhubQuoteJson(upper, apiKey);
    if (!quoteJson) return { ...buildMockSnapshot(upper), news: [] };

    const quote = quoteFromFinnhubJson(upper, quoteJson);
    if (!quote) return { ...buildMockSnapshot(upper), news: [] };

    return { symbol: upper, quote, news: [], source: "finnhub" };
  } catch (error) {
    console.warn("[market] Finnhub quote error:", error);
    return { ...buildMockSnapshot(upper), news: [] };
  }
}

export type MarketOverviewMode = "gainers" | "fixed";

export async function fetchMarketOverview(options?: {
  symbols?: readonly string[];
  mode?: MarketOverviewMode;
  limit?: number;
}): Promise<{
  configured: boolean;
  mode: MarketOverviewMode;
  title: string;
  subtitle: string;
  universeSize: number;
  items: MarketSnapshot[];
}> {
  const mode: MarketOverviewMode = options?.mode ?? "gainers";
  const limit = Math.min(Math.max(options?.limit ?? 5, 1), 10);
  const universe =
    options?.symbols && options.symbols.length > 0
      ? options.symbols
      : MOVERS_UNIVERSE;

  const configured = isFinnhubConfigured();
  const unique = [...new Set(universe.map((s) => s.toUpperCase()))].slice(
    0,
    20
  );
  const scanned = await Promise.all(
    unique.map((symbol) => fetchMarketQuoteSnapshot(symbol))
  );

  let items: MarketSnapshot[];
  if (mode === "gainers") {
    const withQuote = scanned.filter((s) => s.quote);
    const gainers = withQuote
      .filter((s) => (s.quote?.changePct ?? 0) > 0)
      .sort(
        (a, b) => (b.quote?.changePct ?? 0) - (a.quote?.changePct ?? 0)
      );
    // If the tape is mostly red, still show the least-down names so UI isn't empty
    items =
      gainers.length > 0
        ? gainers.slice(0, limit)
        : [...withQuote]
            .sort(
              (a, b) => (b.quote?.changePct ?? 0) - (a.quote?.changePct ?? 0)
            )
            .slice(0, limit);
  } else {
    items = scanned.slice(0, limit);
  }

  return {
    configured,
    mode,
    title: "상승 Top 5",
    subtitle:
      mode === "gainers"
        ? `메가캡 ${unique.length}종 스캔 · 등락률 상위`
        : "지정 종목",
    universeSize: unique.length,
    items,
  };
}

export async function fetchMarketSnapshot(
  symbol: string
): Promise<MarketSnapshot> {
  const upper = symbol.toUpperCase();
  const apiKey = process.env.FINNHUB_API_KEY?.trim();

  if (!apiKey || !finnhubSupports(upper)) {
    return buildMockSnapshot(upper);
  }

  const to = new Date();
  const from = new Date(to.getTime() - 7 * 86400_000);

  try {
    const newsUrl = `${FINNHUB_BASE}/company-news?symbol=${encodeURIComponent(upper)}&from=${formatDate(from)}&to=${formatDate(to)}&token=${apiKey}`;

    const [quoteJson, newsRes] = await Promise.all([
      fetchFinnhubQuoteJson(upper, apiKey),
      fetch(newsUrl, { next: { revalidate: 300 } }),
    ]);

    if (!quoteJson) {
      return buildMockSnapshot(upper);
    }

    const quote = quoteFromFinnhubJson(upper, quoteJson);
    if (!quote) {
      return buildMockSnapshot(upper);
    }

    let news: MarketNewsItem[] = [];
    if (newsRes.ok) {
      const newsJson = (await newsRes.json()) as Array<{
        id?: number;
        headline?: string;
        summary?: string;
        source?: string;
        url?: string;
        datetime?: number;
      }>;
      news = newsJson
        .map((item, idx) => ({
          id: String(item.id ?? `${upper}-news-${idx}`),
          headline: item.headline ?? "헤드라인 없음",
          summary: item.summary ?? "",
          source: item.source ?? "Finnhub",
          url: item.url ?? "#",
          publishedAt: item.datetime
            ? new Date(item.datetime * 1000).toISOString()
            : quote.asOf,
        }))
        .filter((item) => !isLowQualityNews(item, upper))
        .slice(0, 5);
    }

    if (news.length === 0) {
      news = mockNews(upper);
    }

    return { symbol: upper, quote, news, source: "finnhub" };
  } catch (error) {
    console.warn("[market] Finnhub fetch error:", error);
    return buildMockSnapshot(upper);
  }
}
