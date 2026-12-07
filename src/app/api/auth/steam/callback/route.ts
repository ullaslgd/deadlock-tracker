import { NextRequest, NextResponse } from "next/server";
import { RelyingParty } from "openid";
import { prisma } from "@/lib/prisma";
import {
  createSessionRecord,
  resolveAuthBaseUrl,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";

const STEAM_ID64_BASE = BigInt("76561197960265728");

interface SteamProfileData {
  personaName: string;
  avatarUrl: string | null;
  profileUrl: string;
}

async function fetchSteamProfile(steamId64: string): Promise<SteamProfileData> {
  const defaultProfile: SteamProfileData = {
    personaName: `Player_${steamId64.slice(-6)}`,
    avatarUrl: null,
    profileUrl: `https://steamcommunity.com/profiles/${steamId64}`,
  };

  const steamApiKey = process.env.STEAM_API_KEY;
  if (steamApiKey) {
    try {
      const res = await fetch(
        `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${encodeURIComponent(
          steamApiKey
        )}&steamids=${steamId64}`,
        { signal: AbortSignal.timeout(5000), cache: "no-store" }
      );
      if (res.ok) {
        const data = (await res.json()) as {
          response?: {
            players?: {
              personaname?: string;
              avatarfull?: string;
              avatarmedium?: string;
              avatar?: string;
              profileurl?: string;
            }[];
          };
        };
        const player = data.response?.players?.[0];
        if (player) {
          return {
            personaName: player.personaname || defaultProfile.personaName,
            avatarUrl:
              player.avatarfull || player.avatarmedium || player.avatar || null,
            profileUrl: player.profileurl || defaultProfile.profileUrl,
          };
        }
      }
    } catch {
      // Fall back to Deadlock API / default profile below.
    }
  }

  try {
    const accountId = (BigInt(steamId64) - STEAM_ID64_BASE).toString();
    const res = await fetch(
      `https://api.deadlock-api.com/v1/players/steam?account_ids=${accountId}`,
      { signal: AbortSignal.timeout(5000), cache: "no-store" }
    );
    if (res.ok) {
      const profiles = (await res.json()) as {
        personaname?: string;
        avatarfull?: string;
        avatarmedium?: string;
        profileurl?: string;
      }[];
      const player = profiles[0];
      if (player) {
        return {
          personaName: player.personaname || defaultProfile.personaName,
          avatarUrl: player.avatarfull || player.avatarmedium || null,
          profileUrl: player.profileurl || defaultProfile.profileUrl,
        };
      }
    }
  } catch {
    // Ignore fallback errors.
  }

  return defaultProfile;
}

export async function GET(request: NextRequest) {
  try {
    const baseUrl = resolveAuthBaseUrl(request);

    const stateFromUrl = request.nextUrl.searchParams.get("state");

    const stateFromCookie =
      request.cookies.get("steam_login_state")?.value;

    if (
      !baseUrl ||
      !stateFromUrl ||
      !stateFromCookie ||
      stateFromUrl !== stateFromCookie
    ) {
      return NextResponse.json(
        { error: "Invalid or expired login state" },
        { status: 400 }
      );
    }

    const expectedReturnUrl = new URL("/api/auth/steam/callback", baseUrl);

    expectedReturnUrl.searchParams.set("state", stateFromCookie);

    const returnedUrl = request.nextUrl.searchParams.get("openid.return_to");

    if (!returnedUrl) {
      return NextResponse.json(
        { error: "Missing OpenID return URL" },
        { status: 400 }
      );
    }

    const actualReturnUrl = new URL(returnedUrl);

    if (
      actualReturnUrl.origin !== expectedReturnUrl.origin ||
      actualReturnUrl.pathname !== expectedReturnUrl.pathname ||
      actualReturnUrl.searchParams.get("state") !== stateFromCookie
    ) {
      return NextResponse.json(
        { error: "Invalid OpenID return URL" },
        { status: 400 }
      );
    }

    const relyingParty = new RelyingParty(
      expectedReturnUrl.toString(),
      baseUrl.origin + "/",
      true,
      true,
      []
    );

    const verificationUrl = new URL(
      `${request.nextUrl.pathname}${request.nextUrl.search}`,
      baseUrl
    ).toString();

    const result = await new Promise<{
      authenticated: boolean;
      claimedIdentifier?: string;
    }>((resolve, reject) => {
      relyingParty.verifyAssertion(verificationUrl, (error, response) => {
        if (error || !response) {
          reject(error ?? new Error("Missing OpenID response"));
          return;
        }

        resolve(response);
      });
    });

    if (!result.authenticated || !result.claimedIdentifier) {
      return NextResponse.json(
        { error: "Steam authentication failed" },
        { status: 401 }
      );
    }

    const claimedId = new URL(result.claimedIdentifier);

    if (
      !["http:", "https:"].includes(claimedId.protocol) ||
      claimedId.hostname !== "steamcommunity.com" ||
      !claimedId.pathname.startsWith("/openid/id/")
    ) {
      return NextResponse.json(
        { error: "Invalid Steam identity" },
        { status: 401 }
      );
    }

    const steamId64 = claimedId.pathname.split("/").pop();

    if (!steamId64 || !/^\d{17}$/.test(steamId64)) {
      return NextResponse.json(
        { error: "Invalid SteamID64" },
        { status: 401 }
      );
    }

    const steamProfile = await fetchSteamProfile(steamId64);

    const user = await prisma.user.upsert({
      where: { steamId64 },
      update: {
        personaName: steamProfile.personaName,
        ...(steamProfile.avatarUrl ? { avatarUrl: steamProfile.avatarUrl } : {}),
        profileUrl: steamProfile.profileUrl,
      },
      create: {
        steamId64,
        personaName: steamProfile.personaName,
        avatarUrl: steamProfile.avatarUrl,
        profileUrl: steamProfile.profileUrl,
      },
    });

    const { token, expiresAt } = await createSessionRecord(user.id);

    const response = NextResponse.redirect(new URL("/dashboard", baseUrl));

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      secure: baseUrl.protocol === "https:",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
    });

    response.cookies.delete("steam_login_state");

    return response;
  } catch (error) {
    console.error("Steam callback error:");
    console.dir(error, { depth: 10 });

    return NextResponse.json(
      { error: "Steam authentication could not be completed" },
      { status: 500 }
    );
  }
}
