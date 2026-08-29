import { NextResponse } from "next/server";
import type {
  NewPickRecommendation,
  PortfolioItem,
  RebalanceRecommendation,
  UserPortfolio,
} from "@/types/portfolio";

/**
 * Claude API 연동 시 권장 응답 JSON 규격:
 * {
 *   "healthScore": 65,
 *   "currentRisk": { "label": "고위험", "level": "HIGH_GROWTH", "score": 82 },
 *   "recommendedRisk": { "label": "균형", "level": "BALANCED", "score": 48 },
 *   "shortcomings": [
 *     "성장주 집중도가 과도하여 단일 섹터 충격에 취약함",
 *     "방어 자산(채권·현금) 완충이 부족함"
 *   ],
 *   "newRecommendations": [
 *     {
 *       "ticker": "TLT",
 *       "name": "미국 장기채 ETF",
 *       "category": "STABLE",
 *       "allocation": 12,
 *       "reason": "금리 민감 성장주와 음의 상관으로 변동성을 완충"
 *     }
 *   ],
 *   "detailedOpinion": "…종합 리밸런싱 의견…",
 *   "recommendedAllocation": [
 *     { "ticker": "CASH", "name": "현금", "allocation": 15 },
 *     { "ticker": "NVDA", "name": "엔비디아", "allocation": 40 }
 *   ],
 *   "riskLevel": "BALANCED"
 * }
 */

function delay(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function buildMockRecommendation(
  portfolio: UserPortfolio
): RebalanceRecommendation {
  const hasNvda = portfolio.items.some((i) => /nvda/i.test(i.ticker));
  const hasTsla = portfolio.items.some((i) => /tsla/i.test(i.ticker));
  const maxStock = Math.max(0, ...portfolio.items.map((i) => i.allocation));
  const concentration = maxStock + (100 - portfolio.cashRatio) * 0.15;

  const healthScore = Math.round(
    clamp(88 - concentration * 0.35 - (hasTsla ? 6 : 0), 42, 78)
  );

  const currentRiskScore = Math.round(
    clamp(55 + maxStock * 0.4 + (20 - portfolio.cashRatio), 60, 92)
  );

  const newPicks: NewPickRecommendation[] = [
    {
      ticker: "TLT",
      name: "미국 장기채 ETF",
      category: "STABLE",
      allocation: 12,
      reason:
        "금리·성장주 동조화 구간에서 음의 상관을 활용해 낙폭 완충. 방어 버킷의 핵심 편입 후보.",
    },
    {
      ticker: "KO",
      name: "코카콜라",
      category: "STABLE",
      allocation: 8,
      reason:
        "현금흐름·배당 가시성이 높은 소비재. 포트폴리오 베타를 낮추는 안정 앵커로 적합.",
    },
  ];

  if (!hasNvda) {
    newPicks.unshift({
      ticker: "NVDA",
      name: "엔비디아",
      category: "RISKY",
      allocation: 18,
      reason:
        "AI 인프라 모멘텀이 여전히 강하나 고밸류 구간이므로 소비중·분할 진입으로만 편입.",
    });
  }

  const cashTarget = Math.max(12, Math.min(22, portfolio.cashRatio - 3));
  const newPickBudget = newPicks.reduce((a, p) => a + p.allocation, 0);
  const remainingForExisting = Math.max(
    20,
    100 - cashTarget - newPickBudget
  );

  const stockPool = portfolio.items.length
    ? portfolio.items
    : [{ ticker: "NVDA", name: "엔비디아", allocation: 50 }];

  const weights = stockPool.map((item) => {
    const boost = /nvda|tsm|avgo/i.test(item.ticker) ? 1.1 : 0.85;
    return Math.max(item.allocation, 4) * boost;
  });
  const weightSum = weights.reduce((a, b) => a + b, 0) || 1;

  const existingStocks: PortfolioItem[] = stockPool.map((item, idx) => ({
    ticker: item.ticker.toUpperCase(),
    name: item.name,
    allocation:
      Math.round((weights[idx] / weightSum) * remainingForExisting * 10) / 10,
  }));

  // Trim TSLA-like risk if oversized
  existingStocks.forEach((s) => {
    if (/tsla/i.test(s.ticker) && s.allocation > 18) {
      s.allocation = 18;
    }
  });

  const pickItems: PortfolioItem[] = newPicks.map((p) => ({
    ticker: p.ticker,
    name: p.name,
    allocation: p.allocation,
  }));

  let recommendedAllocation: PortfolioItem[] = [
    { ticker: "CASH", name: "현금", allocation: cashTarget },
    ...existingStocks,
    ...pickItems,
  ];

  const total = recommendedAllocation.reduce((a, b) => a + b.allocation, 0);
  const drift = Math.round((100 - total) * 10) / 10;
  recommendedAllocation = recommendedAllocation.map((item, i) =>
    i === 0
      ? {
          ...item,
          allocation: Math.round((item.allocation + drift) * 10) / 10,
        }
      : item
  );

  const recommendedRiskScore = Math.round(
    clamp(100 - cashTarget * 1.2 - newPickBudget * 0.9, 35, 58)
  );

  const shortcomings: string[] = [];
  if (maxStock >= 40) {
    shortcomings.push(
      `단일 종목 집중도 ${maxStock}% — 이벤트 리스크에 대한 방어력이 구조적으로 낮음`
    );
  }
  if (portfolio.cashRatio < 15) {
    shortcomings.push(
      `현금 비중 ${portfolio.cashRatio}%로 완충 여력이 부족 — 급락 시 리밸런싱 탄약이 없음`
    );
  }
  if (hasNvda && hasTsla) {
    shortcomings.push(
      "고베타 성장주(NVDA·TSLA) 동시 보유로 섹터·매크로 충격이 중첩될 가능성"
    );
  }
  if (portfolio.items.length < 3) {
    shortcomings.push(
      "보유 종목 수가 적어 분산 효과가 제한적 — 상관관계가 낮은 안정 자산 편입 필요"
    );
  }
  if (shortcomings.length === 0) {
    shortcomings.push(
      "전반적 배분은 허용 범위이나, 방어 버킷과 신규 상관 헤지 여지가 남아 있음"
    );
  }

  return {
    healthScore,
    currentRisk: {
      label: "고위험",
      level: "HIGH_GROWTH",
      score: currentRiskScore,
    },
    recommendedRisk: {
      label: "균형",
      level: "BALANCED",
      score: recommendedRiskScore,
    },
    shortcomings,
    newRecommendations: newPicks,
    detailedOpinion: hasNvda
      ? `현재 포트폴리오는 AI·성장 모멘텀을 과도하게 반영하고 있습니다. 엔비디아 비중을 유지하되 절대 비중은 낮추고, TLT·우량 소비재로 상관 헤지를 넣는 구성이 기대수익률 대비 낙폭을 개선합니다. 현금 ${cashTarget}%는 추가 조정 여력으로 남겨 두세요. 일괄 매수보다 2~3회 분할 편입을 권고합니다.`
      : `보유 종목의 상관·변동성 프로파일을 기준으로 방어 자산을 신규 편입하고 현금 버퍼를 ${cashTarget}% 수준으로 재설정했습니다. 신규 추천 종목은 기존 성장 버킷과 낮은 상관을 우선 기준으로 선정했으며, 고점 추격형 추가 매수는 배제합니다.`,
    recommendedAllocation,
    riskLevel: "BALANCED",
  };
}

export async function POST(request: Request) {
  let body: UserPortfolio;

  try {
    body = (await request.json()) as UserPortfolio;
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }

  if (
    typeof body?.totalAsset !== "number" ||
    typeof body?.cashRatio !== "number" ||
    !Array.isArray(body?.items)
  ) {
    return NextResponse.json(
      { error: "Invalid UserPortfolio payload" },
      { status: 400 }
    );
  }

  await delay(1200 + Math.floor(Math.random() * 600));

  const recommendation = buildMockRecommendation(body);
  return NextResponse.json(recommendation satisfies RebalanceRecommendation);
}
