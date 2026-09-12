"use client";

import { useEffect, useState } from "react";
import { StickyNote, Pencil, Trash2, X, Check } from "lucide-react";
import type { AnalysisMemo } from "@/types/memo";
import { deleteMemo, loadMemo, saveMemo } from "@/lib/memoStore";
import { formatDateTime } from "@/lib/utils";

interface AnalysisMemoCardProps {
  reportId: string;
  targetName: string;
}

/**
 * Personal memo for a single analysis report.
 * Must render exactly once per Dashboard — do not map over timeline/evidence.
 */
export default function AnalysisMemoCard({
  reportId,
  targetName,
}: AnalysisMemoCardProps) {
  const [memo, setMemo] = useState<AnalysisMemo | null>(null);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setReady(false);
    setEditing(false);
    setMemo(null);
    setDraft("");

    loadMemo(reportId).then((saved) => {
      if (cancelled) return;
      setMemo(saved);
      setDraft(saved?.content ?? "");
      setReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, [reportId]);

  const openEditor = () => {
    setDraft(memo?.content ?? "");
    setEditing(true);
  };

  const cancelEdit = () => {
    setDraft(memo?.content ?? "");
    setEditing(false);
  };

  const handleSave = async () => {
    const content = draft.trim();
    if (!content) return;

    setSaving(true);
    const now = new Date().toISOString();
    const next: AnalysisMemo = {
      id: memo?.id ?? `memo-${reportId}`,
      reportId,
      targetName,
      content,
      createdAt: memo?.createdAt ?? now,
      updatedAt: now,
    };
    await saveMemo(next);
    setMemo(next);
    setEditing(false);
    setSaving(false);
  };

  const handleDelete = async () => {
    if (!memo) return;
    const ok = window.confirm("이 분석에 붙은 메모를 삭제할까요?");
    if (!ok) return;
    await deleteMemo(reportId);
    setMemo(null);
    setDraft("");
    setEditing(false);
  };

  if (!ready) {
    return (
      <div
        className="h-16 animate-pulse rounded-xl border border-zinc-800 bg-zinc-900/40"
        aria-hidden
      />
    );
  }

  return (
    <section
      aria-label="내 메모"
      className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <StickyNote className="h-4 w-4 text-amber-400" aria-hidden />
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
              내 메모
            </p>
            <p className="text-xs text-zinc-600">이 기기에만 저장 · 비공개</p>
          </div>
        </div>

        {!editing && (
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={openEditor}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 transition hover:bg-amber-500/20"
            >
              {memo ? (
                <>
                  <Pencil className="h-3.5 w-3.5" />
                  메모 수정
                </>
              ) : (
                <>
                  <StickyNote className="h-3.5 w-3.5" />
                  메모하기
                </>
              )}
            </button>
            {memo && (
              <button
                type="button"
                onClick={handleDelete}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-500 transition hover:border-red-500/40 hover:text-red-400"
                aria-label="메모 삭제"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>

      {editing ? (
        <div className="space-y-3">
          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={4}
            placeholder={`${targetName}에 대한 투자 메모를 남겨보세요. 예: 분할매수 기준, 손절 라인…`}
            className="w-full resize-y rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm leading-relaxed text-zinc-200 placeholder:text-zinc-600 focus:border-amber-500/50 focus:outline-none"
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={cancelEdit}
              disabled={saving}
              className="inline-flex items-center gap-1 rounded-lg border border-zinc-700 px-3 py-1.5 text-xs text-zinc-400 transition hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
              취소
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || !draft.trim()}
              className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Check className="h-3.5 w-3.5" />
              {saving ? "저장 중…" : "저장"}
            </button>
          </div>
        </div>
      ) : memo ? (
        <div>
          <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-300">
            {memo.content}
          </p>
          <p className="mt-2 text-[10px] text-zinc-600">
            마지막 수정 {formatDateTime(memo.updatedAt)}
          </p>
        </div>
      ) : (
        <p className="text-sm leading-relaxed text-zinc-600">
          아직 메모가 없습니다. 오른쪽 위 「메모하기」로 이 분석에 대한 생각을
          남겨보세요.
        </p>
      )}
    </section>
  );
}
