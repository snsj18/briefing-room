"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { canUseClaude, type AccessProfile } from "@/lib/access/types";
import { findRoleForUser } from "@/lib/access/roles";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

export function useAccess() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<AccessProfile | null>(null);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setAuthReady(true);
      return;
    }

    let mounted = true;

    async function hydrate(nextUser: User | null) {
      if (!mounted) return;
      setUser(nextUser);
      if (!nextUser || !supabase) {
        setProfile(null);
        setAccessError(null);
        setAuthReady(true);
        return;
      }
      const { profile: row, error } = await findRoleForUser(supabase, nextUser);
      if (!mounted) return;
      setProfile(row);
      setAccessError(error);
      setAuthReady(true);
    }

    supabase.auth.getUser().then(({ data }) => {
      void hydrate(data.user);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void hydrate(session?.user ?? null);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return {
    user,
    profile,
    accessError,
    authReady,
    isLoggedIn: Boolean(user),
    approved: canUseClaude(profile),
    isAdmin: Boolean(profile?.isAdmin),
    pending: Boolean(user && !canUseClaude(profile)),
  };
}
