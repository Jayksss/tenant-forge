import { platformCookieName as cookieName } from "@/lib/platform-auth/constants";
import { cookies } from "next/headers";
import {
  createUserSession,
  findValidSession,
  revokeSessionByToken,
  sessionMaxAgeSec,
  type SessionContext,
} from "@/lib/platform-auth/session";

const COOKIE_NAME = cookieName();

export type PlatformUser = {
  id: string;
  email: string;
  name: string;
};

export async function getPlatformUser(): Promise<PlatformUser | null> {
  const jar = await cookies();
  const raw = jar.get(COOKIE_NAME)?.value;
  if (!raw) return null;

  const session = await findValidSession(raw);
  if (!session?.user) return null;

  return {
    id: session.user.id.toString(),
    email: session.user.email,
    name: session.user.name,
  };
}

export async function setPlatformSession(
  rawToken: string,
): Promise<void> {
  const jar = await cookies();
  jar.set(COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: sessionMaxAgeSec(),
    secure: process.env.NODE_ENV === "production",
  });
}

export async function establishPlatformSession(
  userId: bigint,
  ctx: SessionContext = {},
): Promise<void> {
  const rawToken = await createUserSession(userId, ctx);
  await setPlatformSession(rawToken);
}

export async function clearPlatformUser(): Promise<void> {
  const jar = await cookies();
  const raw = jar.get(COOKIE_NAME)?.value;
  if (raw) {
    await revokeSessionByToken(raw);
  }
  jar.delete(COOKIE_NAME);
}

export function platformCookieName(): string {
  return COOKIE_NAME;
}