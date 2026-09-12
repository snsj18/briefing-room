export interface MarketQuote {
  symbol: string;
  price: number;
  change: number;
  changePct: number;
  high: number;
  low: number;
  open: number;
  prevClose: number;
  currency: "USD" | "KRW";
  asOf: string;
}

export interface MarketNewsItem {
  id: string;
  headline: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
}

export interface MarketSnapshot {
  symbol: string;
  quote: MarketQuote | null;
  news: MarketNewsItem[];
  source: "finnhub" | "mock" | "unavailable";
}

export interface MarketOverviewResponse {
  configured: boolean;
  mode: "gainers" | "fixed";
  title: string;
  subtitle: string;
  universeSize: number;
  items: MarketSnapshot[];
}
