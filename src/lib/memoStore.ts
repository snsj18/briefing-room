import localforage from "localforage";
import type { AnalysisMemo } from "@/types/memo";

const memoStore = localforage.createInstance({
  name: "briefing-room",
  storeName: "analysis_memos",
  description: "Personal memos attached to analysis reports",
});

function storageKey(reportId: string): string {
  return `memo:${reportId}`;
}

function isValidMemo(value: unknown): value is AnalysisMemo {
  if (!value || typeof value !== "object") return false;
  const m = value as AnalysisMemo;
  return (
    typeof m.id === "string" &&
    typeof m.reportId === "string" &&
    typeof m.targetName === "string" &&
    typeof m.content === "string" &&
    typeof m.updatedAt === "string" &&
    typeof m.createdAt === "string"
  );
}

export async function loadMemo(
  reportId: string
): Promise<AnalysisMemo | null> {
  try {
    const saved = await memoStore.getItem<AnalysisMemo>(storageKey(reportId));
    if (isValidMemo(saved)) return saved;
  } catch (error) {
    console.warn("[memoStore] load failed:", error);
  }
  return null;
}

export async function saveMemo(memo: AnalysisMemo): Promise<void> {
  try {
    await memoStore.setItem(storageKey(memo.reportId), memo);
  } catch (error) {
    console.warn("[memoStore] save failed:", error);
  }
}

export async function deleteMemo(reportId: string): Promise<void> {
  try {
    await memoStore.removeItem(storageKey(reportId));
  } catch (error) {
    console.warn("[memoStore] delete failed:", error);
  }
}
