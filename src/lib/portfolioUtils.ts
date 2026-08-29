import { ALLOCATION_TOLERANCE, type UserPortfolio } from "@/types/portfolio";
import { sumAllocations } from "@/lib/portfolioStore";

export function isAllocationBalanced(portfolio: UserPortfolio): boolean {
  return Math.abs(sumAllocations(portfolio) - 100) <= ALLOCATION_TOLERANCE;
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
