import { NextRequest, NextResponse } from "next/server";
import { deleteSession, resolveAuthBaseUrl } from "@/lib/auth";

export async function POST(request: NextRequest) {
  await deleteSession();

  const accept = request.headers.get("accept") ?? "";
  if (accept.includes("application/json")) {
    return NextResponse.json({
      success: true,
      message: "Logged out successfully",
    });
  }

  const baseUrl = resolveAuthBaseUrl(request);
  const redirectTarget = baseUrl ? new URL("/", baseUrl) : new URL("/", request.url);
  return NextResponse.redirect(redirectTarget, { status: 303 });
}
