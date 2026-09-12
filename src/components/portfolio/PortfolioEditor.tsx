"use client";

import { Percent, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import type { UserPortfolio } from "@/types/portfolio";
import { remainingAllocation, sumAllocations } from "@/lib/portfolioStore";
import {
  formatKRW,
  isAllocationBalanced,
  normalizeAllocationsTo100,
} from "@/lib/portfolioUtils";

interface PortfolioEditorProps {
  portfolio: UserPortfolio;
  onChange: (next: UserPortfolio) => void;
}

export default function PortfolioEditor({
  portfolio,
  onChange,
}: PortfolioEditorProps) {
  const [name, setName] = useState("");
  const [ticker, setTicker] = useState("");

  const totalPct = sumAllocations(portfolio);
  const balanced = isAllocationBalanced(portfolio);
  const leftover = remainingAllocation(portfolio);

  const updateCash = (cashRatio: number) => {
    onChange({ ...portfolio, cashRatio });
  };

  const updateItemAllocation = (index: number, allocation: number) => {
    const items = portfolio.items.map((item, i) =>
      i === index ? { ...item, allocation } : item
    );
    onChange({ ...portfolio, items });
  };

  const removeItem = (index: number) => {
    onChange({
      ...portfolio,
      items: portfolio.items.filter((_, i) => i !== index),
    });
  };

  const addItem = () => {
    const trimmedName = name.trim();
    const trimmedTicker = ticker.trim().toUpperCase();
    if (!trimmedName || !trimmedTicker) return;
    if (portfolio.items.some((i) => i.ticker === trimmedTicker)) return;

    onChange({
      ...portfolio,
      items: [
        ...portfolio.items,
        {
          ticker: trimmedTicker,
          name: trimmedName,
          allocation: leftover > 0 ? Math.round(leftover * 10) / 10 : 0,
        },
      ],
    });
    setName("");
    setTicker("");
  };

  const handleNormalizeTo100 = () => {
    onChange(normalizeAllocationsTo100(portfolio));
  };

  return (
    <div className="space-y-4 rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
          자산 설정
        </p>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`rounded-md px-2 py-0.5 text-[11px] font-medium tabular-nums ${
              balanced
                ? "bg-emerald-500/15 text-emerald-400"
                : totalPct > 100
                  ? "bg-red-500/15 text-red-400"
                  : "bg-amber-500/15 text-amber-400"
            }`}
          >
            합계 {totalPct.toFixed(1)}%
            {!balanced && (totalPct > 100 ? " · 초과" : " · 부족")}
          </span>
          {!balanced && (
            <button
              type="button"
              onClick={handleNormalizeTo100}
              className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300 transition hover:bg-emerald-500/20"
            >
              <Percent className="h-3 w-3" />
              100%로 맞추기
            </button>
          )}
        </div>
      </div>

      <label className="block">
        <span className="mb-1 block text-[11px] text-zinc-500">
          총 투자 원금 (원)
        </span>
        <input
          type="number"
          min={0}
          step={100000}
          value={portfolio.totalAsset}
          onChange={(e) =>
            onChange({
              ...portfolio,
              totalAsset: Number(e.target.value) || 0,
            })
          }
          className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm tabular-nums text-zinc-100 focus:border-emerald-500/50 focus:outline-none"
        />
        <p className="mt-1 text-[11px] text-zinc-600">
          {formatKRW(portfolio.totalAsset)}
        </p>
      </label>

      <label className="block">
        <div className="mb-1 flex items-center justify-between text-[11px] text-zinc-500">
          <span>현금 비중</span>
          <span className="tabular-nums text-zinc-300">
            {portfolio.cashRatio}% ·{" "}
            {formatKRW((portfolio.totalAsset * portfolio.cashRatio) / 100)}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={portfolio.cashRatio}
          onChange={(e) => updateCash(Number(e.target.value))}
          className="w-full accent-emerald-500"
        />
      </label>

      <div className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-3">
        <p className="mb-2 text-[11px] font-medium text-zinc-400">종목 추가</p>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="종목명"
            className="min-w-[120px] flex-1 rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/50 focus:outline-none"
          />
          <input
            type="text"
            value={ticker}
            onChange={(e) => setTicker(e.target.value)}
            placeholder="티커"
            className="w-24 rounded-md border border-zinc-700 bg-zinc-950 px-2.5 py-1.5 text-sm uppercase text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/50 focus:outline-none"
          />
          <button
            type="button"
            onClick={addItem}
            className="inline-flex items-center gap-1 rounded-md bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-100 transition hover:bg-zinc-700"
          >
            <Plus className="h-3.5 w-3.5" />
            추가
          </button>
        </div>
      </div>

      <ul className="space-y-3">
        {portfolio.items.map((item, index) => (
          <li
            key={item.ticker}
            className="rounded-lg border border-zinc-800 bg-zinc-950/50 p-3"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-medium text-zinc-200">{item.name}</p>
                <p className="text-[11px] text-zinc-500">{item.ticker}</p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.1}
                  value={item.allocation}
                  onChange={(e) =>
                    updateItemAllocation(index, Number(e.target.value) || 0)
                  }
                  className="w-16 rounded-md border border-zinc-700 bg-zinc-950 px-2 py-1 text-right text-xs tabular-nums text-zinc-100 focus:border-emerald-500/50 focus:outline-none"
                />
                <span className="text-xs text-zinc-500">%</span>
                <button
                  type="button"
                  onClick={() => removeItem(index)}
                  className="rounded-md p-1.5 text-zinc-500 transition hover:bg-zinc-800 hover:text-red-400"
                  aria-label={`${item.name} 삭제`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={0.5}
              value={item.allocation}
              onChange={(e) =>
                updateItemAllocation(index, Number(e.target.value))
              }
              className="w-full accent-sky-500"
            />
            <p className="mt-1 text-[11px] text-zinc-600">
              {formatKRW((portfolio.totalAsset * item.allocation) / 100)}
            </p>
          </li>
        ))}
        {portfolio.items.length === 0 && (
          <li className="rounded-lg border border-dashed border-zinc-800 px-3 py-6 text-center text-xs text-zinc-600">
            종목을 추가해 포트폴리오를 구성하세요.
          </li>
        )}
      </ul>
    </div>
  );
}
