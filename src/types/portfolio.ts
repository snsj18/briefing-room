export interface PortfolioItem {
  ticker: string;
  name: string;
  allocation: number;
}

export interface UserPortfolio {
  totalAsset: number;
  cashRatio: number;
  items: PortfolioItem[];
}

export type RiskLevel = "HIGH_GROWTH" | "BALANCED" | "DEFENSIVE";
export type AssetCategory = "STABLE" | "RISKY";

export interface RiskGauge {
  /** UI 라벨: 고위험 / 균형 / 방어 */
  label: string;
  level: RiskLevel;
  /** 0~100, Progress bar 너비 */
  score: number;
}

export interface NewPickRecommendation {
  ticker: string;
  name: string;
  /** 안정자산 | 위험자산 */
  category: AssetCategory;
  allocation: number;
  reason: string;
}

/**
 * AI 리밸런싱 응답 스키마
 * {
 *   healthScore: 65,
 *   currentRisk: { label, level, score },
 *   recommendedRisk: { label, level, score },
 *   shortcomings: string[],
 *   newRecommendations: NewPickRecommendation[],
 *   detailedOpinion: string,
 *   recommendedAllocation: PortfolioItem[],
 *   riskLevel: RiskLevel
 * }
 */
export interface RebalanceRecommendation {
  healthScore: number;
  currentRisk: RiskGauge;
  recommendedRisk: RiskGauge;
  shortcomings: string[];
  newRecommendations: NewPickRecommendation[];
  detailedOpinion: string;
  recommendedAllocation: PortfolioItem[];
  riskLevel: RiskLevel;
}

export const DEFAULT_PORTFOLIO: UserPortfolio = {
  totalAsset: 10_000_000,
  cashRatio: 20,
  items: [
    { ticker: "NVDA", name: "엔비디아", allocation: 50 },
    { ticker: "TSLA", name: "테슬라", allocation: 30 },
  ],
};

export const ALLOCATION_TOLERANCE = 0.1;
