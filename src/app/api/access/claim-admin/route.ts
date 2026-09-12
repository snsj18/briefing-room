import { NextResponse } from "next/server";
import { getRequestUser, getServiceClient, isAdminEmail } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const ctx = await getRequestUser(request);
  if (!ctx) {
    return NextResponse.json(
      { error: "로그인이 필요합니다." },
      { status: 401 }
    );
  }

  if (!isAdminEmail(ctx.user.email)) {
    return NextResponse.json(
      {
        error:
          "ADMIN_EMAIL과 같은 계정만 관리자 역할을 받을 수 있습니다. 대시보드 SQL로 role='admin'을 지정하세요.",
      },
      { status: 403 }
    );
  }

  const service = getServiceClient();
  if (!service) {
    return NextResponse.json(
      {
        error:
          "SUPABASE_SERVICE_ROLE_KEY가 없어 자동 승격할 수 없습니다. SQL Editor에서 public.role 의 role을 admin으로 바꾸세요.",
        code: "MISSING_SERVICE_ROLE",
      },
      { status: 503 }
    );
  }

  const { error } = await service
    .from("role")
    .update({
      role: "admin",
      approve: true,
    })
    .eq("user_no", ctx.user.id);

  if (error) {
    return NextResponse.json(
      { error: error.message || "관리자 역할 저장에 실패했습니다." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, role: "admin" });
}
