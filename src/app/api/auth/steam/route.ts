
import { NextRequest, NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { resolveAuthBaseUrl } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const baseUrl = resolveAuthBaseUrl(request);

  if (!baseUrl) {
    return NextResponse.json(
      { error: "APP_URL is not configured or invalid" },
      { status: 500 }
    );
  }

  const state = randomBytes(32).toString("hex");

  const returnUrl = new URL(
    "/api/auth/steam/callback",
    baseUrl
  );

  returnUrl.searchParams.set("state", state);

  const steamUrl = new URL(
    "https://steamcommunity.com/openid/login"
  );

  steamUrl.searchParams.set(
    "openid.ns",
    "http://specs.openid.net/auth/2.0"
  );

  steamUrl.searchParams.set(
    "openid.mode",
    "checkid_setup"
  );

  steamUrl.searchParams.set(
    "openid.return_to",
    returnUrl.toString()
  );

  steamUrl.searchParams.set(
    "openid.realm",
    baseUrl.origin + "/"
  );

  steamUrl.searchParams.set(
    "openid.identity",
    "http://specs.openid.net/auth/2.0/identifier_select"
  );

  steamUrl.searchParams.set(
    "openid.claimed_id",
    "http://specs.openid.net/auth/2.0/identifier_select"
  );

  const response = NextResponse.redirect(steamUrl);

  response.cookies.set("steam_login_state", state, {
    httpOnly: true,
    secure: baseUrl.protocol === "https:",
    sameSite: "lax",
    path: "/",
    maxAge: 600,
  });

  return response;
}
