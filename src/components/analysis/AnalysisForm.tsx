"use client";

import Link from "next/link";
import { useState } from "react";
import { Newspaper, Sparkles, Zap } from "lucide-react";
import AuthRequiredModal from "@/components/auth/AuthRequiredModal";
import { useAccess } from "@/hooks/useAccess";
import { formatNewsForAnalysis } from "@/lib/market/formatNewsForAnalysis";
import { resolveMarketSymbol } from "@/lib/market/symbols";
import type { AnalysisType } from "@/types/analysis";
import type { MarketSnapshot } from "@/types/market";
import { TESLA_BAD_NEWS_SAMPLE } from "@/constants/demoData";

interface AnalysisFormProps {
  onAnalyze: (payload: {
    targetName: string;
    type: AnalysisType;
    newsText: string;
  }) => void | Promise<void>;
  /** Focus the ticker field when starting a fresh analysis */
  autoFocus?: boolean;
}

export default function AnalysisForm({
  onAnalyze,
  autoFocus = false,
}: AnalysisFormProps) {
  const { isLoggedIn, authReady, approved, pending } = useAccess();
  const [targetName, setTargetName] = useState("");
  const [type, setType] = useState<AnalysisType>("STOCK");
  const [newsText, setNewsText] = useState("");
  const [newsHint, setNewsHint] = useState<string | null>(null);
  const [fetchingNews, setFetchingNews] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const fillTeslaSample = () => {
    setTargetName("테슬라 (TSLA)");
    setType("STOCK");
    setNewsText(TESLA_BAD_NEWS_SAMPLE);
    setNewsHint("데모 샘플을 넣었습니다. 실제 Finnhub 뉴스가 아닙니다.");
  };

  const loadFinnhubNews = async () => {
    const symbol = resolveMarketSymbol(targetName);
    if (!symbol) {
      setNewsHint(
        "종목명 또는 티커를 먼저 입력하세요. 예: 엔비디아, NVDA, 테슬라"
      );
      return;
    }

    setFetchingNews(true);
    setNewsHint("Finnhub에서 최근 뉴스를 불러오는 중…");
    try {
      const res = await fetch(
        `/api/market/snapshot?symbol=${encodeURIComponent(symbol)}`
      );
      if (!res.ok) {
        throw new Error("뉴스를 가져오지 못했습니다.");
      }
      const snapshot = (await res.json()) as MarketSnapshot;
      const text = formatNewsForAnalysis(snapshot);
      setNewsText(text);
      setNewsHint(
        snapshot.source === "finnhub"
          ? `${symbol} · Finnhub 헤드라인 ${snapshot.news.length}건 (이 텍스트로 분석합니다)`
          : `${symbol} · Finnhub 미지원/키 없음 → Mock 뉴스입니다`
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "뉴스 불러오기에 실패했습니다.";
      setNewsHint(message);
    } finally {
      setFetchingNews(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetName.trim()) return;
    if (!newsText.trim()) {
      setNewsHint(
        "먼저 「Finnhub 뉴스 불러오기」를 눌러 입력창에 뉴스를 넣으세요. 분석은 그 텍스트만 사용합니다."
      );
      return;
    }
    if (!authReady) return;
    if (!isLoggedIn) {
      setShowAuthModal(true);
      return;
    }

    onAnalyze({
      targetName: targetName.trim(),
      type,
      newsText: newsText.trim(),
    });
  };

  const canSubmit = Boolean(
    authReady && targetName.trim() && newsText.trim() && !fetchingNews
  );

  return (
    <>
      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 backdrop-blur"
      >
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={targetName}
            onChange={(e) => setTargetName(e.target.value)}
            placeholder="종목명 또는 지수명 (예: NVDA, 엔비디아, 코스피)"
            autoFocus={autoFocus}
            className="min-w-[200px] flex-1 rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/60 focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
          />

          <div className="inline-flex rounded-lg border border-zinc-700 bg-zinc-950 p-0.5">
            <ToggleBtn
              active={type === "STOCK"}
              onClick={() => setType("STOCK")}
              label="개별종목"
            />
            <ToggleBtn
              active={type === "INDEX"}
              onClick={() => setType("INDEX")}
              label="시장지수"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            disabled={!canSubmit}
          >
            <Sparkles className="h-4 w-4" />
            {fetchingNews ? "뉴스 불러오는 중…" : "AI 분석 시작"}
          </button>
        </div>

        <textarea
          value={newsText}
          onChange={(e) => {
            setNewsText(e.target.value);
            if (newsHint) setNewsHint(null);
          }}
          placeholder="「Finnhub 뉴스 불러오기」를 누르면 여기에 채워집니다. 분석은 이 텍스트만 사용하고 Finnhub를 다시 치지 않습니다."
          rows={3}
          className="mt-3 w-full resize-y rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm leading-relaxed text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-500/60 focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
        />

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => void loadFinnhubNews()}
              disabled={fetchingNews || !targetName.trim()}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-emerald-400 transition hover:bg-emerald-500/10 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Newspaper className="h-3.5 w-3.5" />
              Finnhub 뉴스 불러오기
            </button>
            <button
              type="button"
              onClick={fillTeslaSample}
              className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-amber-400 transition hover:bg-amber-500/10 hover:text-amber-300"
            >
              <Zap className="h-3.5 w-3.5" />
              테슬라 악재 샘플
            </button>
          </div>
          {authReady ? (
            !isLoggedIn ? (
              <p className="min-h-[16px] text-[11px] text-zinc-500">
                AI 분석은 로그인이 필요합니다.{" "}
                <Link
                  href="/login?next=%2F"
                  className="font-medium text-emerald-400/90 hover:underline"
                >
                  로그인
                </Link>
              </p>
            ) : pending ? (
              <p className="min-h-[16px] text-[11px] text-amber-400/90">
                로그인됨 · Claude는{" "}
                <Link href="/pending" className="font-medium underline">
                  관리자 승인
                </Link>{" "}
                후 사용
              </p>
            ) : approved ? (
              <p className="min-h-[16px] text-[11px] text-zinc-600">
                로그인됨 · Claude 분석 사용 가능
              </p>
            ) : (
              <p className="min-h-[16px] text-[11px] text-zinc-600">
                로그인됨 · AI 분석 사용 가능
              </p>
            )
          ) : (
            <p className="min-h-[16px] text-[11px] text-zinc-600" aria-hidden>
              &nbsp;
            </p>
          )}
        </div>
        {newsHint && (
          <p className="mt-1.5 text-[11px] text-zinc-500">{newsHint}</p>
        )}
      </form>

      <AuthRequiredModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        description="AI 분석을 시작하려면 로그인 또는 회원가입이 필요합니다."
        nextPath="/"
      />
    </>
  );
}

function ToggleBtn({
  active,
  onClick,
  label,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
        active
          ? "bg-zinc-700 text-zinc-100"
          : "text-zinc-500 hover:text-zinc-300"
      }`}
    >
      {label}
    </button>
  );
}
