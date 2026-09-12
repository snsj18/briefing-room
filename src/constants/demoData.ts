import type { AnalysisReport, HistoryItem } from "@/types/analysis";

export const TESLA_BAD_NEWS_SAMPLE = `[속보] 테슬라(TSLA), 중국 상하이 기가팩토리 일시 가동 중단…공급망 차질 우려 확산

테슬라가 중국 상하이 기가팩토리의 일부 생산 라인을 48시간 동안 일시 중단한다고 현지 매체들이 보도했다. 
핵심 부품인 배터리 셀 공급업체 납품 지연과 항만 물류 병목이 겹친 것이 원인으로 지목된다.

월가 애널리스트들은 "단기 인도량 가이던스 하향 가능성이 열려 있다"며 경계감을 드러냈다. 
동시에 유럽 시장에서는 가격 인하 경쟁이 심화되며 ASP(평균판매단가) 압박이 커지고 있다는 분석이 나온다.

시장 심리 측면에서는 SNS·커뮤니티에서 부정 감성 키워드('공급망', '인도 지연', '마진 축소')가 급증했고, 
옵션 시장에서는 단기 풋 비중이 확대되는 흐름이 포착됐다.

다만 일부 기관은 "중단이 일시적이라면 AI 로보택시·에너지 스토리지 성장 스토리는 훼손되지 않는다"며 
과도한 패닉셀을 경계해야 한다고 덧붙였다.`;

export const NVDA_SOURCE_TEXT = `[브리핑] 엔비디아(NVDA), AI 데이터센터 수요 폭증…실적 가시성 재확인

엔비디아는 데이터센터 GPU 수요가 구조적으로 확대되며 매출·마진 가시성이 높은 상태를 유지하고 있다.
CUDA 생태계 락인으로 경쟁사 대비 교체 비용이 높아 가격결정력이 유지된다는 평가가 이어졌다.
현금흐름과 대차대조표가 탄탄해 단기 매크로 변동에도 방어력이 상대적으로 우수하다는 분석이다.

다만 첨단 패키징·파운드리 병목으로 공급망 리스크 점수가 상승 중이며,
고밸류에이션 구간에서 실적 서프라이즈 미달 시 변동성 확대 가능성이 거론된다.
수출 규제·지정학 리스크가 수요 가시성에 비대칭적 충격을 줄 수 있다는 경고도 병기됐다.`;

export const nvdaDemoReport: AnalysisReport = {
  id: "demo-nvda-001",
  type: "STOCK",
  targetName: "엔비디아 (NVDA)",
  createdAt: "2026-08-08T09:30:00+09:00",
  signal: "BUY",
  momentumScore: 82,
  sentiment: {
    positive: 70,
    neutral: 15,
    negative: 15,
  },
  metrics: {
    financialImpact: 4.5,
    macroRisk: 3.2,
    growthPotential: 4.8,
    trendStrength: 4.2,
    marketPsychology: 4.0,
  },
  summary:
    "AI 칩 독점적 지위와 견고한 재무 구조가 호재를 견인하고 있으나, 거시 경제적 공급망 리스크와 고밸류에이션 부담이 공존하는 상태임.",
  pros: [
    "데이터센터 GPU 수요가 구조적으로 확대되며 매출·마진 가시성이 높은 상태",
    "CUDA 생태계 락인으로 경쟁사 대비 교체 비용이 높아 가격결정력이 유지됨",
    "현금흐름·대차대조표가 탄탄해 단기 매크로 변동에도 방어력이 상대적으로 우수",
  ],
  cons: [
    "첨단 패키징·파운드리 병목으로 공급망 리스크 점수가 상승 중",
    "고밸류에이션 구간에서 실적 서프라이즈 미달 시 변동성 확대 가능",
    "수출 규제·지정학 리스크가 수요 가시성에 비대칭적 충격을 줄 수 있음",
  ],
  chatHistory: [
    {
      role: "assistant",
      content:
        "안녕. 언론들이 엔비디아 역대급 호재라고 떠들던데, 내가 뉴스 문맥 텍스트 뜯어보니까 공급망 리스크 점수가 올라갔어. 고점에 물릴 생각 아니면 나한테 팩트체크 질문해봐.",
      timestamp: "2026-08-08T09:30:05+09:00",
    },
  ],
  sourceText: NVDA_SOURCE_TEXT,
  evidence: [
    {
      id: "nvda-e1",
      label: "수요·마진 가시성",
      quote: "데이터센터 GPU 수요가 구조적으로 확대되며 매출·마진 가시성이 높은 상태",
      polarity: "pro",
    },
    {
      id: "nvda-e2",
      label: "생태계 락인",
      quote: "CUDA 생태계 락인으로 경쟁사 대비 교체 비용이 높아 가격결정력이 유지",
      polarity: "pro",
    },
    {
      id: "nvda-e3",
      label: "공급망 병목",
      quote: "첨단 패키징·파운드리 병목으로 공급망 리스크 점수가 상승 중",
      polarity: "con",
    },
    {
      id: "nvda-e4",
      label: "고밸류 부담",
      quote: "고밸류에이션 구간에서 실적 서프라이즈 미달 시 변동성 확대 가능성",
      polarity: "con",
    },
  ],
  signalTimeline: [
    {
      id: "nvda-t1",
      createdAt: "2026-08-01T10:00:00+09:00",
      signal: "HOLD",
      momentumScore: 64,
      note: "실적 대기 · 중립",
    },
    {
      id: "nvda-t2",
      createdAt: "2026-08-04T11:20:00+09:00",
      signal: "BUY",
      momentumScore: 74,
      note: "데이터센터 수요 재확인",
    },
    {
      id: "nvda-t3",
      createdAt: "2026-08-06T15:10:00+09:00",
      signal: "BUY",
      momentumScore: 78,
      note: "공급망 리스크 일부 반영",
    },
    {
      id: "nvda-t4",
      createdAt: "2026-08-08T09:30:00+09:00",
      signal: "BUY",
      momentumScore: 82,
      note: "현재 브리핑",
    },
  ],
  scenario: {
    referencePrice: 128.4,
    currency: "USD",
    suggestedStopLossPct: 8,
    suggestedTakeProfitPct: 12,
  },
};

export const tslaDemoReport: AnalysisReport = {
  id: "hist-tsla-001",
  type: "STOCK",
  targetName: "테슬라 (TSLA)",
  createdAt: "2026-08-06T14:40:00+09:00",
  signal: "SELL",
  momentumScore: 34,
  sentiment: { positive: 18, neutral: 22, negative: 60 },
  metrics: {
    financialImpact: 2.4,
    macroRisk: 4.3,
    growthPotential: 3.1,
    trendStrength: 2.2,
    marketPsychology: 1.9,
  },
  summary:
    "상하이 가동 중단·ASP 압박·부정 감성 급증이 겹치며 단기 모멘텀이 급격히 훼손된 상태.",
  pros: [
    "중단이 단기라면 중장기 성장 스토리는 유지 가능",
    "가격 인하로 점유율 방어 여지",
  ],
  cons: [
    "인도량·가이던스 하향 리스크",
    "유럽 ASP·마진 압박",
    "부정 감성·변동성 확대",
  ],
  chatHistory: [
    {
      role: "assistant",
      content:
        "테슬라 쪽은 지금 변명이 통하지 않는 구간이다. 공급망·인도량 숫자부터 물어봐.",
      timestamp: "2026-08-06T14:40:05+09:00",
    },
  ],
  sourceText: TESLA_BAD_NEWS_SAMPLE,
  evidence: [
    {
      id: "tsla-e1",
      label: "가동 중단",
      quote: "일부 생산 라인을 48시간 동안 일시 중단",
      polarity: "con",
    },
    {
      id: "tsla-e2",
      label: "가이던스 하향",
      quote: "단기 인도량 가이던스 하향 가능성이 열려 있다",
      polarity: "con",
    },
    {
      id: "tsla-e3",
      label: "ASP 압박",
      quote: "가격 인하 경쟁이 심화되며 ASP(평균판매단가) 압박",
      polarity: "con",
    },
    {
      id: "tsla-e4",
      label: "중장기 스토리",
      quote: "AI 로보택시·에너지 스토리지 성장 스토리는 훼손되지 않는다",
      polarity: "pro",
    },
  ],
  signalTimeline: [
    {
      id: "tsla-t1",
      createdAt: "2026-07-28T09:00:00+09:00",
      signal: "HOLD",
      momentumScore: 52,
      note: "가격 인하 경쟁 주시",
    },
    {
      id: "tsla-t2",
      createdAt: "2026-08-02T13:00:00+09:00",
      signal: "HOLD",
      momentumScore: 47,
      note: "마진 압박 확대",
    },
    {
      id: "tsla-t3",
      createdAt: "2026-08-06T14:40:00+09:00",
      signal: "SELL",
      momentumScore: 34,
      note: "기가팩토리 중단 반영",
    },
  ],
  scenario: {
    referencePrice: 248.2,
    currency: "USD",
    suggestedStopLossPct: 6,
    suggestedTakeProfitPct: 10,
  },
};

export const kospiDemoReport: AnalysisReport = {
  id: "hist-kospi-001",
  type: "INDEX",
  targetName: "코스피 (KOSPI)",
  createdAt: "2026-08-07T16:20:00+09:00",
  signal: "HOLD",
  momentumScore: 58,
  sentiment: { positive: 42, neutral: 33, negative: 25 },
  metrics: {
    financialImpact: 3.3,
    macroRisk: 3.6,
    growthPotential: 3.2,
    trendStrength: 3.0,
    marketPsychology: 3.1,
  },
  summary:
    "수출 기대와 환율·금리 불확실성이 상쇄되며 방향성 없는 박스 장세. 개별 종목 선별이 지수 베팅보다 유리한 국면.",
  pros: ["반도체·수출주 기대가 하단을 지지", "과도한 레버리지 청산 압력은 완화"],
  cons: ["매크로 이벤트 전후로 변동성 재확대 가능", "외국인 수급 지속성 불확실"],
  chatHistory: [
    {
      role: "assistant",
      content:
        "코스피는 '사도 되고 안 사도 되는' 전형적인 HOLD다. 지수 베팅 말고 종목 단위로 팩트 가져와.",
      timestamp: "2026-08-07T16:20:05+09:00",
    },
  ],
  sourceText:
    "코스피는 수출 기대와 환율·금리 불확실성이 상쇄되며 방향성 없는 박스 장세를 이어가고 있다. 반도체·수출주 기대가 하단을 지지하지만, 매크로 이벤트 전후 변동성 재확대와 외국인 수급 지속성 불확실성이 상방을 제한한다.",
  evidence: [
    {
      id: "kospi-e1",
      label: "하단 지지",
      quote: "반도체·수출주 기대가 하단을 지지",
      polarity: "pro",
    },
    {
      id: "kospi-e2",
      label: "변동성",
      quote: "매크로 이벤트 전후 변동성 재확대",
      polarity: "con",
    },
  ],
  signalTimeline: [
    {
      id: "kospi-t1",
      createdAt: "2026-08-01T09:00:00+09:00",
      signal: "BUY",
      momentumScore: 66,
      note: "수출 모멘텀",
    },
    {
      id: "kospi-t2",
      createdAt: "2026-08-05T10:00:00+09:00",
      signal: "HOLD",
      momentumScore: 60,
      note: "환율 불확실",
    },
    {
      id: "kospi-t3",
      createdAt: "2026-08-07T16:20:00+09:00",
      signal: "HOLD",
      momentumScore: 58,
      note: "현재 브리핑",
    },
  ],
  scenario: {
    referencePrice: 2680,
    currency: "KRW",
    suggestedStopLossPct: 4,
    suggestedTakeProfitPct: 6,
  },
};

export const ndxDemoReport: AnalysisReport = {
  id: "hist-ndx-001",
  type: "INDEX",
  targetName: "나스닥100 (NDX)",
  createdAt: "2026-08-07T11:05:00+09:00",
  signal: "BUY",
  momentumScore: 71,
  sentiment: { positive: 58, neutral: 24, negative: 18 },
  metrics: {
    financialImpact: 4.1,
    macroRisk: 3.4,
    growthPotential: 4.3,
    trendStrength: 3.9,
    marketPsychology: 3.7,
  },
  summary:
    "빅테크·AI 실적 모멘텀이 지수를 견인하는 국면. 금리·밸류에이션 부담은 남아 있으나 성장주 상대 강세가 이어지며 BUY 바이어스가 유지된다.",
  pros: [
    "AI·클라우드 관련 대형주 실적 가시성이 지수 상단을 지지",
    "위험선호 회복 구간에서 나스닥100 상대 강세가 뚜렷",
  ],
  cons: [
    "고밸류에이션 구간에서 금리 재상승 시 낙폭이 클 수 있음",
    "소수 종목 집중도가 높아 개별 악재가 지수 변동성을 키움",
  ],
  chatHistory: [
    {
      role: "assistant",
      content:
        "나스닥100은 지금 '성장 스토리 vs 금리' 싸움이다. BUY지만 올인 금지. 빅테크 실적 숫자와 국채금리부터 팩트로 묶어봐.",
      timestamp: "2026-08-07T11:05:05+09:00",
    },
  ],
  sourceText:
    "나스닥100은 빅테크·AI 실적 모멘텀이 지수를 견인하는 국면이다. AI·클라우드 관련 대형주 실적 가시성이 지수 상단을 지지하고, 위험선호 회복 구간에서 상대 강세가 뚜렷하다. 다만 고밸류에이션 구간에서 금리 재상승 시 낙폭이 커질 수 있고, 소수 종목 집중도가 높아 개별 악재가 지수 변동성을 키운다.",
  evidence: [
    {
      id: "ndx-e1",
      label: "실적 가시성",
      quote: "AI·클라우드 관련 대형주 실적 가시성이 지수 상단을 지지",
      polarity: "pro",
    },
    {
      id: "ndx-e2",
      label: "금리 리스크",
      quote: "고밸류에이션 구간에서 금리 재상승 시 낙폭이 커질 수 있고",
      polarity: "con",
    },
    {
      id: "ndx-e3",
      label: "집중도",
      quote: "소수 종목 집중도가 높아 개별 악재가 지수 변동성을 키운다",
      polarity: "con",
    },
  ],
  signalTimeline: [
    {
      id: "ndx-t1",
      createdAt: "2026-08-01T10:00:00+09:00",
      signal: "HOLD",
      momentumScore: 62,
      note: "금리 경계",
    },
    {
      id: "ndx-t2",
      createdAt: "2026-08-04T14:30:00+09:00",
      signal: "BUY",
      momentumScore: 68,
      note: "AI 모멘텀 재점화",
    },
    {
      id: "ndx-t3",
      createdAt: "2026-08-07T11:05:00+09:00",
      signal: "BUY",
      momentumScore: 71,
      note: "현재 브리핑",
    },
  ],
  scenario: {
    referencePrice: 19840,
    currency: "USD",
    suggestedStopLossPct: 5,
    suggestedTakeProfitPct: 8,
  },
};

export const aaplDemoReport: AnalysisReport = {
  id: "hist-aapl-001",
  type: "STOCK",
  targetName: "애플 (AAPL)",
  createdAt: "2026-08-05T10:15:00+09:00",
  signal: "HOLD",
  momentumScore: 61,
  sentiment: { positive: 45, neutral: 35, negative: 20 },
  metrics: {
    financialImpact: 3.8,
    macroRisk: 3.0,
    growthPotential: 3.4,
    trendStrength: 3.2,
    marketPsychology: 3.5,
  },
  summary:
    "서비스·생태계 매출이 하단을 지지하지만, 중국 수요 둔화와 규제 리스크가 상승 모멘텀을 제한. 방어적 HOLD 구간.",
  pros: [
    "서비스·구독 매출 비중 확대로 마진 안정성",
    "자사주 매입·현금흐름이 주가 하단 완충",
  ],
  cons: [
    "iPhone 교체 주기 장기화 우려",
    "중국·EU 규제 변수가 밸류에이션 프리미엄 압박",
  ],
  chatHistory: [
    {
      role: "assistant",
      content:
        "애플은 '망하지 않지만 크게 오르기도 애매한' 구간. 서비스 성장률·중국 매출 가이던스 숫자부터 확인해.",
      timestamp: "2026-08-05T10:15:05+09:00",
    },
  ],
  sourceText:
    "애플은 서비스·생태계 매출이 실적 하단을 지지하고 있으나, iPhone 교체 주기 장기화와 중국 수요 둔화가 우려된다. EU·미국 규제 이슈가 프리미엄 밸류에이션을 압박할 수 있다.",
  evidence: [
    {
      id: "aapl-e1",
      label: "서비스 매출",
      quote: "서비스·생태계 매출이 실적 하단을 지지",
      polarity: "pro",
    },
    {
      id: "aapl-e2",
      label: "중국 수요",
      quote: "중국 수요 둔화",
      polarity: "con",
    },
  ],
  signalTimeline: [
    {
      id: "aapl-t1",
      createdAt: "2026-07-30T09:00:00+09:00",
      signal: "BUY",
      momentumScore: 68,
      note: "실적 서프라이즈",
    },
    {
      id: "aapl-t2",
      createdAt: "2026-08-03T11:00:00+09:00",
      signal: "HOLD",
      momentumScore: 64,
      note: "규제 이슈 부각",
    },
    {
      id: "aapl-t3",
      createdAt: "2026-08-05T10:15:00+09:00",
      signal: "HOLD",
      momentumScore: 61,
      note: "현재 브리핑",
    },
  ],
  scenario: {
    referencePrice: 218.5,
    currency: "USD",
    suggestedStopLossPct: 5,
    suggestedTakeProfitPct: 8,
  },
};

/** Curated reports rotated on home when no personal history applies */
export const FEATURED_REPORT_IDS = [
  nvdaDemoReport.id,
  tslaDemoReport.id,
  kospiDemoReport.id,
  ndxDemoReport.id,
  aaplDemoReport.id,
] as const;

export const demoReportsById: Record<string, AnalysisReport> = {
  [nvdaDemoReport.id]: nvdaDemoReport,
  [tslaDemoReport.id]: tslaDemoReport,
  [kospiDemoReport.id]: kospiDemoReport,
  [ndxDemoReport.id]: ndxDemoReport,
  [aaplDemoReport.id]: aaplDemoReport,
};

export const mockHistory: HistoryItem[] = [
  {
    id: "hist-kospi-001",
    type: "INDEX",
    targetName: "코스피 (KOSPI)",
    signal: "HOLD",
    momentumScore: 58,
    createdAt: "2026-08-07T16:20:00+09:00",
  },
  {
    id: "hist-ndx-001",
    type: "INDEX",
    targetName: "나스닥100 (NDX)",
    signal: "BUY",
    momentumScore: 71,
    createdAt: "2026-08-07T11:05:00+09:00",
  },
  {
    id: "hist-tsla-001",
    type: "STOCK",
    targetName: "테슬라 (TSLA)",
    signal: "SELL",
    momentumScore: 34,
    createdAt: "2026-08-06T14:40:00+09:00",
  },
  {
    id: "hist-aapl-001",
    type: "STOCK",
    targetName: "애플 (AAPL)",
    signal: "HOLD",
    momentumScore: 61,
    createdAt: "2026-08-05T10:15:00+09:00",
  },
  {
    id: "demo-nvda-001",
    type: "STOCK",
    targetName: "엔비디아 (NVDA)",
    signal: "BUY",
    momentumScore: 82,
    createdAt: "2026-08-08T09:30:00+09:00",
  },
];

export const SUGGESTED_QUESTIONS = [
  "공급망 리스크 요인이 뭔지 팩트만 말해줘",
  "지금 들어가면 고점이야?",
] as const;

export const MOCK_BOT_REPLIES: Record<string, string> = {
  "공급망 리스크 요인이 뭔지 팩트만 말해줘":
    "팩트만 정리한다. 1) 첨단 패키징(CoWoS) 캐파가 수요를 못 따라감. 2) 파운드리 선단 공정 배정이 병목. 3) 수출 규제·지정학 변수가 리드타임을 늘림. 호재 자체는 살아 있어도, '언제 공급되느냐'가 단기 주가의 진짜 변수다.",
  "지금 들어가면 고점이야?":
    "고점인지 아닌지는 예언이 아니라 리스크 가격이다. 모멘텀 82·시그널 BUY지만 밸류에이션은 이미 기대가 선반영된 구간. 분할 진입·손절 기준 없이 올인하면 '고점 물림' 시나리오에 취약하다. 확신 있으면 비중 조절로, 없으면 관망이 답이다.",
};

export const DEFAULT_BOT_REPLY =
  "질문은 좋은데 근거가 부족하다. 뉴스 원문에서 숫자·일정·규제를 집어오면 팩트로 반박하거나 확정해 줄게. 감정적 확신은 무시한다.";
