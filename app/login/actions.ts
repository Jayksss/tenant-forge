"use server";

import { redirect } from "next/navigation";
import { setPlatformUser } from "@/lib/platform-session";

export async function loginAction(formData: FormData): Promise<void> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    redirect("/login?error=required");
  }

  const name = email.split("@")[0] || "User";
  await setPlatformUser({ email, name });
  redirect("/dashboard");
}

export async function signupAction(formData: FormData): Promise<void> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const name = String(formData.get("name") ?? "").trim();

  if (!email || !password) {
    redirect("/signup?error=required");
  }

  await setPlatformUser({ email, name: name || email.split("@")[0] || "User" });
  redirect("/dashboard");
}
