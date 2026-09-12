export type AnalysisType = "STOCK" | "INDEX";
export type Signal = "BUY" | "HOLD" | "SELL";
export type ChatRole = "user" | "assistant";
export type EvidencePolarity = "pro" | "con" | "neutral";

export interface Sentiment {
  positive: number;
  neutral: number;
  negative: number;
}

export interface Metrics {
  financialImpact: number;
  macroRisk: number;
  growthPotential: number;
  trendStrength: number;
  marketPsychology: number;
}

export interface ChatMessage {
  role: ChatRole;
  content: string;
  timestamp: string;
}

export interface EvidenceSpan {
  id: string;
  label: string;
  quote: string;
  polarity: EvidencePolarity;
}

export interface SignalPoint {
  id: string;
  createdAt: string;
  signal: Signal;
  momentumScore: number;
  note?: string;
}

export interface ScenarioDefaults {
  referencePrice: number;
  currency: "USD" | "KRW";
  suggestedStopLossPct: number;
  suggestedTakeProfitPct: number;
}

export interface AnalysisReport {
  id: string;
  type: AnalysisType;
  targetName: string;
  createdAt: string;
  signal: Signal;
  momentumScore: number;
  sentiment: Sentiment;
  metrics: Metrics;
  summary: string;
  pros: string[];
  cons: string[];
  chatHistory: ChatMessage[];
  sourceText: string;
  evidence: EvidenceSpan[];
  signalTimeline: SignalPoint[];
  scenario: ScenarioDefaults;
  briefingSource?: "demo" | "claude" | "template";
}

export interface HistoryItem {
  id: string;
  type: AnalysisType;
  targetName: string;
  signal: Signal;
  momentumScore: number;
  createdAt: string;
}
