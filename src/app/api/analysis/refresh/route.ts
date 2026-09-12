import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  buildRuleAnalysis,
  buildTemplateBriefing,
} from "@/lib/analysis/ruleEngine";
import { generateClaudeBriefing } from "@/lib/analysis/claudeBriefing";
import { fetchMarketSnapshot } from "@/lib/market/finnhub";
import type { AnalysisReport, AnalysisType, SignalPoint } from "@/types/analysis";
import { parseTickerFromName } from "@/types/watchlist";

export const runtime = "nodejs";

type RefreshBody = {
  reportId?: string;
  targetName?: string;
  type?: AnalysisType;
  previousTimeline?: SignalPoint[];
};

async function requireUser(request: Request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;

  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return null;

  const supabase = createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return null;
  return data.user;
}

export async function POST(request: Request) {
  const user = await requireUser(request);
  if (!user) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 }
    );
  }

  let body: RefreshBody;
  try {
    body = (await request.json()) as RefreshBody;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const targetName = body.targetName?.trim();
  const type: AnalysisType = body.type === "INDEX" ? "INDEX" : "STOCK";
  if (!targetName) {
    return NextResponse.json(
      { error: "targetName이 필요합니다." },
      { status: 400 }
    );
  }

  const symbol = parseTickerFromName(targetName);
  const snapshot = await fetchMarketSnapshot(symbol);
  const core = buildRuleAnalysis({ targetName, type, snapshot });

  const claude = await generateClaudeBriefing({ targetName, core });
  const text =
    claude ??
    buildTemplateBriefing({ targetName, core });

  const now = new Date().toISOString();
  const reportId =
    body.reportId?.trim() ||
    `live-${symbol.toLowerCase()}-${Date.now()}`;

  const prev = Array.isArray(body.previousTimeline)
    ? body.previousTimeline
    : [];
  const nextPoint: SignalPoint = {
    id: `live-t-${Date.now()}`,
    createdAt: now,
    signal: core.signal,
    momentumScore: core.momentumScore,
    note: claude ? "Finnhub+Claude 재분석" : "Finnhub 규칙 재분석",
  };

  const report: AnalysisReport = {
    id: reportId,
    type,
    targetName,
    createdAt: now,
    signal: core.signal,
    momentumScore: core.momentumScore,
    sentiment: core.sentiment,
    metrics: core.metrics,
    summary: text.summary,
    pros: text.pros,
    cons: text.cons,
    chatHistory: [
      {
        role: "assistant",
        content: claude
          ? `${targetName} 브리핑을 Finnhub 시세·뉴스 + Claude 문장으로 다시 돌렸다. 모멘텀 ${core.momentumScore}·${core.signal}. 숫자부터 팩트체크해.`
          : `${targetName} 점수는 Finnhub 규칙으로 갱신했다. Claude 키가 없어 문장은 템플릿이다. 모멘텀 ${core.momentumScore}·${core.signal}.`,
        timestamp: now,
      },
    ],
    sourceText: core.sourceText,
    evidence: core.evidence,
    signalTimeline: [...prev, nextPoint].slice(-8),
    scenario: core.scenario,
  };

  return NextResponse.json({
    report,
    meta: {
      usedClaude: Boolean(claude),
      marketSource: core.marketSource,
      refreshedAt: now,
    },
  });
}
