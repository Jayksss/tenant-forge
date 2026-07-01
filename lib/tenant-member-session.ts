import { cookies } from "next/headers";

const COOKIE_PREFIX = "tf_member_";

function cookieName(tenantSlug: string): string {
  return `${COOKIE_PREFIX}${tenantSlug}`;
}

export type TenantMemberSession = {
  email: string;
  tenantSlug: string;
};

export async function getTenantMemberSession(
  tenantSlug: string,
): Promise<TenantMemberSession | null> {
  const jar = await cookies();
  const raw = jar.get(cookieName(tenantSlug))?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { email?: string };
    if (typeof parsed.email !== "string" || !parsed.email.trim()) return null;
    return { email: parsed.email.trim(), tenantSlug };
  } catch {
    return null;
  }
}

export async function setTenantMemberSession(
  tenantSlug: string,
  email: string,
): Promise<void> {
  const jar = await cookies();
  jar.set(cookieName(tenantSlug), JSON.stringify({ email: email.trim() }), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearTenantMemberSession(tenantSlug: string): Promise<void> {
  const jar = await cookies();
  jar.delete(cookieName(tenantSlug));
}
