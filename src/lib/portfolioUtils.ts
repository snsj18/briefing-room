import {
  ALLOCATION_TOLERANCE,
  type UserPortfolio,
} from "@/types/portfolio";
import { sumAllocations } from "@/lib/portfolioStore";

export function isAllocationBalanced(portfolio: UserPortfolio): boolean {
  return Math.abs(sumAllocations(portfolio) - 100) <= ALLOCATION_TOLERANCE;
}

/** Round to 1 decimal (matches allocation number inputs). */
function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

/**
 * Scale cash + item weights so they sum to exactly 100%, keeping relative ratios.
 * If everything is 0, puts 100% in cash.
 */
export function normalizeAllocationsTo100(
  portfolio: UserPortfolio
): UserPortfolio {
  const total = sumAllocations(portfolio);
  if (total <= 0) {
    return { ...portfolio, cashRatio: 100, items: portfolio.items.map((i) => ({ ...i, allocation: 0 })) };
  }
  if (Math.abs(total - 100) <= ALLOCATION_TOLERANCE) {
    return portfolio;
  }

  const factor = 100 / total;
  let cashRatio = round1(portfolio.cashRatio * factor);
  const items = portfolio.items.map((item) => ({
    ...item,
    allocation: round1(item.allocation * factor),
  }));

  const roundedSum =
    cashRatio + items.reduce((acc, item) => acc + item.allocation, 0);
  const drift = round1(100 - roundedSum);
  if (drift === 0) {
    return { ...portfolio, cashRatio, items };
  }

  // Put rounding remainder on the largest slice so ratios stay sensible.
  let bestItemIndex = -1;
  let bestValue = cashRatio;
  for (let i = 0; i < items.length; i++) {
    if (items[i].allocation > bestValue) {
      bestValue = items[i].allocation;
      bestItemIndex = i;
    }
  }

  if (bestItemIndex < 0) {
    cashRatio = round1(Math.max(0, cashRatio + drift));
  } else {
    items[bestItemIndex] = {
      ...items[bestItemIndex],
      allocation: round1(
        Math.max(0, items[bestItemIndex].allocation + drift)
      ),
    };
  }

  return { ...portfolio, cashRatio, items };
}

export function formatKRW(value: number): string {
  return `₩${Math.round(value).toLocaleString("ko-KR")}`;
}

export const DONUT_COLORS = [
  "#34d399", // cash / emerald
  "#38bdf8",
  "#a78bfa",
  "#f472b6",
  "#fbbf24",
  "#fb7185",
  "#2dd4bf",
  "#818cf8",
  "#f97316",
  "#94a3b8",
] as const;

export function colorForIndex(index: number): string {
  return DONUT_COLORS[index % DONUT_COLORS.length];
}
