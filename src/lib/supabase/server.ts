import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";

export function getAdminEmail(): string {
  return process.env.ADMIN_EMAIL?.trim().toLowerCase() || "";
}

export function isAdminEmail(email: string | undefined | null): boolean {
  const admin = getAdminEmail();
  if (!admin || !email) return false;
  return email.trim().toLowerCase() === admin;
}

export function getSupabaseAnonEnv(): { url: string; anon: string } | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !anon) return null;
  return { url, anon };
}

export function getBearerToken(request: Request): string {
  const header = request.headers.get("authorization") || "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}

export function userClientFromToken(token: string): SupabaseClient | null {
  const env = getSupabaseAnonEnv();
  if (!env || !token) return null;
  return createClient(env.url, env.anon, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
}

export async function getRequestUser(
  request: Request
): Promise<{ user: User; token: string; client: SupabaseClient } | null> {
  const env = getSupabaseAnonEnv();
  const token = getBearerToken(request);
  if (!env || !token) return null;

  const authClient = createClient(env.url, env.anon, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await authClient.auth.getUser(token);
  if (error || !data.user) return null;

  const client = userClientFromToken(token);
  if (!client) return null;
  return { user: data.user, token, client };
}

/** Server-only. Never import this module from client components. */
export function getServiceClient(): SupabaseClient | null {
  const env = getSupabaseAnonEnv();
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!env || !service) return null;
  return createClient(env.url, service, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
