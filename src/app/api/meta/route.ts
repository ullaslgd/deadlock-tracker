import { NextRequest, NextResponse } from "next/server";

const API_BASE = "https://api.deadlock-api.com/v1";

type RawAssetHero = {
  id: number;
  name: string;
  player_selectable?: boolean;
  disabled?: boolean;
  hero_type?: string;
  images?: {
    icon_hero_card_webp?: string;
    icon_hero_card?: string;
  };
};

type RawHeroStat = {
  hero_id: number;
  wins: number;
  losses: number;
  matches: number;
  total_kills: number;
  total_deaths: number;
  total_assists: number;
  total_net_worth: number;
  total_player_damage: number;
};

type RawCounterStat = {
  hero_id: number;
  enemy_hero_id: number;
  wins: number;
  matches_played: number;
};

type RawSynergyStat = {
  hero_id1: number;
  hero_id2: number;
  wins: number;
  matches_played: number;
};

export type MetaMatchupHero = {
  id: number;
  name: string;
  image: string | null;
  winRate: number;
  matches: number;
};

export type MetaHeroEntry = {
  id: number;
  name: string;
  role: string;
  image: string | null;
  tier: "S" | "A" | "B" | "C" | "D";
  winRate: number;
  pickRate: number;
  matches: number;
  avgKills: number;
  avgDeaths: number;
  avgAssists: number;
  avgNetWorth: number;
  avgDamage: number;
  countersAgainst: MetaMatchupHero[];
  strongAgainst: MetaMatchupHero[];
  bestPartners: MetaMatchupHero[];
};

const BRACKET_RANGES: Record<
  string,
  { label: string; minBadge?: number; maxBadge?: number }
> = {
  all: { label: "All Ranks" },
  low: { label: "Initiate – Arcanist", minBadge: 11, maxBadge: 46 },
  mid: { label: "Ritualist – Archon", minBadge: 50, maxBadge: 76 },
  high: { label: "Oracle – Phantom", minBadge: 80, maxBadge: 96 },
  pro: { label: "Ascendant – Eternus", minBadge: 100, maxBadge: 116 },
};

async function fetchJson<T>(url: string, revalidateSeconds: number): Promise<T> {
  const response = await fetch(url, {
    next: { revalidate: revalidateSeconds },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    throw new Error(`Deadlock API error ${response.status}`);
  }
  return response.json();
}

function assignTier(winRate: number, pickRate: number): "S" | "A" | "B" | "C" | "D" {
  const score = winRate + Math.min(pickRate * 0.08, 2.5);
  if (score >= 54.0) return "S";
  if (score >= 51.2) return "A";
  if (score >= 48.8) return "B";
  if (score >= 46.2) return "C";
  return "D";
}

export async function GET(request: NextRequest) {
  const tierKey = request.nextUrl.searchParams.get("tier") ?? "all";
  const bracket = BRACKET_RANGES[tierKey] ?? BRACKET_RANGES.all;

  const badgeQuery =
    bracket.minBadge != null && bracket.maxBadge != null
      ? `?min_average_badge=${bracket.minBadge}&max_average_badge=${bracket.maxBadge}`
      : "";

  const counterQuery =
    bracket.minBadge != null && bracket.maxBadge != null
      ? `?min_matches=100&min_average_badge=${bracket.minBadge}&max_average_badge=${bracket.maxBadge}`
      : "?min_matches=500";

  const synergyQuery = counterQuery;

  try {
    const [assets, stats, counters, synergies] = await Promise.all([
      fetchJson<RawAssetHero[]>(`${API_BASE}/assets/heroes`, 3600),
      fetchJson<RawHeroStat[]>(`${API_BASE}/analytics/hero-stats${badgeQuery}`, 900),
      fetchJson<RawCounterStat[]>(
        `${API_BASE}/analytics/hero-counter-stats${counterQuery}`,
        900
      ).catch(() => []),
      fetchJson<RawSynergyStat[]>(
        `${API_BASE}/analytics/hero-synergy-stats${synergyQuery}`,
        900
      ).catch(() => []),
    ]);

    const playable = assets.filter((h) => h.player_selectable && !h.disabled);
    const heroMap = new Map(playable.map((h) => [h.id, h]));

    const validStats = stats.filter(
      (s) => s.matches > 0 && heroMap.has(s.hero_id)
    );
    const totalMatchesAllHeroes = validStats.reduce((sum, s) => sum + s.matches, 0);

    // Build reverse lookup maps for counters and synergies
    const counterMap = new Map<number, MetaMatchupHero[]>();
    for (const row of counters) {
      if (row.matches_played < 50) continue;
      const hero = heroMap.get(row.hero_id);
      const enemy = heroMap.get(row.enemy_hero_id);
      if (!hero || !enemy) continue;

      const list = counterMap.get(row.hero_id) ?? [];
      list.push({
        id: enemy.id,
        name: enemy.name,
        image:
          enemy.images?.icon_hero_card_webp || enemy.images?.icon_hero_card || null,
        winRate: Number(((row.wins / row.matches_played) * 100).toFixed(1)),
        matches: row.matches_played,
      });
      counterMap.set(row.hero_id, list);
    }

    const synergyMap = new Map<number, MetaMatchupHero[]>();
    for (const row of synergies) {
      if (row.matches_played < 50) continue;
      const h1 = heroMap.get(row.hero_id1);
      const h2 = heroMap.get(row.hero_id2);
      if (!h1 || !h2) continue;

      const winRate = Number(((row.wins / row.matches_played) * 100).toFixed(1));

      const list1 = synergyMap.get(h1.id) ?? [];
      list1.push({
        id: h2.id,
        name: h2.name,
        image: h2.images?.icon_hero_card_webp || h2.images?.icon_hero_card || null,
        winRate,
        matches: row.matches_played,
      });
      synergyMap.set(h1.id, list1);

      const list2 = synergyMap.get(h2.id) ?? [];
      list2.push({
        id: h1.id,
        name: h1.name,
        image: h1.images?.icon_hero_card_webp || h1.images?.icon_hero_card || null,
        winRate,
        matches: row.matches_played,
      });
      synergyMap.set(h2.id, list2);
    }

    const entries: MetaHeroEntry[] = validStats
      .map((s) => {
        const asset = heroMap.get(s.hero_id)!;
        const winRate = Number(((s.wins / s.matches) * 100).toFixed(2));
        // Each match has 12 heroes -> share * 12 approximates pick % per match
        const pickRate =
          totalMatchesAllHeroes > 0
            ? Number((((s.matches / totalMatchesAllHeroes) * 12) * 100).toFixed(1))
            : 0;

        const matchups = counterMap.get(asset.id) ?? [];
        const sortedLowToHigh = [...matchups].sort((a, b) => a.winRate - b.winRate);
        const sortedHighToLow = [...matchups].sort((a, b) => b.winRate - a.winRate);

        const partners = [...(synergyMap.get(asset.id) ?? [])]
          .sort((a, b) => b.winRate - a.winRate)
          .slice(0, 4);

        return {
          id: asset.id,
          name: asset.name,
          role: (asset.hero_type || "Combatant").replace(/[_-]+/g, " "),
          image:
            asset.images?.icon_hero_card_webp || asset.images?.icon_hero_card || null,
          tier: assignTier(winRate, pickRate),
          winRate,
          pickRate,
          matches: s.matches,
          avgKills: Number((s.total_kills / s.matches).toFixed(1)),
          avgDeaths: Number((s.total_deaths / s.matches).toFixed(1)),
          avgAssists: Number((s.total_assists / s.matches).toFixed(1)),
          avgNetWorth: Math.round(s.total_net_worth / s.matches),
          avgDamage: Math.round(s.total_player_damage / s.matches),
          countersAgainst: sortedLowToHigh.slice(0, 4),
          strongAgainst: sortedHighToLow.slice(0, 4),
          bestPartners: partners,
        };
      })
      .sort((a, b) => b.winRate - a.winRate);

    return NextResponse.json({
      bracket: bracket.label,
      totalMatches: Math.round(totalMatchesAllHeroes / 12),
      heroes: entries,
    });
  } catch (error) {
    console.error("Meta API error:", error);
    return NextResponse.json(
      { error: "Unable to load live meta statistics" },
      { status: 500 }
    );
  }
}
