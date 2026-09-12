import type { RuleAnalysisCore } from "@/lib/analysis/ruleEngine";

export interface ClaudeBriefingText {
  summary: string;
  pros: string[];
  cons: string[];
  usedClaude: boolean;
}

export interface ClaudeBriefingResult {
  text: ClaudeBriefingText | null;
  error: string | null;
}

const DEFAULT_MODEL = "claude-sonnet-4-5";

function isClaudeConfigured(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

function claudeErrorMessage(status: number, body: string): string {
  try {
    const parsed = JSON.parse(body) as {
      error?: { type?: string; message?: string };
    };
    const type = parsed.error?.type;
    const message = parsed.error?.message;
    if (type === "not_found_error" && message) {
      return `Claude 모델을 찾을 수 없습니다 (${message}). ANTHROPIC_MODEL을 확인하세요.`;
    }
    if (type === "authentication_error") {
      return "Claude API 키가 거부되었습니다. 키를 다시 확인하세요.";
    }
    if (status === 429) {
      return "Claude 요청이 너무 많습니다. 잠시 후 다시 시도하세요.";
    }
    if (message) return `Claude 호출 실패 (${status}): ${message}`;
  } catch {
    /* fall through */
  }
  return `Claude 호출 실패 (${status})`;
}

export async function generateClaudeBriefing(params: {
  targetName: string;
  core: RuleAnalysisCore;
}): Promise<ClaudeBriefingResult> {
  const apiKey = process.env.ANTHROPIC_API_KEY?.trim();
  if (!apiKey) {
    return { text: null, error: "Claude API 키가 없습니다." };
  }

  const model = process.env.ANTHROPIC_MODEL?.trim() || DEFAULT_MODEL;

  const { targetName, core } = params;
  const prompt = `당신은 핀테크 모멘텀 데스크 애널리스트다. 아래 규칙 점수와 헤드라인만 근거로 한국어 브리핑을 작성하라.
투자 권유가 아니라 리스크 가시화 톤. 과장·확정 예언 금지. JSON만 출력.

대상: ${targetName}
시그널: ${core.signal}
모멘텀: ${core.momentumScore}
감성: 긍정 ${core.sentiment.positive}% / 중립 ${core.sentiment.neutral}% / 부정 ${core.sentiment.negative}%
메트릭(1~5): 재무영향 ${core.metrics.financialImpact}, 매크로리스크 ${core.metrics.macroRisk}, 성장잠재력 ${core.metrics.growthPotential}, 추세강도 ${core.metrics.trendStrength}, 시장심리 ${core.metrics.marketPsychology}
기준가: ${core.scenario.referencePrice} ${core.scenario.currency}
데이터소스: ${core.marketSource}
헤드라인:
${core.headlines.map((h, i) => `${i + 1}. ${h}`).join("\n") || "(없음)"}

출력 JSON 스키마:
{"summary":"2문장 이내","pros":["호재1","호재2","호재3"],"cons":["악재1","악재2","악재3"]}`;

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens: 700,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.warn("[claude] briefing failed:", res.status, errText.slice(0, 200));
      return { text: null, error: claudeErrorMessage(res.status, errText) };
    }

    const data = (await res.json()) as {
      content?: Array<{ type?: string; text?: string }>;
    };
    const text = data.content?.find((c) => c.type === "text")?.text ?? "";
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return { text: null, error: "Claude 응답에서 JSON을 읽지 못했습니다." };
    }

    const parsed = JSON.parse(jsonMatch[0]) as {
      summary?: string;
      pros?: string[];
      cons?: string[];
    };

    if (
      !parsed.summary ||
      !Array.isArray(parsed.pros) ||
      !Array.isArray(parsed.cons)
    ) {
      return { text: null, error: "Claude 응답 형식이 올바르지 않습니다." };
    }

    return {
      text: {
        summary: parsed.summary.trim(),
        pros: parsed.pros.map(String).slice(0, 4),
        cons: parsed.cons.map(String).slice(0, 4),
        usedClaude: true,
      },
      error: null,
    };
  } catch (error) {
    console.warn("[claude] briefing error:", error);
    return { text: null, error: "Claude 네트워크 오류가 발생했습니다." };
  }
}

export { isClaudeConfigured };
