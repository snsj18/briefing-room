"use client";

import Link from "next/link";

interface ApprovalRequiredModalProps {
  open: boolean;
  onClose: () => void;
}

export default function ApprovalRequiredModal({
  open,
  onClose,
}: ApprovalRequiredModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="approval-required-title"
    >
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="닫기"
        onClick={onClose}
      />
      <div className="relative w-full max-w-sm rounded-2xl border border-zinc-700 bg-zinc-900 p-5 shadow-2xl">
        <h3
          id="approval-required-title"
          className="text-sm font-semibold text-zinc-50"
        >
          관리자 승인이 필요합니다
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          회원가입만으로는 Claude API를 호출할 수 없습니다. 관리자가 이 계정을
          승인한 뒤에 「새로 분석하기」를 사용할 수 있습니다.
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <Link
            href="/pending"
            className="inline-flex items-center justify-center rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
          >
            승인 상태 보기
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 text-xs text-zinc-500 transition hover:text-zinc-300"
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
