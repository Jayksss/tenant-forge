"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getClientIp } from "@/lib/security/client-ip";
import { checkRateLimit } from "@/lib/security/rate-limit";
import {
  authenticatePlatformUser,
  createPlatformUser,
} from "@/lib/platform-auth/user";
import {
  createPasswordResetToken,
  resetPasswordWithToken,
} from "@/lib/platform-auth/reset";
import {
  establishPlatformSession,
} from "@/lib/platform-session";

const LOGIN_LIMIT = { windowMs: 15 * 60 * 1000, max: 10 };
const RESET_LIMIT = { windowMs: 60 * 60 * 1000, max: 5 };

async function authContext() {
  const h = await headers();
  return {
    ip: await getClientIp(),
    userAgent: h.get("user-agent") ?? undefined,
  };
}

export async function loginAction(formData: FormData): Promise<void> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const totpCode = String(formData.get("totpCode") ?? "").trim();

  const ctx = await authContext();
  const rate = checkRateLimit(`platform-login:${ctx.ip}`, LOGIN_LIMIT);
  if (!rate.ok) {
    redirect("/login?error=rate");
  }

  const result = await authenticatePlatformUser({
    email,
    password,
    totpCode: totpCode || undefined,
  });

  if (!result.ok) {
    redirect(`/login?error=${result.reason}`);
  }

  await establishPlatformSession(result.user.id, ctx);
  redirect("/dashboard");
}

export async function signupAction(formData: FormData): Promise<void> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const name = String(formData.get("name") ?? "").trim();

  const result = await createPlatformUser({ email, password, name });
  if (!result.ok) {
    redirect(`/signup?error=${result.reason}`);
  }

  const ctx = await authContext();
  await establishPlatformSession(result.user.id, ctx);
  redirect("/dashboard");
}

export async function requestPasswordResetAction(
  formData: FormData,
): Promise<void> {
  const email = String(formData.get("email") ?? "").trim();
  const ctx = await authContext();
  const rate = checkRateLimit(`platform-reset:${ctx.ip}`, RESET_LIMIT);
  if (!rate.ok) {
    redirect("/forgot-password?error=rate");
  }

  const token = await createPasswordResetToken(email);

  if (token && process.env.NODE_ENV !== "production") {
    const origin =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
      "http://localhost:20600";
    console.info(
      `[dev] Password reset link: ${origin}/reset-password?token=${token}`,
    );
  }

  redirect("/forgot-password?sent=1");
}

export async function resetPasswordAction(formData: FormData): Promise<void> {
  const token = String(formData.get("token") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");

  if (!token) {
    redirect("/reset-password?error=invalid");
  }

  if (!password || password !== confirm) {
    redirect(`/reset-password?token=${encodeURIComponent(token)}&error=mismatch`);
  }

  const result = await resetPasswordWithToken(token, password);
  if (result !== "ok") {
    redirect(
      `/reset-password?token=${encodeURIComponent(token)}&error=${result}`,
    );
  }

  redirect("/login?reset=1");
}
