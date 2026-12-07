import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  accountIdToSteamId64,
  DEADLOCK_API,
  fetchDeadlockJson,
  formatRankFromBadge,
  loadFullProfile,
  resolveSteamVanityUrl,
  steamId64ToAccountId,
  type PlayerCandidate,
  type RawSteamSearchRow,
} from "@/lib/deadlockPlayers";

export type {
  PlayerCandidate,
  PlayerHeroSummary,
  PlayerMatchSummary,
  PlayerProfilePayload,
} from "@/lib/deadlockPlayers";

function parseDirectIdOrUrl(raw: string): {
  type: "accountId" | "vanity" | "username";
  value: string;
} {
  const trimmed = raw.trim();

  const profileMatch = trimmed.match(
    /steamcommunity\.com\/profiles\/(\d{17})/i
  );
  if (profileMatch) {
    const accountId = steamId64ToAccountId(profileMatch[1]);
    if (accountId !== null) {
      return { type: "accountId", value: String(accountId) };
    }
  }

  const vanityMatch = trimmed.match(/steamcommunity\.com\/id\/([^/?#]+)/i);
  if (vanityMatch) {
    return { type: "vanity", value: vanityMatch[1] };
  }

  if (/^\d{17}$/.test(trimmed)) {
    const accountId = steamId64ToAccountId(trimmed);
    if (accountId !== null) {
      return { type: "accountId", value: String(accountId) };
    }
  }

  if (/^\d{1,10}$/.test(trimmed)) {
    const num = Number(trimmed);
    if (Number.isInteger(num) && num > 0 && num <= 4294967295) {
      return { type: "accountId", value: String(num) };
    }
  }

  return { type: "username", value: trimmed };
}

export async function GET(request: NextRequest) {
  const accountIdParam = request.nextUrl.searchParams.get("accountId");
  const rawQuery =
    request.nextUrl.searchParams.get("q") ||
    request.nextUrl.searchParams.get("steamId") ||
    "";

  if (accountIdParam) {
    const accountId = Number(accountIdParam);
    if (!Number.isInteger(accountId) || accountId <= 0) {
      return NextResponse.json(
        { error: "Invalid Deadlock Account ID." },
        { status: 400 }
      );
    }

    const profile = await loadFullProfile(accountId);
    if (!profile) {
      return NextResponse.json(
        { error: `No player profile found for Deadlock ID ${accountId}.` },
        { status: 404 }
      );
    }

    return NextResponse.json({ mode: "profile", profile });
  }

  const query = rawQuery.trim();
  if (!query) {
    return NextResponse.json(
      {
        error:
          "Please enter a Deadlock ID, SteamID64, Steam username, or profile URL.",
      },
      { status: 400 }
    );
  }

  const parsed = parseDirectIdOrUrl(query);

  if (parsed.type === "accountId") {
    const profile = await loadFullProfile(Number(parsed.value));
    if (!profile) {
      return NextResponse.json(
        { error: `No player found for ID "${query}".` },
        { status: 404 }
      );
    }
    return NextResponse.json({ mode: "profile", profile });
  }

  if (parsed.type === "vanity") {
    const steamId64 = await resolveSteamVanityUrl(parsed.value);
    const accountId = steamId64 ? steamId64ToAccountId(steamId64) : null;
    if (!accountId) {
      return NextResponse.json(
        { error: `Could not resolve Steam vanity URL "${parsed.value}".` },
        { status: 404 }
      );
    }
    const profile = await loadFullProfile(accountId);
    if (!profile) {
      return NextResponse.json(
        { error: `No Deadlock/Steam profile found for "${parsed.value}".` },
        { status: 404 }
      );
    }
    return NextResponse.json({ mode: "profile", profile });
  }

  const [deadlockMatches, localUsers, vanitySteamId64] = await Promise.all([
    fetchDeadlockJson<RawSteamSearchRow[]>(
      `${DEADLOCK_API}/players/steam-search?search_query=${encodeURIComponent(
        query
      )}&limit=12`,
      60
    ),
    prisma.user
      .findMany({
        where: {
          personaName: { contains: query, mode: "insensitive" },
          searchable: true,
        },
        take: 6,
      })
      .catch(() => []),
    resolveSteamVanityUrl(query),
  ]);

  const seen = new Set<number>();
  const candidates: PlayerCandidate[] = [];

  for (const user of localUsers) {
    const accountId = steamId64ToAccountId(user.steamId64);
    if (!accountId || seen.has(accountId)) continue;
    seen.add(accountId);
    candidates.push({
      accountId,
      steamId64: user.steamId64,
      personaName: user.personaName,
      avatarUrl: user.avatarUrl,
      profileUrl: user.profileUrl,
      countryCode: null,
      matchesLast30d: null,
      badgeLabel: null,
      badgeImage: null,
      fromLocalDb: true,
    });
  }

  for (const row of deadlockMatches ?? []) {
    if (seen.has(row.account_id)) {
      const existing = candidates.find((c) => c.accountId === row.account_id);
      if (existing) {
        existing.matchesLast30d = row.matches_played_last_30d ?? null;
        const badge = formatRankFromBadge(row.last_team_avg_badge);
        existing.badgeLabel = badge.label;
        existing.badgeImage = badge.image;
      }
      continue;
    }
    seen.add(row.account_id);
    const badge = formatRankFromBadge(row.last_team_avg_badge);
    candidates.push({
      accountId: row.account_id,
      steamId64: accountIdToSteamId64(row.account_id),
      personaName: row.personaname,
      avatarUrl: row.avatarfull || row.avatarmedium || row.avatar || null,
      profileUrl:
        row.profileurl ||
        `https://steamcommunity.com/profiles/${accountIdToSteamId64(row.account_id)}`,
      countryCode: row.countrycode || null,
      matchesLast30d: row.matches_played_last_30d ?? null,
      badgeLabel: badge.label,
      badgeImage: badge.image,
    });
  }

  if (candidates.length === 0 && vanitySteamId64) {
    const accountId = steamId64ToAccountId(vanitySteamId64);
    if (accountId) {
      const profile = await loadFullProfile(accountId);
      if (profile) {
        return NextResponse.json({ mode: "profile", profile });
      }
    }
  }

  if (candidates.length === 0) {
    return NextResponse.json(
      { error: `No Steam or Deadlock players found matching "${query}".` },
      { status: 404 }
    );
  }

  if (candidates.length === 1) {
    const profile = await loadFullProfile(candidates[0].accountId);
    if (profile) {
      return NextResponse.json({ mode: "profile", profile });
    }
  }

  return NextResponse.json({
    mode: "candidates",
    query,
    candidates,
  });
}
