import type { User, SupabaseClient } from "@supabase/supabase-js";
import type { AccessProfile, AppRole } from "@/lib/access/types";

type RoleRow = {
  id: number | string;
  user_no?: string | null;
  role?: string | null;
  access_role?: string | null;
  approve?: boolean | string | number | null;
  created_at?: string | null;
  modified_at?: string | null;
};

/** Alias `role` → `access_role` so PostgREST does not drop the reserved column name. */
const ROLE_COLUMNS =
  'id, user_no, access_role:role, approve, created_at, modified_at' as const;

function asApprove(value: RoleRow["approve"]): boolean {
  return (
    value === true || value === "true" || value === "t" || value === 1 || value === "1"
  );
}

function asRole(value: unknown): AppRole {
  return String(value ?? "member").trim().toLowerCase() === "admin"
    ? "admin"
    : "member";
}

function normalizeId(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[{}]/g, "");
}

function mapRow(row: RoleRow, email = ""): AccessProfile {
  const role = asRole(row.access_role ?? row.role);
  return {
    id: String(row.id),
    userNo: String(row.user_no ?? ""),
    email,
    role,
    approve: asApprove(row.approve),
    isAdmin: role === "admin",
    createdAt: row.created_at ?? "",
    modifiedAt: row.modified_at ?? "",
  };
}

function isMine(row: RoleRow, userId: string): boolean {
  const id = normalizeId(userId);
  return normalizeId(row.user_no) === id || normalizeId(row.id) === id;
}

function pickMine(rows: RoleRow[], userId: string): RoleRow | undefined {
  const matches = rows.filter((row) => isMine(row, userId));
  return (
    matches.find((row) => asRole(row.access_role ?? row.role) === "admin") ||
    matches.find((row) => asApprove(row.approve)) ||
    matches[0]
  );
}

export async function loadAllRoles(client: SupabaseClient): Promise<{
  rows: AccessProfile[];
  error: string | null;
}> {
  const { data, error } = await client
    .from("role")
    .select(ROLE_COLUMNS)
    .order("created_at", { ascending: false });

  if (error) {
    return {
      rows: [],
      error: `${error.message} — Table Editor에서 public.role RLS를 꺼 주세요.`,
    };
  }
  return {
    rows: ((data ?? []) as RoleRow[]).map((row) => mapRow(row)),
    error: null,
  };
}

export async function findRoleForUser(
  client: SupabaseClient,
  user: User
): Promise<{ profile: AccessProfile | null; error: string | null }> {
  const { data, error } = await client.from("role").select(ROLE_COLUMNS);
  if (error) {
    return {
      profile: null,
      error: `${error.message} — Table Editor에서 public.role RLS를 꺼 주세요.`,
    };
  }

  const rows = (data ?? []) as RoleRow[];
  const mine = pickMine(rows, user.id);
  if (mine) return { profile: mapRow(mine, user.email ?? ""), error: null };

  const { data: created, error: insertError } = await client
    .from("role")
    .insert({
      user_no: user.id,
      role: "member",
      approve: false,
    })
    .select(ROLE_COLUMNS)
    .maybeSingle();

  if (!insertError && created) {
    return { profile: mapRow(created as RoleRow, user.email ?? ""), error: null };
  }

  const { data: retry } = await client.from("role").select(ROLE_COLUMNS);
  const existing = pickMine((retry ?? []) as RoleRow[], user.id);
  if (existing) {
    return { profile: mapRow(existing, user.email ?? ""), error: null };
  }

  return {
    profile: null,
    error: `${insertError?.message ?? "role 행을 만들지 못했습니다."} — public.role 의 RLS를 끄고 Insert 권한이 있는지 확인하세요.`,
  };
}

export async function ensureOwnProfile(
  client: SupabaseClient,
  user: User
): Promise<AccessProfile | null> {
  const { profile } = await findRoleForUser(client, user);
  return profile;
}

export async function setRoleApprove(
  client: SupabaseClient,
  userNo: string,
  approve: boolean
): Promise<string | null> {
  const { error } = await client
    .from("role")
    .update({ approve })
    .eq("user_no", userNo);
  return error?.message ?? null;
}
