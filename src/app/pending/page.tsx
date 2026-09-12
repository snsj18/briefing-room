"use client";

import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { useAccess } from "@/hooks/useAccess";

export default function PendingPage() {
  const { authReady, isLoggedIn, approved, profile, user, accessError } =
    useAccess();

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 text-zinc-100">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 shadow-xl">
        <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/15 ring-1 ring-amber-500/30">
          <ShieldAlert className="h-5 w-5 text-amber-300" />
        </div>
        <h1 className="text-xl font-semibold tracking-tight">승인 대기 중</h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          회원가입은 완료됐습니다. Claude는{" "}
          <span className="font-mono text-zinc-200">public.role</span> 에서
          이 계정의 <span className="font-mono">approve=true</span> 또는{" "}
          <span className="font-mono">role=admin</span> 일 때만 호출됩니다.
        </p>

        {!authReady ? (
          <p className="mt-4 text-sm text-zinc-500">상태 확인 중…</p>
        ) : !isLoggedIn ? (
          <p className="mt-4 text-sm text-zinc-500">
            로그인되어 있지 않습니다.{" "}
            <Link href="/login?next=%2Fpending" className="text-emerald-400 hover:underline">
              로그인
            </Link>
          </p>
        ) : approved ? (
          <p className="mt-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-sm text-emerald-200">
            승인이 완료됐습니다. 이제 Claude 분석을 사용할 수 있습니다.
          </p>
        ) : (
          <div className="mt-4 space-y-2 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-sm text-amber-200">
            <p>
              role <span className="font-mono">{profile?.role ?? "(행 없음)"}</span>
              {" · "}
              approve{" "}
              <span className="font-mono">
                {profile ? String(profile.approve) : "(행 없음)"}
              </span>
            </p>
            {user?.id && (
              <p className="break-all font-mono text-[11px] text-amber-200/80">
                user_no에 넣을 UUID: {user.id}
              </p>
            )}
            {accessError && (
              <p className="text-xs text-red-300">{accessError}</p>
            )}
            <p className="text-amber-200/80">
              Table Editor에서 이 UUID를 user_no에 넣고 approve를 true로 저장한 뒤
              새로고침하세요. 행이 안 보이면 그 테이블 RLS를 끄세요.
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-col gap-2">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg bg-emerald-500 px-3 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400"
          >
            데모 대시보드로 돌아가기
          </Link>
          <Link
            href="/admin"
            className="inline-flex items-center justify-center rounded-lg border border-zinc-700 px-3 py-2.5 text-sm text-zinc-300 transition hover:bg-zinc-800"
          >
            승인 목록
          </Link>
        </div>
      </div>
    </div>
  );
}
