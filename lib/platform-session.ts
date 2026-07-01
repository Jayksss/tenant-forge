import { cookies } from "next/headers";

const COOKIE_NAME = "tf_platform_user";

export type PlatformUser = {
  email: string;
  name: string;
};

export async function getPlatformUser(): Promise<PlatformUser | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE_NAME)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as { email?: string; name?: string };
    const email = parsed.email?.trim();
    if (!email) return null;
    return {
      email,
      name: parsed.name?.trim() || email.split("@")[0] || "User",
    };
  } catch {
    return null;
  }
}

export async function setPlatformUser(user: PlatformUser): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_NAME, JSON.stringify(user), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearPlatformUser(): Promise<void> {
  const jar = await cookies();
  jar.delete(COOKIE_NAME);
}

export function platformCookieName(): string {
  return COOKIE_NAME;
}
