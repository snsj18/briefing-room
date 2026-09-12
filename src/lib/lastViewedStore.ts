import localforage from "localforage";

const STORAGE_KEY = "last_viewed_report_id";

const store = localforage.createInstance({
  name: "briefing-room",
  storeName: "preferences",
  description: "Last viewed analysis report on home",
});

export async function loadLastViewedReportId(): Promise<string | null> {
  try {
    const id = await store.getItem<string>(STORAGE_KEY);
    return typeof id === "string" && id.length > 0 ? id : null;
  } catch (error) {
    console.warn("[lastViewedStore] load failed:", error);
    return null;
  }
}

export async function saveLastViewedReportId(reportId: string): Promise<void> {
  try {
    await store.setItem(STORAGE_KEY, reportId);
  } catch (error) {
    console.warn("[lastViewedStore] save failed:", error);
  }
}
