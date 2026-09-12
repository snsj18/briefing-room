/** Map GoTrue / network errors to a short Korean message. */
export function describeSupabaseAuthError(
  error: { message?: string } | null | undefined,
  fallback = "요청에 실패했습니다."
): string {
  const message = error?.message?.trim() || "";
  const lower = message.toLowerCase();

  if (
    !message ||
    lower === "failed to fetch" ||
    lower.includes("networkerror") ||
    lower.includes("load failed") ||
    lower.includes("network request failed")
  ) {
    return "로그인 서버에 연결할 수 없습니다. Supabase 프로젝트가 일시정지·삭제됐을 수 있습니다. 대시보드에서 Resume project를 확인한 뒤 1~2분 후 다시 시도하세요.";
  }

  if (lower.includes("user already registered")) {
    return "이미 가입된 이메일입니다. 로그인해 주세요.";
  }

  if (lower.includes("email not confirmed")) {
    return "이메일 인증이 완료되지 않았습니다. 메일함을 확인해 주세요.";
  }

  if (lower.includes("invalid login credentials")) {
    return "이메일 또는 비밀번호가 올바르지 않습니다.";
  }

  if (lower.includes("signup is disabled")) {
    return "이 프로젝트는 신규 회원가입이 꺼져 있습니다. Supabase Auth 설정을 확인하세요.";
  }

  return message || fallback;
}
