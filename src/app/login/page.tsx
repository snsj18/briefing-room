"use client";

import Link from "next/link";
import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LogIn, TrendingUp } from "lucide-react";
import { ensureOwnProfile } from "@/lib/access/roles";
import { pathAfterAuth } from "@/lib/access/types";
import { safeNextPath } from "@/lib/auth/safeNextPath";
import { describeSupabaseAuthError } from "@/lib/supabase/authErrors";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
  pingSupabaseAuth,
} from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = useMemo(
    () => safeNextPath(searchParams.get("next")),
    [searchParams]
  );
  const nextQuery =
    nextPath !== "/" ? `?next=${encodeURIComponent(nextPath)}` : "";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [serverDown, setServerDown] = useState(false);

  const configured = isSupabaseConfigured();

  useEffect(() => {
    if (!configured) return;
    let cancelled = false;
    pingSupabaseAuth().then((ok) => {
      if (!cancelled) setServerDown(!ok);
    });
    return () => {
      cancelled = true;
    };
  }, [configured]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase 환경 변수가 설정되지 않았습니다.");
      return;
    }

    setLoading(true);
    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        setError(describeSupabaseAuthError(signInError));
        setServerDown(
          /failed to fetch|network/i.test(signInError.message || "")
        );
        return;
      }

      const { data: userData } = await supabase.auth.getUser();
      const profile = userData.user
        ? await ensureOwnProfile(supabase, userData.user)
        : null;
      router.push(pathAfterAuth(profile, nextPath));
      router.refresh();
    } catch (caught) {
      const message =
        caught instanceof Error ? caught.message : "Failed to fetch";
      setError(describeSupabaseAuthError({ message }));
      setServerDown(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 text-zinc-100">
      <div className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 shadow-xl">
        <Link href="/" className="mb-6 flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-md bg-emerald-500/15 ring-1 ring-emerald-500/30">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <p className="text-sm font-semibold">BriefingRoom</p>
            <p className="text-[10px] uppercase tracking-[0.14em] text-zinc-500">
              Sign in
            </p>
          </div>
        </Link>

        <h1 className="text-xl font-semibold tracking-tight">로그인</h1>
        <p className="mt-1 text-sm text-zinc-500">
          이메일과 비밀번호로 로그인하세요. 데모 열람은 로그인 없이도 가능합니다.
          Claude 분석은 관리자가 승인한 계정만 호출할 수 있습니다.
        </p>

        {!configured && (
          <p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
            Supabase 키가 없어 로그인 API를 호출할 수 없습니다. `.env.local`을
            확인하세요.
          </p>
        )}
        {configured && serverDown && (
          <p className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
            로그인 서버가 꺼져 있습니다.{" "}
            <a
              href="https://supabase.com/dashboard"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-red-400/60 hover:text-red-200"
            >
              Supabase 대시보드
            </a>
            에서 Resume project를 누른 뒤 1~2분 기다려 주세요.
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <label className="block">
            <span className="mb-1 block text-[11px] text-zinc-500">이메일</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/50 focus:outline-none"
              placeholder="you@example.com"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] text-zinc-500">
              비밀번호
            </span>
            <input
              type="password"
              required
              autoComplete="current-password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/50 focus:outline-none"
              placeholder="••••••••"
            />
          </label>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </p>
          )}

          <div className="space-y-2 pt-1">
            <button
              type="submit"
              disabled={loading || !configured}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-3 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <LogIn className="h-4 w-4" />
              {loading ? "로그인 중…" : "로그인"}
            </button>
            <Link
              href={nextPath}
              className="flex w-full items-center justify-center rounded-lg border border-zinc-700 bg-zinc-800/70 px-3 py-2.5 text-sm font-medium text-zinc-300 transition hover:border-zinc-600 hover:bg-zinc-800 hover:text-zinc-100"
            >
              로그인 없이 계속
            </Link>
          </div>
        </form>

        <p className="mt-4 text-center text-xs text-zinc-500">
          계정이 없나요?{" "}
          <Link
            href={`/signup${nextQuery}`}
            className="text-emerald-400 hover:underline"
          >
            회원가입
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-sm text-zinc-500">
          로그인 화면 불러오는 중…
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
