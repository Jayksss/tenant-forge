import { NextResponse } from "next/server";
import { getPlatformUser, type PlatformUser } from "@/lib/platform-session";
import { requireSameOriginForMutation } from "@/lib/security/origin";

export async function requirePlatformApiUser(): Promise<
  PlatformUser | NextResponse
> {
  const user = await getPlatformUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return user;
}

export function requirePlatformApiOrigin(
  request: Request,
): true | NextResponse {
  if (!requireSameOriginForMutation(request)) {
    return NextResponse.json({ error: "Forbidden origin" }, { status: 403 });
  }
  return true;
}
