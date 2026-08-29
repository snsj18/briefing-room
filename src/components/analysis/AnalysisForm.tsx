"use client";

import { useState } from "react";
import { Sparkles, Zap } from "lucide-react";
import type { AnalysisType } from "@/types/analysis";
import { TESLA_BAD_NEWS_SAMPLE } from "@/constants/demoData";

interface AnalysisFormProps {
  onAnalyze: (payload: {
    targetName: string;
    type: AnalysisType;
    newsText: string;
  }) => void | Promise<void>;
}

export default function AnalysisForm({ onAnalyze }: AnalysisFormProps) {
  const [targetName, setTargetName] = useState("");
  const [type, setType] = useState<AnalysisType>("STOCK");
  const [newsText, setNewsText] = useState("");

  const fillTeslaSample = () => {
    setTargetName("테슬라 (TSLA)");
    setType("STOCK");
    setNewsText(TESLA_BAD_NEWS_SAMPLE);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetName.trim() || !newsText.trim()) return;
    onAnalyze({ targetName: targetName.trim(), type, newsText: newsText.trim() });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 backdrop-blur"
    >
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="text"
          value={targetName}
          onChange={(e) => setTargetName(e.target.value)}
          placeholder="종목명 또는 지수명 (예: NVDA, 코스피)"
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
          disabled={!targetName.trim() || !newsText.trim()}
        >
          <Sparkles className="h-4 w-4" />
          AI 분석 시작
        </button>
      </div>

      <textarea
        value={newsText}
        onChange={(e) => setNewsText(e.target.value)}
        placeholder="분석할 뉴스·리포트 텍스트를 붙여넣으세요. 문맥을 뜯어 감성·리스크·모멘텀을 산출합니다."
        rows={4}
        className="mt-3 w-full resize-y rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm leading-relaxed text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-500/60 focus:outline-none focus:ring-1 focus:ring-emerald-500/40"
      />

      <button
        type="button"
        onClick={fillTeslaSample}
        className="mt-2 inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-amber-400 transition hover:bg-amber-500/10 hover:text-amber-300"
      >
        <Zap className="h-3.5 w-3.5" />
        클릭하여 테슬라 악재 뉴스 샘플 입력
      </button>
    </form>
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
