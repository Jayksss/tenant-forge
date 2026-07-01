import { NextResponse } from "next/server";
import { clearPlatformUser } from "@/lib/platform-session";

export async function POST(request: Request) {
  await clearPlatformUser();
  return NextResponse.redirect(new URL("/login", request.url));
}
