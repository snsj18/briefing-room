"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { LogIn, LogOut, Settings, UserRound } from "lucide-react";
import {
  getSupabaseBrowserClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";

export default function AuthStatus() {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setReady(true);
      return;
    }

    let mounted = true;
    supabase.auth.getUser().then(({ data }) => {
      if (mounted) {
        setUser(data.user);
        setReady(true);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleLogout = async () => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) return;
    await supabase.auth.signOut();
    setUser(null);
  };

  // Always reserve the same shell height so SSR/client trees match.
  if (!ready) {
    return (
      <div className="space-y-2" aria-hidden>
        <div className="h-[52px] animate-pulse rounded-lg border border-zinc-800 bg-zinc-900/60" />
        <div className="flex gap-1.5">
          <div className="h-8 flex-1 animate-pulse rounded-lg bg-zinc-900/80" />
          <div className="h-8 flex-1 animate-pulse rounded-lg bg-zinc-900/80" />
        </div>
      </div>
    );
  }

  if (!isSupabaseConfigured()) {
    return (
      <p className="text-[10px] leading-relaxed text-zinc-600">
        Supabase 미설정 · 로그인 선택 사항
      </p>
    );
  }

  if (user) {
    const displayName =
      (user.user_metadata?.name as string | undefined)?.trim() ||
      user.email ||
      "회원";

    return (
      <div className="space-y-2">
        <Link
          href="/account"
          className="flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900/60 px-2.5 py-2 transition hover:border-zinc-700 hover:bg-zinc-900"
        >
          <UserRound className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-zinc-200">
              {displayName}
            </p>
            {user.email && (
              <p className="truncate text-[10px] text-zinc-500">{user.email}</p>
            )}
          </div>
        </Link>
        <div className="flex gap-1.5">
          <Link
            href="/account"
            className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-zinc-700 px-2 py-1.5 text-[11px] text-zinc-400 transition hover:border-zinc-600 hover:text-zinc-200"
          >
            <Settings className="h-3 w-3" />
            회원정보
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-zinc-700 px-2 py-1.5 text-[11px] text-zinc-400 transition hover:border-zinc-600 hover:text-zinc-200"
          >
            <LogOut className="h-3 w-3" />
            로그아웃
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex gap-1.5">
      <Link
        href="/login"
        className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-[11px] text-zinc-300 transition hover:border-zinc-600 hover:text-zinc-100"
      >
        <LogIn className="h-3 w-3" />
        로그인
      </Link>
      <Link
        href="/signup"
        className="flex flex-1 items-center justify-center rounded-lg bg-zinc-800 px-2 py-1.5 text-[11px] text-zinc-200 transition hover:bg-zinc-700"
      >
        회원가입
      </Link>
    </div>
  );
}
