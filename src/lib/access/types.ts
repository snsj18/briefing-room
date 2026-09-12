export type AppRole = "member" | "admin";

export type AccessProfile = {
  id: string;
  userNo: string;
  email: string;
  role: AppRole;
  approve: boolean;
  isAdmin: boolean;
  createdAt: string;
  modifiedAt: string;
};

export function canUseClaude(profile: {
  approve: boolean;
  isAdmin: boolean;
  role?: AppRole;
} | null): boolean {
  if (!profile) return false;
  return profile.approve || profile.isAdmin || profile.role === "admin";
}

export function pathAfterAuth(
  profile: AccessProfile | null,
  nextPath: string
): string {
  if (!profile) return "/pending";
  if (profile.role === "admin" || profile.approve) return nextPath;
  return "/pending";
}
