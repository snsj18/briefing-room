"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Sparkles } from "lucide-react";
import AuthRequiredModal from "@/components/auth/AuthRequiredModal";
import PortfolioNavSidebar from "@/components/portfolio/PortfolioNavSidebar";
import ClientSidebarFrame from "@/components/sidebar/ClientSidebarFrame";
import PortfolioEditor from "@/components/portfolio/PortfolioEditor";
import AllocationDonut from "@/components/portfolio/AllocationDonut";
import RebalanceResult from "@/components/portfolio/RebalanceResult";
import { useAuthUser } from "@/hooks/useAuthUser";
import { loadPortfolio, savePortfolio } from "@/lib/portfolioStore";
import { formatKRW, isAllocationBalanced } from "@/lib/portfolioUtils";
import {
  DEFAULT_PORTFOLIO,
  type PortfolioItem,
  type RebalanceRecommendation,
  type UserPortfolio,
} from "@/types/portfolio";

function toCurrentSlices(portfolio: UserPortfolio): PortfolioItem[] {
  return [
    { ticker: "CASH", name: "현금", allocation: portfolio.cashRatio },
    ...portfolio.items,
  ];
}

export default function PortfolioPage() {
  const { isLoggedIn, authReady } = useAuthUser();
  const [portfolio, setPortfolio] = useState<UserPortfolio>({
    ...DEFAULT_PORTFOLIO,
    items: [...DEFAULT_PORTFOLIO.items],
  });
  const [hydrated, setHydrated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [recommendation, setRecommendation] =
    useState<RebalanceRecommendation | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let cancelled = false;
    loadPortfolio().then((saved) => {
      if (cancelled) return;
      setPortfolio(saved);
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      void savePortfolio(portfolio);
    }, 300);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [portfolio, hydrated]);

  const balanced = isAllocationBalanced(portfolio);
  const currentSlices = useMemo(
    () => toCurrentSlices(portfolio),
    [portfolio]
  );

  const handleRebalance = async () => {
    if (loading || !authReady) return;
    if (!isLoggedIn) {
      setShowAuthModal(true);
      return;
    }
    if (!balanced) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/portfolio/rebalance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(portfolio),
      });
      if (!res.ok) {
        throw new Error("리밸런싱 요청에 실패했습니다.");
      }
      const data = (await res.json()) as RebalanceRecommendation;
      setRecommendation(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "알 수 없는 오류");
    } finally {
      setLoading(false);
    }
  };

  const applyRecommendation = () => {
    if (!recommendation) return;
    const cash = recommendation.recommendedAllocation.find(
      (i) => i.ticker === "CASH"
    );
    const items = recommendation.recommendedAllocation.filter(
      (i) => i.ticker !== "CASH"
    );
    setPortfolio((prev) => ({
      ...prev,
      cashRatio: cash?.allocation ?? prev.cashRatio,
      items,
    }));
  };

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-950 text-zinc-100">
      <ClientSidebarFrame className="hidden w-[20%] min-w-[220px] max-w-[280px] shrink-0 lg:flex">
        <PortfolioNavSidebar
          footer={
            <p className="text-[11px] text-zinc-600">
              localForage · user_portfolio
            </p>
          }
        />
      </ClientSidebarFrame>

      <main className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <header className="border-b border-zinc-800/80 px-4 py-5 lg:px-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-emerald-500/80">
                Personal Portfolio Manager
              </p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight text-zinc-50">
                내 AI 포트폴리오
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                총자산 {formatKRW(portfolio.totalAsset)} · 현금{" "}
                {portfolio.cashRatio}% · 종목 {portfolio.items.length}개
              </p>
            </div>
            <button
              type="button"
              onClick={handleRebalance}
              disabled={
                !authReady || loading || (isLoggedIn && !balanced)
              }
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Sparkles className="h-4 w-4" />
              AI 리밸런싱 추천 받기
            </button>
          </div>
          {authReady && !isLoggedIn && (
            <p className="mt-3 text-xs text-amber-400">
              AI 리밸런싱은 로그인이 필요합니다.{" "}
              <Link
                href="/login?next=%2Fportfolio"
                className="font-medium text-emerald-400 hover:underline"
              >
                로그인
              </Link>
            </p>
          )}
          {authReady && isLoggedIn && !balanced && (
            <p className="mt-3 text-xs text-amber-400">
              현금 + 종목 배분 합계가 100%가 되어야 AI 추천을 요청할 수 있습니다.
            </p>
          )}
          {error && (
            <p className="mt-3 text-xs text-red-400">{error}</p>
          )}
        </header>

        <div className="space-y-4 px-4 py-5 lg:px-6">
          <div className="grid gap-4 lg:grid-cols-2">
            <PortfolioEditor portfolio={portfolio} onChange={setPortfolio} />
            <AllocationDonut
              title="현재 자산 배분"
              slices={currentSlices}
              accentLabel="Live"
            />
          </div>

          {(loading || recommendation) && (
            <div className="space-y-3">
              <RebalanceResult
                loading={loading}
                recommendation={recommendation}
                currentSlices={currentSlices}
              />
              {recommendation && !loading && (
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={applyRecommendation}
                    className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-4 py-2 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/20"
                  >
                    AI 추천 비중 적용하기
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <AuthRequiredModal
        open={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        description="AI 리밸런싱 추천을 받으려면 로그인 또는 회원가입이 필요합니다."
        nextPath="/portfolio"
      />
    </div>
  );
}
