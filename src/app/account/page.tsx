"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { Trash2, TrendingUp, UserRound } from "lucide-react";
import { useAccess } from "@/hooks/useAccess";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState("");

  const configured = isSupabaseConfigured();

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setReady(true);
      return;
    }

    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setName(
        (data.user?.user_metadata?.name as string | undefined)?.trim() || ""
      );
      setReady(true);
    });
  }, []);

  const handleUpdateProfile = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;

    const trimmed = name.trim();
    if (!trimmed) {
      setError("이름을 입력해주세요.");
      return;
    }

    setSavingProfile(true);
    const { data, error: updateError } = await supabase.auth.updateUser({
      data: { name: trimmed },
    });
    setSavingProfile(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setUser(data.user);
    setMessage("회원 정보가 저장되었습니다.");
  };

  const handleUpdatePassword = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);

    if (password.length < 6) {
      setError("비밀번호는 6자 이상이어야 합니다.");
      return;
    }
    if (password !== passwordConfirm) {
      setError("비밀번호와 비밀번호 확인이 일치하지 않습니다.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;

    setSavingPassword(true);
    const { error: updateError } = await supabase.auth.updateUser({
      password,
    });
    setSavingPassword(false);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setPassword("");
    setPasswordConfirm("");
    setMessage("비밀번호가 변경되었습니다.");
  };

  const handleDeleteAccount = async () => {
    setError(null);
    setMessage(null);

    if (confirmDelete !== "탈퇴") {
      setError('탈퇴를 진행하려면 아래에 "탈퇴"를 정확히 입력하세요.');
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase || !user) return;

    const ok = window.confirm(
      "정말 탈퇴하시겠습니까? 계정은 삭제되며 복구할 수 없습니다."
    );
    if (!ok) return;

    setDeleting(true);
    const { error: rpcError } = await supabase.rpc("delete_own_account");
    if (rpcError) {
      setDeleting(false);
      setError(rpcError.message);
      return;
    }

    await supabase.auth.signOut();
    setDeleting(false);
    router.push("/");
    router.refresh();
  };

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-zinc-500">
        불러오는 중…
      </div>
    );
  }

  if (!configured) {
    return (
      <CenteredShell>
        <p className="text-sm text-amber-300">
          Supabase가 설정되지 않아 회원 기능을 사용할 수 없습니다.
        </p>
        <Link href="/" className="mt-4 text-sm text-zinc-400 hover:underline">
          홈으로
        </Link>
      </CenteredShell>
    );
  }

  if (!user) {
    return (
      <CenteredShell>
        <p className="text-sm text-zinc-300">로그인이 필요합니다.</p>
        <div className="mt-4 flex gap-3 text-sm">
          <Link href="/login" className="text-emerald-400 hover:underline">
            로그인
          </Link>
          <Link href="/" className="text-zinc-400 hover:underline">
            홈으로
          </Link>
        </div>
      </CenteredShell>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-950 px-4 py-10 text-zinc-100">
      <div className="mx-auto w-full max-w-lg space-y-5">
        <Link href="/" className="inline-flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-500/15 ring-1 ring-emerald-500/30">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-semibold">BriefingRoom</p>
            <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
              Account
            </p>
          </div>
        </Link>

        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
          <div className="mb-5 flex items-center gap-2">
            <UserRound className="h-5 w-5 text-emerald-400" />
            <h1 className="text-xl font-semibold tracking-tight">회원 정보</h1>
          </div>

          <p className="mb-4 text-xs text-zinc-500">
            이메일: <span className="text-zinc-300">{user.email}</span>
          </p>
          <AccessRoleNote />

          {message && (
            <p className="mb-3 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              {message}
            </p>
          )}
          {error && (
            <p className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </p>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-[11px] text-zinc-500">이름</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm focus:border-emerald-500/50 focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:opacity-40"
            >
              {savingProfile ? "저장 중…" : "이름 저장"}
            </button>
          </form>

          <hr className="my-6 border-zinc-800" />

          <h2 className="mb-3 text-sm font-semibold text-zinc-200">
            비밀번호 변경
          </h2>
          <form onSubmit={handleUpdatePassword} className="space-y-3">
            <label className="block">
              <span className="mb-1 block text-[11px] text-zinc-500">
                새 비밀번호
              </span>
              <input
                type="password"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm focus:border-emerald-500/50 focus:outline-none"
                placeholder="6자 이상"
              />
            </label>
            <label className="block">
              <span className="mb-1 block text-[11px] text-zinc-500">
                새 비밀번호 확인
              </span>
              <input
                type="password"
                minLength={6}
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm focus:border-emerald-500/50 focus:outline-none"
              />
            </label>
            <button
              type="submit"
              disabled={savingPassword || !password}
              className="rounded-lg border border-zinc-600 bg-zinc-800 px-4 py-2 text-sm font-medium text-zinc-100 transition hover:bg-zinc-700 disabled:opacity-40"
            >
              {savingPassword ? "변경 중…" : "비밀번호 변경"}
            </button>
          </form>
        </div>

        <div className="rounded-2xl border border-red-500/25 bg-zinc-900/50 p-6">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-red-300">
            <Trash2 className="h-4 w-4" />
            회원 탈퇴
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-zinc-500">
            탈퇴 시 계정 정보가 삭제되며 복구할 수 없습니다. 진행하려면 아래
            입력란에 <span className="text-red-300">탈퇴</span> 를 입력하세요.
          </p>
          <input
            type="text"
            value={confirmDelete}
            onChange={(e) => setConfirmDelete(e.target.value)}
            placeholder='여기에 "탈퇴" 입력'
            className="mt-3 w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm focus:border-red-500/50 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleDeleteAccount}
            disabled={deleting || confirmDelete !== "탈퇴"}
            className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {deleting ? "탈퇴 처리 중…" : "회원 탈퇴"}
          </button>
        </div>

        <p className="text-center text-xs text-zinc-600">
          <Link href="/" className="hover:text-zinc-400 hover:underline">
            홈으로 돌아가기
          </Link>
        </p>
      </div>
    </div>
  );
}

function AccessRoleNote() {
  const { profile, pending, isAdmin, approved: claudeApproved, authReady } =
    useAccess();
  if (!authReady) return null;

  return (
    <p className="mb-4 text-xs text-zinc-500">
      역할:{" "}
      <span className="font-mono text-zinc-300">{profile?.role ?? "member"}</span>
      {isAdmin ? (
        <>
          {" · "}
          <Link href="/admin" className="text-emerald-400 hover:underline">
            사용자 승인
          </Link>
        </>
      ) : pending ? (
        <>
          {" · "}
          승인 대기 · Claude 사용 불가 ·{" "}
          <Link href="/pending" className="text-amber-300 hover:underline">
            상태 보기
          </Link>
        </>
      ) : claudeApproved ? (
        " · Claude 사용 가능"
      ) : null}
    </p>
  );
}

function CenteredShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4 text-zinc-100">
      {children}
    </div>
  );
}
