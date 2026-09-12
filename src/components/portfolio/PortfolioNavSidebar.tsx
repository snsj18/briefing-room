"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Plus, TrendingUp } from "lucide-react";
import AuthStatus from "@/components/auth/AuthStatus";

interface PortfolioNavSidebarProps {
  footer?: React.ReactNode;
}

export default function PortfolioNavSidebar({
  footer,
}: PortfolioNavSidebarProps) {
  const pathname = usePathname();
  const onPortfolio = pathname?.startsWith("/portfolio");

  return (
    <aside className="flex h-full flex-col border-r border-zinc-800/80 bg-zinc-950">
      <div className="border-b border-zinc-800/80 px-4 py-5">
        <Link href="/" className="mb-4 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-emerald-500/15 ring-1 ring-emerald-500/30">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-zinc-100">
              BriefingRoom
            </p>
            <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
              Momentum Desk
            </p>
          </div>
        </Link>

        <div className="space-y-2">
          <Link
            href="/?new=1"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-3 py-2.5 text-sm font-medium text-zinc-950 transition hover:bg-emerald-400"
          >
            <Plus className="h-4 w-4" />
            새 분석 시작
          </Link>
          <Link
            href="/portfolio"
            className={`flex w-full items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              onPortfolio
                ? "bg-zinc-800 text-zinc-100 ring-1 ring-zinc-600"
                : "border border-zinc-700 bg-zinc-900 text-zinc-200 hover:border-zinc-600 hover:bg-zinc-800"
            }`}
          >
            <Briefcase className="h-4 w-4 text-amber-400" />
            내 AI 포트폴리오
          </Link>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4">
        <p className="text-[11px] leading-relaxed text-zinc-600">
          총자산·현금 비중·종목 배분을 관리하고 AI 리밸런싱 추천을 받아보세요.
          데이터는 브라우저 IndexedDB(localForage)에 저장됩니다.
        </p>
      </div>

      <div className="space-y-3 border-t border-zinc-800/80 px-4 py-3">
        <AuthStatus />
        {footer}
      </div>
    </aside>
  );
}
