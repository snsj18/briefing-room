"use client";

import Link from "next/link";

interface AuthRequiredModalProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  description: string;
  /** Path to return to after login (passed as ?next=) */
  nextPath?: string;
}

export default function AuthRequiredModal({
  open,
  onClose,
  title = "로그인이 필요합니다",
  description,
  nextPath,
}: AuthRequiredModalProps) {
  if (!open) return null;

  const nextQuery =
    nextPath && nextPath !== "/"
      ? `?next=${encodeURIComponent(nextPath)}`
      : "";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-required-title"
    >
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="닫기"
        onClick={onClose}
      />
      <div className="relative w-full max-w-sm rounded-2xl border border-zinc-700 bg-zinc-900 p-5 shadow-2xl">
        <h3
          id="auth-required-title"
          className="text-sm font-semibold text-zinc-50"
        >
          {title}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          {description}
        </p>
        <div className="mt-4 flex flex-col gap-2">
          <Link
            href={`/login${nextQuery}`}
            className="inline-flex items-center justify-center rounded-lg bg-emerald-500 px-3 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
          >
            로그인
          </Link>
          <Link
            href={`/signup${nextQuery}`}
            className="inline-flex items-center justify-center rounded-lg border border-zinc-600 bg-zinc-800 px-3 py-2 text-sm font-medium text-zinc-100 transition hover:bg-zinc-700"
          >
            회원가입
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
