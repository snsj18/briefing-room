"use client";

import Link from "next/link";
import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { UserPlus, TrendingUp } from "lucide-react";
import { ensureOwnProfile } from "@/lib/access/roles";
import { safeNextPath } from "@/lib/auth/safeNextPath";
import { describeSupabaseAuthError } from "@/lib/supabase/authErrors";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
  pingSupabaseAuth,
} from "@/lib/supabase/client";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = useMemo(
    () => safeNextPath(searchParams.get("next")),
    [searchParams]
  );
  const nextQuery =
    nextPath !== "/" ? `?next=${encodeURIComponent(nextPath)}` : "";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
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
    setInfo(null);

    if (password !== passwordConfirm) {
      setError("비밀번호와 비밀번호 확인이 일치하지 않습니다.");
      return;
    }

    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setError("Supabase 환경 변수가 설정되지 않았습니다.");
      return;
    }

    setLoading(true);
    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            name: name.trim(),
          },
        },
      });

      if (signUpError) {
        setError(describeSupabaseAuthError(signUpError));
        setServerDown(
          /failed to fetch|network/i.test(signUpError.message || "")
        );
        return;
      }

      if (data.user) {
        await ensureOwnProfile(supabase, data.user);
      }

      if (!data.session) {
        setInfo(
          "가입 요청이 완료되었습니다. 이메일 인증이 켜져 있다면 메일함을 확인한 뒤 로그인하세요. 로그인하면 role 테이블에 대기 행이 만들어집니다."
        );
        return;
      }

      router.push("/pending");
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
              Create account
            </p>
          </div>
        </Link>

        <h1 className="text-xl font-semibold tracking-tight">회원가입</h1>
        <p className="mt-1 text-sm text-zinc-500">
          이름, 이메일, 비밀번호를 입력하세요. 가입 후 관리자 승인이 있어야
          Claude 분석을 호출할 수 있습니다. 데모 열람은 가입 없이도 가능합니다.
        </p>

        {!configured && (
          <p className="mt-4 rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
            Supabase 키가 없어 회원가입 API를 호출할 수 없습니다. `.env.local`을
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
            에서 Resume project를 누른 뒤 1~2분 기다려 주세요. 확인창의 「data
            will be restored…」는 에러가 아니라 복구 안내입니다.
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <label className="block">
            <span className="mb-1 block text-[11px] text-zinc-500">이름</span>
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/50 focus:outline-none"
              placeholder="홍길동"
            />
          </label>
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
              autoComplete="new-password"
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/50 focus:outline-none"
              placeholder="6자 이상"
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] text-zinc-500">
              비밀번호 확인
            </span>
            <input
              type="password"
              required
              autoComplete="new-password"
              minLength={6}
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-emerald-500/50 focus:outline-none"
              placeholder="비밀번호 재입력"
            />
          </label>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {error}
            </p>
          )}
          {info && (
            <p className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !configured}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-500 px-3 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <UserPlus className="h-4 w-4" />
            {loading ? "가입 중…" : "회원가입"}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-zinc-500">
          이미 계정이 있나요?{" "}
          <Link
            href={`/login${nextQuery}`}
            className="text-emerald-400 hover:underline"
          >
            로그인
          </Link>
          {" · "}
          <Link href={nextPath} className="text-zinc-400 hover:underline">
            가입 없이 계속
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-sm text-zinc-500">
          회원가입 화면 불러오는 중…
        </div>
      }
    >
      <SignupForm />
    </Suspense>
  );
}
