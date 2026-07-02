"use client";

import { useEffect, useRef } from "react";
import { usePathname, useSearchParams } from "next/navigation";

const COOKIE_PREFIX = "tf_as_";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30;

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}=([^;]*)`),
  );
  return match ? decodeURIComponent(match[1]!) : null;
}

function writeCookie(name: string, value: string) {
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${COOKIE_MAX_AGE}; SameSite=Lax`;
}

function ensureSessionKey(tenantSlug: string): string {
  const name = `${COOKIE_PREFIX}${tenantSlug}`;
  const existing = readCookie(name);
  if (existing) return existing;

  const created =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().replace(/-/g, "")
      : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 10)}`;
  writeCookie(name, created);
  return created;
}

type Props = {
  tenantSlug: string;
};

export function TenantAnalyticsBeacon({ tenantSlug }: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastSent = useRef<string | null>(null);

  useEffect(() => {
    if (searchParams.get("tfPreview") === "1") return;

    const path = pathname || "/";
    const signature = `${path}?${searchParams.toString()}`;
    if (lastSent.current === signature) return;
    lastSent.current = signature;

    const sessionKey = ensureSessionKey(tenantSlug);
    const body = {
      sessionKey,
      path,
      referrer: typeof document !== "undefined" ? document.referrer || undefined : undefined,
    };

    void fetch(`/api/t/${tenantSlug}/analytics/collect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true,
    }).catch(() => {
      /* ignore beacon failures */
    });
  }, [pathname, searchParams, tenantSlug]);

  return null;
}
