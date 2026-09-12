import { NextResponse } from "next/server";
import { canUseClaude, type AccessProfile } from "@/lib/access/types";
import { ensureOwnProfile } from "@/lib/access/roles";
import { getRequestUser } from "@/lib/supabase/server";
import type { User } from "@supabase/supabase-js";

export async function requireApprovedUser(request: Request): Promise<
  | { ok: true; user: User; profile: AccessProfile }
  | { ok: false; response: NextResponse }
> {
  const ctx = await getRequestUser(request);
  if (!ctx) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "로그인이 필요합니다." },
        { status: 401 }
      ),
    };
  }

  const profile = await ensureOwnProfile(ctx.client, ctx.user);
  if (!canUseClaude(profile) || !profile) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          error:
            "관리자 승인 후에만 Claude 분석을 사용할 수 있습니다. 승인 대기 페이지에서 상태를 확인하세요.",
          code: "PENDING_APPROVAL",
        },
        { status: 403 }
      ),
    };
  }

  return { ok: true, user: ctx.user, profile };
}
