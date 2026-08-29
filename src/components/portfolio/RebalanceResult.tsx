"use client";

import {
  AlertTriangle,
  ArrowRight,
  Shield,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import type {
  AssetCategory,
  PortfolioItem,
  RebalanceRecommendation,
  RiskGauge,
} from "@/types/portfolio";
import AllocationDonut from "./AllocationDonut";

interface RebalanceResultProps {
  loading: boolean;
  recommendation: RebalanceRecommendation | null;
  currentSlices: PortfolioItem[];
}

export default function RebalanceResult({
  loading,
  recommendation,
  currentSlices,
}: RebalanceResultProps) {
  if (loading) {
    return (
      <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
        <div className="mb-4 flex items-center gap-2 text-sm text-emerald-400">
          <Sparkles className="h-4 w-4 animate-pulse" />
          AI 계량 분석 중
        </div>
        <p className="mb-5 text-sm leading-relaxed text-zinc-400">
          AI 계량 분석 엔진이 자산 상관관계를 계산하여 최적의 포트폴리오를 구성
          중입니다...
        </p>
        <div className="mb-4 h-3 w-full animate-pulse rounded-full bg-zinc-800" />
        <div className="grid gap-4 md:grid-cols-2">
          <SkeletonCard />
          <SkeletonCard />
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="h-24 animate-pulse rounded-xl bg-zinc-800/80" />
          <div className="h-24 animate-pulse rounded-xl bg-zinc-800/80" />
        </div>
      </div>
    );
  }

  if (!recommendation) return null;

  const scoreTone =
    recommendation.healthScore >= 70
      ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
      : recommendation.healthScore >= 50
        ? "border-amber-500/40 bg-amber-500/10 text-amber-300"
        : "border-red-500/40 bg-red-500/10 text-red-300";

  return (
    <div className="space-y-5 rounded-xl border border-emerald-500/20 bg-zinc-900/40 p-4 md:p-5">
      {/* 1. Health score + Risk bars */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-emerald-500/80">
              Robo-Advisor Desk
            </p>
            <h3 className="mt-0.5 text-base font-semibold text-zinc-100">
              AI 리밸런싱 진단 리포트
            </h3>
          </div>
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 ${scoreTone}`}
          >
            <span className="text-[10px] uppercase tracking-wider opacity-80">
              포트폴리오 건강 점수
            </span>
            <span className="text-lg font-bold tabular-nums leading-none">
              {recommendation.healthScore}
            </span>
            <span className="text-[11px] opacity-70">/ 100</span>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-[1fr_auto_1fr] md:items-end">
          <RiskBar gauge={recommendation.currentRisk} variant="danger" />
          <div className="hidden justify-center pb-5 text-zinc-600 md:flex">
            <ArrowRight className="h-5 w-5" />
          </div>
          <RiskBar gauge={recommendation.recommendedRisk} variant="safe" />
        </div>
      </section>

      {/* Charts retained */}
      <section className="grid gap-4 lg:grid-cols-2">
        <AllocationDonut title="현재 포트폴리오" slices={currentSlices} />
        <AllocationDonut
          title="AI 추천 포트폴리오"
          slices={recommendation.recommendedAllocation}
          accentLabel="Recommended"
        />
      </section>

      {/* 2. Shortcomings */}
      <section>
        <div className="mb-3 flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-400" />
          <h4 className="text-sm font-semibold text-zinc-100">
            AI 정밀 진단 · 현재 포트폴리오의 부족한 점
          </h4>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {recommendation.shortcomings.map((item, idx) => (
            <div
              key={`${idx}-${item.slice(0, 12)}`}
              className="rounded-xl border border-zinc-800 bg-zinc-900 p-4"
            >
              <div className="mb-2 flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500/15 text-amber-400">
                  <AlertTriangle className="h-3.5 w-3.5" />
                </span>
                <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Issue {String(idx + 1).padStart(2, "0")}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-zinc-300">{item}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 3. New picks */}
      <section>
        <div className="mb-3 flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-zinc-100">
            AI 신규 추천 종목
          </h4>
          <span className="text-[11px] text-zinc-500">
            New Picks · {recommendation.newRecommendations.length}
          </span>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {recommendation.newRecommendations.map((pick) => (
            <article
              key={pick.ticker}
              className="grid grid-rows-[auto_auto_1fr] gap-3 rounded-xl border border-zinc-800 bg-zinc-900 p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-zinc-800 px-2 py-1 font-mono text-xs font-semibold tracking-wide text-zinc-100 ring-1 ring-zinc-700">
                  {pick.ticker}
                </span>
                <CategoryTag category={pick.category} />
                <span className="ml-auto rounded-md bg-emerald-500/15 px-2 py-1 text-xs font-semibold tabular-nums text-emerald-300">
                  {pick.allocation}%
                </span>
              </div>
              <p className="text-sm font-medium text-zinc-200">{pick.name}</p>
              <p className="text-xs leading-relaxed text-zinc-400">
                {pick.reason}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* 4. Detailed opinion */}
      <section className="rounded-xl border border-zinc-700/60 bg-zinc-900 p-5">
        <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-zinc-500">
          종합 리밸런싱 의견
        </p>
        <p className="mt-3 text-[15px] leading-relaxed text-zinc-200">
          {recommendation.detailedOpinion}
        </p>
      </section>
    </div>
  );
}

function RiskBar({
  gauge,
  variant,
}: {
  gauge: RiskGauge;
  variant: "danger" | "safe";
}) {
  const bar =
    variant === "danger"
      ? "bg-gradient-to-r from-red-700 via-red-500 to-orange-400"
      : "bg-gradient-to-r from-emerald-700 via-emerald-500 to-teal-400";
  const labelColor =
    variant === "danger" ? "text-red-300" : "text-emerald-300";

  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950/70 p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-[11px] text-zinc-500">
          {variant === "danger" ? "현재 위험도" : "추천 위험도"}
        </p>
        <span className={`text-xs font-semibold ${labelColor}`}>
          {gauge.label}
        </span>
      </div>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-800">
        <div
          className={`h-full rounded-full transition-all duration-700 ${bar}`}
          style={{ width: `${Math.min(100, Math.max(0, gauge.score))}%` }}
        />
      </div>
      <p className="mt-1.5 text-right text-[10px] tabular-nums text-zinc-600">
        Risk Index {gauge.score}
      </p>
    </div>
  );
}

function CategoryTag({ category }: { category: AssetCategory }) {
  const isStable = category === "STABLE";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-medium ${
        isStable
          ? "bg-sky-500/15 text-sky-300"
          : "bg-fuchsia-500/15 text-fuchsia-300"
      }`}
    >
      {isStable ? (
        <Shield className="h-3 w-3" />
      ) : (
        <TrendingUp className="h-3 w-3" />
      )}
      {isStable ? "안정자산" : "위험자산"}
    </span>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-950/50 p-4">
      <div className="mb-3 h-3 w-24 animate-pulse rounded bg-zinc-800" />
      <div className="mx-auto h-40 w-40 animate-pulse rounded-full border-[14px] border-zinc-800" />
      <div className="mt-4 space-y-2">
        <div className="h-2.5 w-full animate-pulse rounded bg-zinc-800" />
        <div className="h-2.5 w-3/4 animate-pulse rounded bg-zinc-800" />
      </div>
    </div>
  );
}
