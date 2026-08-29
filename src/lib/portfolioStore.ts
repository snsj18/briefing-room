import localforage from "localforage";
import {
  DEFAULT_PORTFOLIO,
  type UserPortfolio,
} from "@/types/portfolio";

const STORAGE_KEY = "user_portfolio";

const portfolioStore = localforage.createInstance({
  name: "briefing-room",
  storeName: "portfolio",
  description: "BriefingRoom user portfolio persistence",
});

function isValidPortfolio(value: unknown): value is UserPortfolio {
  if (!value || typeof value !== "object") return false;
  const p = value as UserPortfolio;
  return (
    typeof p.totalAsset === "number" &&
    typeof p.cashRatio === "number" &&
    Array.isArray(p.items) &&
    p.items.every(
      (item) =>
        typeof item?.ticker === "string" &&
        typeof item?.name === "string" &&
        typeof item?.allocation === "number"
    )
  );
}

export async function loadPortfolio(): Promise<UserPortfolio> {
  try {
    const saved = await portfolioStore.getItem<UserPortfolio>(STORAGE_KEY);
    if (isValidPortfolio(saved)) return saved;
  } catch (error) {
    console.warn("[portfolioStore] load failed:", error);
  }
  return { ...DEFAULT_PORTFOLIO, items: [...DEFAULT_PORTFOLIO.items] };
}

export async function savePortfolio(portfolio: UserPortfolio): Promise<void> {
  try {
    await portfolioStore.setItem(STORAGE_KEY, portfolio);
  } catch (error) {
    console.warn("[portfolioStore] save failed:", error);
  }
}

export function sumAllocations(portfolio: UserPortfolio): number {
  const itemsSum = portfolio.items.reduce(
    (acc, item) => acc + item.allocation,
    0
  );
  return portfolio.cashRatio + itemsSum;
}

export function remainingAllocation(portfolio: UserPortfolio): number {
  return Math.max(0, 100 - sumAllocations(portfolio));
}
