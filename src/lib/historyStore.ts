import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  where,
  limit,
} from "firebase/firestore";
import { onAuthStateChanged, signInAnonymously, type User } from "firebase/auth";
import { auth, db, isFirebaseConfigured } from "@/lib/firebase";
import type { AnalysisReport, HistoryItem } from "@/types/analysis";

const ANALYSES = "analyses";

function waitForUser(): Promise<User | null> {
  return new Promise((resolve) => {
    const unsub = onAuthStateChanged(auth, (user) => {
      unsub();
      resolve(user);
    });
  });
}

export async function ensureAnonymousUser(): Promise<User | null> {
  if (!isFirebaseConfigured()) return null;
  try {
    const existing = auth.currentUser ?? (await waitForUser());
    if (existing) return existing;
    const cred = await signInAnonymously(auth);
    return cred.user;
  } catch (error) {
    console.warn("[firebase] anonymous auth failed:", error);
    return null;
  }
}

export async function saveAnalysisReport(
  report: AnalysisReport
): Promise<boolean> {
  if (!isFirebaseConfigured()) return false;
  const user = await ensureAnonymousUser();
  if (!user) return false;

  try {
    await setDoc(doc(db, ANALYSES, report.id), {
      ...report,
      uid: user.uid,
      updatedAt: new Date().toISOString(),
    });
    return true;
  } catch (error) {
    console.warn("[firebase] saveAnalysisReport failed:", error);
    return false;
  }
}

export async function loadAnalysisHistory(): Promise<{
  history: HistoryItem[];
  reports: Record<string, AnalysisReport>;
} | null> {
  if (!isFirebaseConfigured()) return null;
  const user = await ensureAnonymousUser();
  if (!user) return null;

  try {
    const q = query(
      collection(db, ANALYSES),
      where("uid", "==", user.uid),
      limit(50)
    );
    const snap = await getDocs(q);
    const history: HistoryItem[] = [];
    const reports: Record<string, AnalysisReport> = {};

    snap.forEach((d) => {
      const data = d.data() as AnalysisReport & { uid?: string };
      const { uid: _ignored, ...rest } = data;
      void _ignored;
      const report = rest as AnalysisReport;
      reports[report.id] = report;
      history.push({
        id: report.id,
        type: report.type,
        targetName: report.targetName,
        signal: report.signal,
        momentumScore: report.momentumScore,
        createdAt: report.createdAt,
      });
    });

    history.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return { history, reports };
  } catch (error) {
    console.warn("[firebase] loadAnalysisHistory failed:", error);
    return null;
  }
}
