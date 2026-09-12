import type { MarketSnapshot } from "@/types/market";
import { formatDateTime } from "@/lib/utils";

export function formatNewsForAnalysis(snapshot: MarketSnapshot): string {
  const tag = snapshot.source === "finnhub" ? "Finnhub" : "Mock";
  const header = `[${tag}] ${snapshot.symbol} 최근 뉴스`;

  if (!snapshot.news.length) {
    return `${header}\n\n불러온 헤드라인이 없습니다. 다른 종목을 시도하거나 직접 붙여넣으세요.`;
  }

  const blocks = snapshot.news.map((item, index) => {
    const when = item.publishedAt ? formatDateTime(item.publishedAt) : "";
    const summary = item.summary.trim();
    const sourceLine = [item.source, when].filter(Boolean).join(" · ");
    return [
      `${index + 1}. ${item.headline}`,
      summary ? summary : null,
      sourceLine ? `출처: ${sourceLine}` : null,
    ]
      .filter(Boolean)
      .join("\n");
  });

  return `${header}\n\n${blocks.join("\n\n")}`;
}
