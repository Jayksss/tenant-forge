import { prisma } from "@/lib/db";
import {
  hashPassword,
  validatePassword,
  verifyPassword,
} from "@/lib/platform-auth/password";
import { verifyTotp } from "@/lib/platform-auth/totp";

export type AuthFailure =
  | "required"
  | "invalid"
  | "inactive"
  | "weak_password"
  | "email_taken"
  | "2fa";

export type AuthenticatedUser = {
  id: bigint;
  email: string;
  name: string;
};

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export async function findUserByEmail(email: string) {
  return prisma.user.findUnique({
    where: { email: normalizeEmail(email) },
  });
}

export async function createPlatformUser(input: {
  email: string;
  password: string;
  name?: string;
}): Promise<{ ok: true; user: AuthenticatedUser } | { ok: false; reason: AuthFailure }> {
  const email = normalizeEmail(input.email);
  const name = input.name?.trim() || email.split("@")[0] || "User";

  if (!email || !input.password) {
    return { ok: false, reason: "required" };
  }

  const weak = validatePassword(input.password);
  if (weak) {
    return { ok: false, reason: "weak_password" };
  }

  const existing = await findUserByEmail(email);
  if (existing) {
    return { ok: false, reason: "email_taken" };
  }

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      email,
      name,
      passwordHash,
      statusCode: "ACTIVE",
      useYn: "Y",
    },
  });

  return {
    ok: true,
    user: { id: user.id, email: user.email, name: user.name },
  };
}

export async function authenticatePlatformUser(input: {
  email: string;
  password: string;
  totpCode?: string;
}): Promise<
  | { ok: true; user: AuthenticatedUser }
  | { ok: false; reason: AuthFailure }
> {
  const email = normalizeEmail(input.email);
  const password = input.password;

  if (!email || !password) {
    return { ok: false, reason: "required" };
  }

  const user = await findUserByEmail(email);
  if (!user || user.useYn !== "Y" || user.statusCode !== "ACTIVE") {
    return { ok: false, reason: "invalid" };
  }

  const passwordOk = await verifyPassword(password, user.passwordHash);
  if (!passwordOk) {
    return { ok: false, reason: "invalid" };
  }

  if (user.totpSecret) {
    const code = input.totpCode?.trim() ?? "";
    if (!code || !verifyTotp(user.totpSecret, code)) {
      return { ok: false, reason: "2fa" };
    }
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  return {
    ok: true,
    user: { id: user.id, email: user.email, name: user.name },
  };
}
