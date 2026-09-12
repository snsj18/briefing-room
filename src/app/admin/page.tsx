"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShieldCheck, TrendingUp } from "lucide-react";
import { useAccess } from "@/hooks/useAccess";
import { loadAllRoles, setRoleApprove } from "@/lib/access/roles";
import type { AccessProfile } from "@/lib/access/types";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export default function AdminPage() {
  const router = useRouter();
  const { authReady, isAdmin, user, accessError } = useAccess();
  const [rows, setRows] = useState<AccessProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady) return;
    if (!isAdmin) {
      router.replace("/");
    }
  }, [authReady, isAdmin, router]);

  const reload = useCallback(async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setLoading(true);
    const { rows: list, error: loadError } = await loadAllRoles(supabase);
    setRows(list);
    setError(loadError);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (isAdmin) void reload();
  }, [isAdmin, reload]);

  const setApproved = async (targetId: string, shouldApprove: boolean) => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    setBusyId(targetId);
    const updateError = await setRoleApprove(supabase, targetId, shouldApprove);
    setBusyId(null);
    if (updateError) {
      setError(updateError);
      return;
    }
    await reload();
  };

  const pending = rows.filter((row) => row.role !== "admin" && !row.approve);
  const approved = rows.filter((row) => row.role !== "admin" && row.approve);
  const admins = rows.filter((row) => row.role === "admin");

  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-10 text-zinc-100">
      <div className="mx-auto w-full max-w-3xl">
        <Link href="/" className="mb-6 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-500/15 ring-1 ring-emerald-500/30">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-semibold">BriefingRoom</p>
            <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
              Admin
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-400" />
          <h1 className="text-xl font-semibold tracking-tight">사용자 승인</h1>
        </div>
        <p className="mt-2 text-sm text-zinc-500">
          앱은 <span className="font-mono text-zinc-300">public.role</span> 만
          봅니다. Table Editor에서 <span className="font-mono">user_no</span>에
          로그인 UUID를 넣고, <span className="font-mono">role=admin</span> 또는{" "}
          <span className="font-mono">approve=true</span> 로 두면 됩니다.
        </p>

        {isAdmin && user?.id && (
          <p className="mt-3 rounded-lg border border-zinc-800 bg-zinc-900/60 px-3 py-2 font-mono text-[11px] text-zinc-400">
            지금 로그인 UUID: {user.id}
          </p>
        )}

        {!authReady || !isAdmin ? (
          <p className="mt-6 text-sm text-zinc-500">권한 확인 중…</p>
        ) : (
          <div className="mt-6 space-y-6">
            {(error || accessError) && (
              <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                {error || accessError}
                <span className="mt-1 block text-xs text-red-300/80">
                  Table Editor → role 테이블 → RLS를 끄면 앱이 행을 읽을 수
                  있습니다.
                </span>
              </p>
            )}
            <UserTable
              title="승인 대기"
              empty="대기 중인 회원이 없습니다."
              rows={pending}
              loading={loading}
              busyId={busyId}
              actionLabel="승인"
              onAction={(userNo) => void setApproved(userNo, true)}
            />
            <UserTable
              title="승인된 회원"
              empty="승인된 회원이 없습니다."
              rows={approved}
              loading={loading}
              busyId={busyId}
              actionLabel="승인 취소"
              actionTone="danger"
              onAction={(userNo) => void setApproved(userNo, false)}
            />
            <UserTable
              title="관리자"
              empty="관리자가 없습니다."
              rows={admins}
              loading={loading}
              busyId={null}
            />
          </div>
        )}

        <p className="mt-8 text-center text-xs text-zinc-600">
          <Link href="/" className="hover:text-zinc-400">
            대시보드
          </Link>
          {" · "}
          <Link href="/account" className="hover:text-zinc-400">
            계정
          </Link>
        </p>
      </div>
    </div>
  );
}

function UserTable({
  title,
  empty,
  rows,
  loading,
  busyId,
  actionLabel,
  actionTone,
  onAction,
}: {
  title: string;
  empty: string;
  rows: AccessProfile[];
  loading: boolean;
  busyId: string | null;
  actionLabel?: string;
  actionTone?: "danger";
  onAction?: (id: string) => void;
}) {
  return (
    <section className="rounded-2xl border border-zinc-800 bg-zinc-900/40">
      <div className="flex items-center justify-between border-b border-zinc-800 px-4 py-3">
        <h2 className="text-sm font-medium text-zinc-200">{title}</h2>
        <span className="text-[11px] text-zinc-500">{rows.length}명</span>
      </div>
      {loading && rows.length === 0 ? (
        <p className="px-4 py-6 text-sm text-zinc-500">불러오는 중…</p>
      ) : rows.length === 0 ? (
        <p className="px-4 py-6 text-sm text-zinc-600">{empty}</p>
      ) : (
        <ul className="divide-y divide-zinc-800/80">
          {rows.map((row) => (
            <li
              key={row.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
            >
              <div className="min-w-0">
                <p className="truncate text-sm text-zinc-100">
                  {row.email || row.userNo || row.id}
                </p>
                <p className="truncate font-mono text-[11px] text-zinc-500">
                  {row.userNo} · {row.role}
                  {row.approve ? " · approve" : ""}
                </p>
              </div>
              {onAction && actionLabel && row.userNo && (
                <button
                  type="button"
                  disabled={busyId === row.userNo}
                  onClick={() => onAction(row.userNo)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition disabled:opacity-50 ${
                    actionTone === "danger"
                      ? "border border-zinc-700 text-zinc-300 hover:bg-zinc-800"
                      : "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                  }`}
                >
                  {busyId === row.userNo ? "처리 중…" : actionLabel}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
