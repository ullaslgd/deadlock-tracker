import { NextRequest, NextResponse } from "next/server";

const API_BASE = "https://api.deadlock-api.com/v1";

type RawBuildRow = {
  num_weekly_favorites: number | null;
  num_favorites: number | null;
  hero_build: {
    hero_build_id: number;
    hero_id: number;
    author_account_id: number;
    name: string;
    description?: string | null;
    language?: number | null;
    version?: number | null;
    last_updated_timestamp?: number | null;
    details?: {
      mod_categories?: {
        name: string;
        description?: string | null;
        optional?: boolean | null;
        mods?: { ability_id: number; annotation?: string | null }[];
      }[];
    };
  };
};

type UpgradeItem = {
  id: number;
  name: string;
  cost?: number;
  item_slot_type?: "weapon" | "vitality" | "spirit";
  shop_image_webp?: string;
  shop_image?: string;
  image_webp?: string;
  image?: string;
};

type SteamProfile = {
  account_id: number;
  personaname: string;
  avatarmedium?: string;
};

type RankInfo = {
  account_id: number;
  rank: number;
  subrank: number;
};

export interface FormattedBuildItem {
  id: number;
  name: string;
  cost: number | null;
  slot: "weapon" | "vitality" | "spirit" | null;
  image: string | null;
  annotation: string | null;
}

export interface FormattedBuildGroup {
  name: string;
  description: string | null;
  optional: boolean;
  items: FormattedBuildItem[];
}

export interface FormattedBuild {
  id: number;
  heroId: number;
  name: string;
  description: string | null;
  version: number | null;
  updatedAt: number | null;
  authorId: number;
  authorName: string;
  authorAvatar: string | null;
  rankLabel: string | null;
  weeklyFavorites: number;
  totalFavorites: number;
  groups: FormattedBuildGroup[];
}

const RANK_TIERS = [
  "",
  "Initiate",
  "Seeker",
  "Alchemist",
  "Arcanist",
  "Ritualist",
  "Emissary",
  "Archon",
  "Oracle",
  "Phantom",
  "Ascendant",
  "Eternus",
];

function formatRank(rankInfo?: RankInfo): string | null {
  if (!rankInfo || !rankInfo.rank) return null;
  const tierName = RANK_TIERS[rankInfo.rank];
  if (!tierName) return null;
  return rankInfo.subrank ? `${tierName} ${rankInfo.subrank}` : tierName;
}

let cachedUpgradeItems: { data: UpgradeItem[]; expiresAt: number } | null = null;

async function fetchJson<T>(url: string, revalidateSeconds: number): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, {
        ...(revalidateSeconds > 0
          ? { next: { revalidate: revalidateSeconds } }
          : { cache: "no-store" }),
        signal: AbortSignal.timeout(15000),
      });
      if (!response.ok) {
        throw new Error(`Deadlock API returned ${response.status}`);
      }
      return response.json();
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError;
}

async function getUpgradeItems(): Promise<UpgradeItem[]> {
  if (cachedUpgradeItems && cachedUpgradeItems.expiresAt > Date.now()) {
    return cachedUpgradeItems.data;
  }
  const items = await fetchJson<UpgradeItem[]>(
    `${API_BASE}/assets/items/by-type/upgrade`,
    0
  );
  cachedUpgradeItems = { data: items, expiresAt: Date.now() + 30 * 60 * 1000 };
  return items;
}

export async function GET(request: NextRequest) {
  const heroIdParam = request.nextUrl.searchParams.get("heroId");
  const heroId = Number(heroIdParam);

  if (!heroIdParam || !Number.isInteger(heroId) || heroId <= 0) {
    return NextResponse.json(
      { error: "Valid heroId query parameter is required" },
      { status: 400 }
    );
  }

  const sortParam = request.nextUrl.searchParams.get("sort");
  const sortBy =
    sortParam === "favorites" ? "favorites" : "weekly_favorites";
  const langParam = request.nextUrl.searchParams.get("lang");
  const englishFirst = langParam !== "all";
  const requestedLimit = Number(request.nextUrl.searchParams.get("limit"));
  const buildLimit =
    Number.isInteger(requestedLimit) && requestedLimit >= 6 && requestedLimit <= 30
      ? requestedLimit
      : 24;

  try {
    const baseQuery = `hero_id=${heroId}&only_latest=true&sort_by=${sortBy}&sort_direction=desc&limit=${buildLimit}`;

    let rows = englishFirst
      ? await fetchJson<RawBuildRow[]>(
          `${API_BASE}/builds?${baseQuery}&language=0`,
          900
        )
      : await fetchJson<RawBuildRow[]>(`${API_BASE}/builds?${baseQuery}`, 900);

    // Ensure up to buildLimit builds per hero even if fewer English builds exist.
    if (englishFirst && rows.length < buildLimit) {
      const globalRows = await fetchJson<RawBuildRow[]>(
        `${API_BASE}/builds?${baseQuery}`,
        900
      );
      const seen = new Set(rows.map((r) => r.hero_build.hero_build_id));
      for (const candidate of globalRows) {
        if (!seen.has(candidate.hero_build.hero_build_id)) {
          rows.push(candidate);
          seen.add(candidate.hero_build.hero_build_id);
        }
        if (rows.length >= buildLimit) break;
      }
      rows = rows.slice(0, buildLimit);
    }

    if (rows.length === 0) {
      return NextResponse.json([]);
    }

    const authorIds = [
      ...new Set(rows.map((row) => row.hero_build.author_account_id)),
    ];

    const [itemsList, profiles, ranks] = await Promise.all([
      getUpgradeItems(),
      fetchJson<SteamProfile[]>(
        `${API_BASE}/players/steam?account_ids=${authorIds.join(",")}`,
        3600
      ).catch(() => []),
      fetchJson<RankInfo[]>(
        `${API_BASE}/players/rank?account_ids=${authorIds.join(",")}`,
        3600
      ).catch(() => []),
    ]);

    const itemMap = new Map(itemsList.map((item) => [item.id, item]));
    const profileMap = new Map(
      profiles.map((profile) => [profile.account_id, profile])
    );
    const rankMap = new Map(ranks.map((rank) => [rank.account_id, rank]));

    const formatted: FormattedBuild[] = rows.map((row) => {
      const build = row.hero_build;
      const profile = profileMap.get(build.author_account_id);
      const rankInfo = rankMap.get(build.author_account_id);

      const groups: FormattedBuildGroup[] = (
        build.details?.mod_categories ?? []
      )
        .filter((group) => (group.mods?.length ?? 0) > 0)
        .map((group) => ({
          name: group.name || "Items",
          description: group.description?.trim() || null,
          optional: Boolean(group.optional),
          items: (group.mods ?? []).map((mod) => {
            const item = itemMap.get(mod.ability_id);
            return {
              id: mod.ability_id,
              name: item?.name ?? `Item #${mod.ability_id}`,
              cost: item?.cost ?? null,
              slot: item?.item_slot_type ?? null,
              image:
                item?.shop_image_webp ||
                item?.shop_image ||
                item?.image_webp ||
                item?.image ||
                null,
              annotation: mod.annotation?.trim() || null,
            };
          }),
        }));

      return {
        id: build.hero_build_id,
        heroId: build.hero_id,
        name: build.name,
        description: build.description?.trim() || null,
        version: build.version ?? null,
        updatedAt: build.last_updated_timestamp ?? null,
        authorId: build.author_account_id,
        authorName:
          profile?.personaname || `Player #${build.author_account_id}`,
        authorAvatar: profile?.avatarmedium || null,
        rankLabel: formatRank(rankInfo),
        weeklyFavorites: row.num_weekly_favorites ?? 0,
        totalFavorites: row.num_favorites ?? 0,
        groups,
      };
    });

    return NextResponse.json(formatted);
  } catch (error) {
    console.error("Builds API error:", error);
    return NextResponse.json(
      { error: "Unable to load hero builds" },
      { status: 500 }
    );
  }
}
