import type {
  AnalysisType,
  EvidenceSpan,
  Metrics,
  Sentiment,
  Signal,
} from "@/types/analysis";
import type { MarketNewsItem, MarketSnapshot } from "@/types/market";

export interface RuleAnalysisCore {
  signal: Signal;
  momentumScore: number;
  sentiment: Sentiment;
  metrics: Metrics;
  evidence: EvidenceSpan[];
  sourceText: string;
  scenario: {
    referencePrice: number;
    currency: "USD" | "KRW";
    suggestedStopLossPct: number;
    suggestedTakeProfitPct: number;
  };
  marketSource: MarketSnapshot["source"];
  headlines: string[];
}

const POSITIVE = [
  "surge",
  "beat",
  "growth",
  "record",
  "upgrade",
  "rally",
  "strong",
  "outperform",
  "수요",
  "성장",
  "호재",
  "상승",
  "실적",
  "확대",
];
const NEGATIVE = [
  "cut",
  "miss",
  "lawsuit",
  "probe",
  "downgrade",
  "delay",
  "risk",
  "ban",
  "하락",
  "리스크",
  "규제",
  "둔화",
  "중단",
  "악재",
  "우려",
];

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function round1(n: number) {
  return Math.round(n * 10) / 10;
}

function scoreNews(news: MarketNewsItem[]) {
  let pos = 0;
  let neg = 0;
  for (const item of news) {
    const blob = `${item.headline} ${item.summary}`.toLowerCase();
    for (const w of POSITIVE) {
      if (blob.includes(w.toLowerCase())) pos += 1;
    }
    for (const w of NEGATIVE) {
      if (blob.includes(w.toLowerCase())) neg += 1;
    }
  }
  return { pos, neg };
}

function signalFromScore(score: number): Signal {
  if (score >= 65) return "BUY";
  if (score <= 40) return "SELL";
  return "HOLD";
}

/**
 * Deterministic scores from Finnhub quote + headlines.
 * No Claude / no extra cloud cost beyond Finnhub.
 */
export function buildRuleAnalysis(params: {
  targetName: string;
  type: AnalysisType;
  snapshot: MarketSnapshot;
}): RuleAnalysisCore {
  const { targetName, snapshot } = params;
  const quote = snapshot.quote;
  const news = snapshot.news ?? [];
  const { pos, neg } = scoreNews(news);
  const totalHits = pos + neg;

  const changePct = quote?.changePct ?? 0;
  const absMove = Math.abs(changePct);

  // Momentum: mid-50 + price move + news tilt
  let momentum = 52 + changePct * 3.2 + (pos - neg) * 4;
  momentum = Math.round(clamp(momentum, 18, 92));

  let positiveShare =
    totalHits === 0 ? 40 : Math.round(clamp((pos / totalHits) * 100, 10, 80));
  let negativeShare =
    totalHits === 0 ? 30 : Math.round(clamp((neg / totalHits) * 100, 10, 80));
  if (positiveShare + negativeShare > 95) {
    const scale = 95 / (positiveShare + negativeShare);
    positiveShare = Math.round(positiveShare * scale);
    negativeShare = Math.round(negativeShare * scale);
  }
  const sentiment: Sentiment = {
    positive: positiveShare,
    negative: negativeShare,
    neutral: Math.max(0, 100 - positiveShare - negativeShare),
  };

  const trendStrength = round1(clamp(2.2 + absMove * 0.35 + changePct * 0.08, 1, 5));
  const marketPsychology = round1(
    clamp(2.5 + (sentiment.positive - sentiment.negative) / 25, 1, 5)
  );
  const growthPotential = round1(
    clamp(3 + changePct * 0.12 + (pos > neg ? 0.6 : -0.4), 1, 5)
  );
  const macroRisk = round1(clamp(2.4 + neg * 0.35 + (changePct < -2 ? 0.8 : 0), 1, 5));
  const financialImpact = round1(
    clamp(2.8 + absMove * 0.2 + (quote ? 0.4 : 0), 1, 5)
  );

  const metrics: Metrics = {
    financialImpact,
    macroRisk,
    growthPotential,
    trendStrength,
    marketPsychology,
  };

  const signal = signalFromScore(momentum);

  const evidence: EvidenceSpan[] = news.slice(0, 4).map((item, idx) => {
    const blob = `${item.headline} ${item.summary}`.toLowerCase();
    const polarPos = POSITIVE.some((w) => blob.includes(w.toLowerCase()));
    const polarNeg = NEGATIVE.some((w) => blob.includes(w.toLowerCase()));
    return {
      id: `live-e-${idx}`,
      label: polarNeg && !polarPos ? "악재 헤드라인" : polarPos ? "호재 헤드라인" : "시장 헤드라인",
      quote: item.headline.slice(0, 80),
      polarity: polarNeg && !polarPos ? "con" : polarPos ? "pro" : "neutral",
    };
  });

  const sourceText =
    news.length > 0
      ? news
          .slice(0, 5)
          .map((n) => `• ${n.headline}${n.summary ? ` — ${n.summary}` : ""}`)
          .join("\n")
      : `${targetName} 관련 최신 헤드라인이 부족합니다. 시세 변동 ${changePct.toFixed(2)}%를 기준으로 규칙 점수를 산출했습니다.`;

  const referencePrice = quote?.price ?? 100;
  const currency = quote?.currency ?? "USD";

  return {
    signal,
    momentumScore: momentum,
    sentiment,
    metrics,
    evidence:
      evidence.length > 0
        ? evidence
        : [
            {
              id: "live-e-fallback",
              label: "시세 변동",
              quote: `${targetName} 전일 대비 ${changePct.toFixed(2)}%`,
              polarity: changePct >= 0 ? "pro" : "con",
            },
          ],
    sourceText,
    scenario: {
      referencePrice,
      currency,
      suggestedStopLossPct: signal === "SELL" ? 5 : signal === "BUY" ? 8 : 6,
      suggestedTakeProfitPct: signal === "BUY" ? 12 : signal === "SELL" ? 6 : 8,
    },
    marketSource: snapshot.source,
    headlines: news.slice(0, 5).map((n) => n.headline),
  };
}

/** Fallback copy when Claude is unavailable / not configured. */
export function buildTemplateBriefing(params: {
  targetName: string;
  core: RuleAnalysisCore;
}): { summary: string; pros: string[]; cons: string[] } {
  const { targetName, core } = params;
  const move = core.scenario.referencePrice;
  const dir =
    core.signal === "BUY" ? "상방" : core.signal === "SELL" ? "하방" : "중립";

  return {
    summary: `${targetName}는 현재 시세·헤드라인 규칙 점수 기준 모멘텀 ${core.momentumScore}점·시그널 ${core.signal}이다. 단기 ${dir} 편향이 있으나, Claude 요약이 없어 규칙 템플릿 문장으로 대체했다.`,
    pros: [
      `기준가 ${move.toLocaleString("en-US")} 근처에서 추세강도 ${core.metrics.trendStrength}/5`,
      `뉴스 긍정 비중 ${core.sentiment.positive}%로 심리 축이 ${core.metrics.marketPsychology}/5`,
      core.headlines[0]
        ? `주요 헤드라인: ${core.headlines[0]}`
        : "뚜렷한 악재 헤드라인이 제한적",
    ],
    cons: [
      `매크로·리스크 축 ${core.metrics.macroRisk}/5 — 변동성 확대 여지`,
      core.sentiment.negative >= 30
        ? `부정 감성 ${core.sentiment.negative}%로 단기 이벤트 리스크 존재`
        : "고점·되돌림 구간에서는 분할·손절 규칙이 필요",
      "규칙 기반 점수라 재무제표 디테일은 반영되지 않음",
    ],
  };
}
