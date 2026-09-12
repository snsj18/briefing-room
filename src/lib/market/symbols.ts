/** US tickers + Korean aliases we can resolve for Finnhub / mock snapshots. */
const ALIAS_TO_SYMBOL: Record<string, string> = {
  nvda: "NVDA",
  nvidia: "NVDA",
  엔비디아: "NVDA",
  tsla: "TSLA",
  tesla: "TSLA",
  테슬라: "TSLA",
  aapl: "AAPL",
  apple: "AAPL",
  애플: "AAPL",
  msft: "MSFT",
  microsoft: "MSFT",
  마이크로소프트: "MSFT",
  googl: "GOOGL",
  goog: "GOOGL",
  google: "GOOGL",
  alphabet: "GOOGL",
  구글: "GOOGL",
  알파벳: "GOOGL",
  amzn: "AMZN",
  amazon: "AMZN",
  아마존: "AMZN",
  meta: "META",
  facebook: "META",
  메타: "META",
  페이스북: "META",
  amd: "AMD",
  에이엠디: "AMD",
  intc: "INTC",
  intel: "INTC",
  인텔: "INTC",
  nflx: "NFLX",
  netflix: "NFLX",
  넷플릭스: "NFLX",
  kospi: "KOSPI",
  코스피: "KOSPI",
  ndx: "NDX",
  nasdaq: "NDX",
  nasdaq100: "NDX",
  나스닥: "NDX",
  나스닥100: "NDX",
};

function normalizeAliasKey(value: string): string {
  return value.trim().replace(/\s+/g, "").toLowerCase();
}

function tickerFromParens(targetName: string): string | null {
  const paren = targetName.match(/\(([^)]+)\)\s*$/);
  const inner = paren?.[1]?.trim();
  return inner ? inner.toUpperCase() : null;
}

/** Resolve "엔비디아", "NVDA", "엔비디아 (NVDA)" → NVDA. */
export function resolveMarketSymbol(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  const paren = tickerFromParens(trimmed);
  const first = trimmed.split(/\s+/)[0] ?? trimmed;
  const candidates = [trimmed, first, paren].filter(Boolean) as string[];

  for (const candidate of candidates) {
    const aliased = ALIAS_TO_SYMBOL[normalizeAliasKey(candidate)];
    if (aliased) return aliased;
  }

  for (const candidate of candidates) {
    const upper = candidate.toUpperCase();
    if (/^[A-Z]{1,5}(\.[A-Z]{1,3})?$/.test(upper)) return upper;
    if (upper === "KOSPI" || upper === "NDX") return upper;
  }

  return null;
}
