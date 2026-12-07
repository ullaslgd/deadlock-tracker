import { prisma } from "@/lib/prisma";

export const DEADLOCK_API = "https://api.deadlock-api.com/v1";
export const STEAM_ID64_BASE = BigInt("76561197960265728");

export const RANK_TIERS = [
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

export type RawSteamSearchRow = {
  account_id: number;
  personaname: string;
  profileurl?: string | null;
  avatar?: string | null;
  avatarmedium?: string | null;
  avatarfull?: string | null;
  countrycode?: string | null;
  matches_played_last_30d?: number | null;
  last_team_avg_badge?: number | null;
};

type RawRankResponse = {
  badge?: number | null;
  rank?: number | null;
  subrank?: number | null;
};

type RawHeroStat = {
  hero_id: number;
  matches_played: number;
  wins: number;
  kills: number;
  deaths: number;
  assists: number;
  last_played?: number;
  time_played?: number;
  networth_per_min?: number;
  damage_per_min?: number;
  damage_per_soul?: number;
  damage_taken_per_min?: number;
  damage_mitigated_per_min?: number;
  obj_damage_per_min?: number;
  last_hits_per_min?: number;
  denies_per_min?: number;
  creeps_per_min?: number;
  accuracy?: number;
  crit_shot_rate?: number;
};

type RawMatchHistoryRow = {
  match_id: number;
  hero_id: number;
  hero_level?: number;
  start_time: number;
  match_duration_s: number;
  player_team: number;
  match_result: number;
  player_match_outcome?: number;
  player_kills: number;
  player_deaths: number;
  player_assists: number;
  denies?: number;
  last_hits?: number;
  net_worth: number;
};

type RawHeroAsset = {
  id: number;
  name: string;
  player_selectable?: boolean;
  disabled?: boolean;
  hero_type?: string;
  complexity?: number;
  tags?: string[];
  description?: {
    role?: string;
    playstyle?: string;
  };
  images?: {
    icon_hero_card_webp?: string;
    icon_hero_card?: string;
  };
};

type RawUpgradeItem = {
  id: number;
  name: string;
  cost?: number;
  item_slot_type?: "weapon" | "vitality" | "spirit";
  shop_image_webp?: string;
  shop_image?: string;
  image_webp?: string;
  image?: string;
};

type RawMatchMetadataResponse = {
  match_info?: {
    match_id: number;
    duration_s: number;
    start_time: number;
    winning_team: number;
    average_badge_team0?: number | null;
    average_badge_team1?: number | null;
    game_mode?: number | string | null;
    match_mode?: number | string | null;
    players?: {
      account_id: number;
      player_slot: number;
      team: number;
      hero_id: number;
      level: number;
      kills: number;
      deaths: number;
      assists: number;
      net_worth: number;
      last_hits: number;
      denies: number;
      assigned_lane?: number;
      items?: {
        item_id: number;
        upgrade_id?: number;
        sold_time_s: number;
        game_time_s: number;
      }[];
      stats?: {
        player_damage?: number;
        boss_damage?: number;
        player_healing?: number;
        player_damage_taken?: number;
        creep_kills?: number;
        neutral_kills?: number;
      }[];
    }[];
  };
};

export interface PlayerCandidate {
  accountId: number;
  steamId64: string;
  personaName: string;
  avatarUrl: string | null;
  profileUrl: string | null;
  countryCode: string | null;
  matchesLast30d: number | null;
  badgeLabel: string | null;
  badgeImage: string | null;
  fromLocalDb?: boolean;
}

export interface PlayerHeroSummary {
  heroId: number;
  heroName: string;
  heroImage: string | null;
  heroType: string | null;
  matchesPlayed: number;
  wins: number;
  winRate: number;
  kills: number;
  deaths: number;
  assists: number;
  timePlayedSeconds: number;
  netWorthPerMin: number;
  damagePerMin: number;
  objDamagePerMin: number;
  damageTakenPerMin: number;
  damageMitigatedPerMin: number;
  lastHitsPerMin: number;
  deniesPerMin: number;
  creepsPerMin: number;
  damagePerSoul: number;
  accuracy: number;
  critShotRate: number;
}

export interface PlayerMatchSummary {
  matchId: number;
  heroId: number;
  heroName: string;
  heroImage: string | null;
  won: boolean;
  kills: number;
  deaths: number;
  assists: number;
  lastHits: number;
  denies: number;
  netWorth: number;
  durationSeconds: number;
  startTime: number;
}

export interface PlayerProfilePayload {
  accountId: number;
  steamId64: string;
  personaName: string;
  avatarUrl: string | null;
  profileUrl: string | null;
  countryCode: string | null;
  rankLabel: string | null;
  rankImage: string | null;
  summary: {
    totalMatches: number;
    totalWins: number;
    winRate: number;
    totalKills: number;
    totalDeaths: number;
    totalAssists: number;
  };
  topHeroes: PlayerHeroSummary[];
  recentMatches: PlayerMatchSummary[];
}

export interface ScoreboardItem {
  id: number;
  name: string;
  cost: number | null;
  slot: "weapon" | "vitality" | "spirit" | null;
  image: string | null;
}

export interface ScoreboardPlayer {
  accountId: number;
  steamId64: string;
  personaName: string;
  avatarUrl: string | null;
  team: 0 | 1;
  heroId: number;
  heroName: string;
  heroImage: string | null;
  level: number;
  kills: number;
  deaths: number;
  assists: number;
  netWorth: number;
  soulsPerMin: number;
  lastHits: number;
  denies: number;
  playerDamage: number;
  objectiveDamage: number;
  healing: number;
  damageTaken: number;
  items: ScoreboardItem[];
}

export interface ScoreboardTeamSummary {
  team: 0 | 1;
  name: string;
  won: boolean;
  badgeLabel: string | null;
  badgeImage: string | null;
  totals: {
    kills: number;
    deaths: number;
    assists: number;
    netWorth: number;
    playerDamage: number;
    objectiveDamage: number;
  };
  players: ScoreboardPlayer[];
}

export interface MatchScoreboardPayload {
  matchId: number;
  durationSeconds: number;
  startTime: number;
  winningTeam: 0 | 1;
  teams: [ScoreboardTeamSummary, ScoreboardTeamSummary];
}

export function accountIdToSteamId64(accountId: number): string {
  return (STEAM_ID64_BASE + BigInt(accountId)).toString();
}

export function steamId64ToAccountId(steamId64: string): number | null {
  try {
    const diff = BigInt(steamId64) - STEAM_ID64_BASE;
    if (diff <= BigInt(0) || diff > BigInt(4294967295)) return null;
    return Number(diff);
  } catch {
    return null;
  }
}

export function formatRankFromBadge(
  badge?: number | null,
  rank?: number | null,
  subrank?: number | null
): { label: string | null; image: string | null } {
  let r = rank ?? null;
  let sr = subrank ?? null;
  if ((!r || !sr) && badge && badge > 0) {
    r = Math.floor(badge / 10);
    sr = badge % 10;
  }
  if (!r || !RANK_TIERS[r]) return { label: null, image: null };
  const tier = RANK_TIERS[r];
  const validSubrank = sr && sr >= 1 && sr <= 6 ? sr : null;
  return {
    label: validSubrank ? `${tier} ${validSubrank}` : tier,
    image: validSubrank
      ? `${DEADLOCK_API}/assets/ranks/${r}/${validSubrank}/image?format=webp`
      : null,
  };
}

export async function fetchDeadlockJson<T>(
  url: string,
  revalidate = 120
): Promise<T | null> {
  try {
    const res = await fetch(url, {
      next: { revalidate },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function resolveSteamVanityUrl(
  vanity: string
): Promise<string | null> {
  const key = process.env.STEAM_API_KEY;
  if (!key) return null;
  const data = await fetchDeadlockJson<{
    response?: { success?: number; steamid?: string };
  }>(
    `https://api.steampowered.com/ISteamUser/ResolveVanityURL/v1/?key=${encodeURIComponent(
      key
    )}&vanityurl=${encodeURIComponent(vanity)}`,
    300
  );
  if (data?.response?.success === 1 && data.response.steamid) {
    return data.response.steamid;
  }
  return null;
}

async function fetchSteamWebProfile(steamId64: string) {
  const key = process.env.STEAM_API_KEY;
  if (!key) return null;
  const data = await fetchDeadlockJson<{
    response?: {
      players?: {
        personaname?: string;
        avatarfull?: string;
        avatarmedium?: string;
        profileurl?: string;
        loccountrycode?: string;
      }[];
    };
  }>(
    `https://api.steampowered.com/ISteamUser/GetPlayerSummaries/v2/?key=${encodeURIComponent(
      key
    )}&steamids=${steamId64}`,
    300
  );
  return data?.response?.players?.[0] ?? null;
}

export async function loadFullProfile(
  accountId: number
): Promise<PlayerProfilePayload | null> {
  const steamId64 = accountIdToSteamId64(accountId);

  const [
    steamProfiles,
    rankData,
    heroStats,
    matchHistory,
    heroesAssets,
    localUser,
  ] = await Promise.all([
    fetchDeadlockJson<RawSteamSearchRow[]>(
      `${DEADLOCK_API}/players/steam?account_ids=${accountId}`,
      180
    ),
    fetchDeadlockJson<RawRankResponse>(
      `${DEADLOCK_API}/players/${accountId}/rank`,
      180
    ),
    fetchDeadlockJson<RawHeroStat[]>(
      `${DEADLOCK_API}/players/hero-stats?account_ids=${accountId}`,
      180
    ),
    fetchDeadlockJson<RawMatchHistoryRow[]>(
      `${DEADLOCK_API}/players/${accountId}/match-history`,
      120
    ),
    fetchDeadlockJson<RawHeroAsset[]>(`${DEADLOCK_API}/assets/heroes`, 3600),
    prisma.user.findUnique({ where: { steamId64 } }).catch(() => null),
  ]);

  const deadlockSteam = steamProfiles?.[0] ?? null;
  const webSteam = !deadlockSteam ? await fetchSteamWebProfile(steamId64) : null;

  if (
    !deadlockSteam &&
    !webSteam &&
    !localUser &&
    (!matchHistory || matchHistory.length === 0) &&
    (!heroStats || heroStats.length === 0)
  ) {
    return null;
  }

  const heroMap = new Map(
    (heroesAssets ?? []).map((hero) => [
      hero.id,
      {
        name: hero.name,
        heroType: hero.hero_type ?? null,
        image:
          hero.images?.icon_hero_card_webp ||
          hero.images?.icon_hero_card ||
          null,
      },
    ])
  );

  const statsList = heroStats ?? [];
  const totalMatches = statsList.reduce(
    (acc, s) => acc + (s.matches_played || 0),
    0
  );
  const totalWins = statsList.reduce((acc, s) => acc + (s.wins || 0), 0);
  const totalKills = statsList.reduce((acc, s) => acc + (s.kills || 0), 0);
  const totalDeaths = statsList.reduce((acc, s) => acc + (s.deaths || 0), 0);
  const totalAssists = statsList.reduce((acc, s) => acc + (s.assists || 0), 0);

  const topHeroes: PlayerHeroSummary[] = [...statsList]
    .sort((a, b) => b.matches_played - a.matches_played || b.wins - a.wins)
    .map((stat) => {
      const heroMeta = heroMap.get(stat.hero_id);
      return {
        heroId: stat.hero_id,
        heroName: heroMeta?.name ?? `Hero #${stat.hero_id}`,
        heroImage: heroMeta?.image ?? null,
        heroType: heroMeta?.heroType ?? null,
        matchesPlayed: stat.matches_played,
        wins: stat.wins,
        winRate:
          stat.matches_played > 0
            ? Math.round((stat.wins / stat.matches_played) * 1000) / 10
            : 0,
        kills: stat.kills,
        deaths: stat.deaths,
        assists: stat.assists,
        timePlayedSeconds: stat.time_played ?? 0,
        netWorthPerMin: Math.round(stat.networth_per_min ?? 0),
        damagePerMin: Math.round(stat.damage_per_min ?? 0),
        objDamagePerMin: Math.round(stat.obj_damage_per_min ?? 0),
        damageTakenPerMin: Math.round(stat.damage_taken_per_min ?? 0),
        damageMitigatedPerMin: Math.round(stat.damage_mitigated_per_min ?? 0),
        lastHitsPerMin: Math.round((stat.last_hits_per_min ?? 0) * 10) / 10,
        deniesPerMin: Math.round((stat.denies_per_min ?? 0) * 10) / 10,
        creepsPerMin: Math.round((stat.creeps_per_min ?? 0) * 10) / 10,
        damagePerSoul: Math.round((stat.damage_per_soul ?? 0) * 100) / 100,
        accuracy: Math.round((stat.accuracy ?? 0) * 1000) / 10,
        critShotRate: Math.round((stat.crit_shot_rate ?? 0) * 1000) / 10,
      };
    });

  const recentMatches: PlayerMatchSummary[] = [...(matchHistory ?? [])]
    .sort((a, b) => b.start_time - a.start_time)
    .map((m) => {
      const heroMeta = heroMap.get(m.hero_id);
      const won =
        typeof m.player_match_outcome === "number"
          ? m.player_match_outcome === 1
          : m.player_team === m.match_result;
      return {
        matchId: m.match_id,
        heroId: m.hero_id,
        heroName: heroMeta?.name ?? `Hero #${m.hero_id}`,
        heroImage: heroMeta?.image ?? null,
        won,
        kills: m.player_kills,
        deaths: m.player_deaths,
        assists: m.player_assists,
        lastHits: m.last_hits ?? 0,
        denies: m.denies ?? 0,
        netWorth: m.net_worth,
        durationSeconds: m.match_duration_s,
        startTime: m.start_time,
      };
    });

  const rankFormatted = formatRankFromBadge(
    rankData?.badge,
    rankData?.rank,
    rankData?.subrank
  );

  return {
    accountId,
    steamId64,
    personaName:
      deadlockSteam?.personaname ||
      webSteam?.personaname ||
      localUser?.personaName ||
      `Player #${accountId}`,
    avatarUrl:
      deadlockSteam?.avatarfull ||
      deadlockSteam?.avatarmedium ||
      deadlockSteam?.avatar ||
      webSteam?.avatarfull ||
      webSteam?.avatarmedium ||
      localUser?.avatarUrl ||
      null,
    profileUrl:
      deadlockSteam?.profileurl ||
      webSteam?.profileurl ||
      localUser?.profileUrl ||
      `https://steamcommunity.com/profiles/${steamId64}`,
    countryCode:
      deadlockSteam?.countrycode || webSteam?.loccountrycode || null,
    rankLabel: rankFormatted.label,
    rankImage: rankFormatted.image,
    summary: {
      totalMatches,
      totalWins,
      winRate:
        totalMatches > 0
          ? Math.round((totalWins / totalMatches) * 1000) / 10
          : 0,
      totalKills,
      totalDeaths,
      totalAssists,
    },
    topHeroes,
    recentMatches,
  };
}

export async function loadMatchScoreboard(
  matchId: number
): Promise<MatchScoreboardPayload | null> {
  const [metadata, heroesAssets, upgradeItems] = await Promise.all([
    fetchDeadlockJson<RawMatchMetadataResponse>(
      `${DEADLOCK_API}/matches/${matchId}/metadata`,
      3600
    ),
    fetchDeadlockJson<RawHeroAsset[]>(`${DEADLOCK_API}/assets/heroes`, 3600),
    fetchDeadlockJson<RawUpgradeItem[]>(
      `${DEADLOCK_API}/assets/items/by-type/upgrade`,
      3600
    ),
  ]);

  const info = metadata?.match_info;
  if (!info || !info.players || info.players.length === 0) {
    return null;
  }

  const accountIds = [
    ...new Set(info.players.map((p) => p.account_id).filter((id) => id > 0)),
  ];

  const steamProfiles =
    accountIds.length > 0
      ? await fetchDeadlockJson<RawSteamSearchRow[]>(
          `${DEADLOCK_API}/players/steam?account_ids=${accountIds.join(",")}`,
          1800
        )
      : [];

  const profileByAccount = new Map(
    (steamProfiles ?? []).map((p) => [p.account_id, p])
  );
  const heroById = new Map(
    (heroesAssets ?? []).map((h) => [
      h.id,
      {
        name: h.name,
        image: h.images?.icon_hero_card_webp || h.images?.icon_hero_card || null,
      },
    ])
  );
  const itemById = new Map((upgradeItems ?? []).map((item) => [item.id, item]));

  const durationMinutes = Math.max(1, info.duration_s / 60);
  const winningTeam: 0 | 1 = info.winning_team === 1 ? 1 : 0;

  const formattedPlayers: ScoreboardPlayer[] = info.players.map((p) => {
    const team: 0 | 1 = p.team === 1 ? 1 : 0;
    const steam = profileByAccount.get(p.account_id);
    const hero = heroById.get(p.hero_id);
    const finalStat = p.stats?.[p.stats.length - 1];

    // Keep final held upgrade items (sold_time_s === 0) that exist in the upgrade catalog
    const seenItemIds = new Set<number>();
    const items: ScoreboardItem[] = [];
    for (const rawItem of p.items ?? []) {
      if (rawItem.sold_time_s !== 0) continue;
      if (seenItemIds.has(rawItem.item_id)) continue;
      const catalogItem = itemById.get(rawItem.item_id);
      if (!catalogItem) continue;
      seenItemIds.add(rawItem.item_id);
      items.push({
        id: catalogItem.id,
        name: catalogItem.name,
        cost: catalogItem.cost ?? null,
        slot: catalogItem.item_slot_type ?? null,
        image:
          catalogItem.shop_image_webp ||
          catalogItem.shop_image ||
          catalogItem.image_webp ||
          catalogItem.image ||
          null,
      });
    }

    return {
      accountId: p.account_id,
      steamId64: accountIdToSteamId64(p.account_id),
      personaName: steam?.personaname || `Player #${p.account_id}`,
      avatarUrl: steam?.avatarmedium || steam?.avatar || null,
      team,
      heroId: p.hero_id,
      heroName: hero?.name ?? `Hero #${p.hero_id}`,
      heroImage: hero?.image ?? null,
      level: p.level ?? 1,
      kills: p.kills ?? 0,
      deaths: p.deaths ?? 0,
      assists: p.assists ?? 0,
      netWorth: p.net_worth ?? 0,
      soulsPerMin: Math.round((p.net_worth ?? 0) / durationMinutes),
      lastHits: p.last_hits ?? 0,
      denies: p.denies ?? 0,
      playerDamage: Math.round(finalStat?.player_damage ?? 0),
      objectiveDamage: Math.round(finalStat?.boss_damage ?? 0),
      healing: Math.round(finalStat?.player_healing ?? 0),
      damageTaken: Math.round(finalStat?.player_damage_taken ?? 0),
      items: items.slice(0, 12),
    };
  });

  function buildTeamSummary(
    team: 0 | 1,
    name: string,
    badgeRaw?: number | null
  ): ScoreboardTeamSummary {
    const teamPlayers = formattedPlayers
      .filter((p) => p.team === team)
      .sort((a, b) => b.netWorth - a.netWorth);
    const badge = formatRankFromBadge(badgeRaw);
    return {
      team,
      name,
      won: winningTeam === team,
      badgeLabel: badge.label,
      badgeImage: badge.image,
      totals: {
        kills: teamPlayers.reduce((sum, p) => sum + p.kills, 0),
        deaths: teamPlayers.reduce((sum, p) => sum + p.deaths, 0),
        assists: teamPlayers.reduce((sum, p) => sum + p.assists, 0),
        netWorth: teamPlayers.reduce((sum, p) => sum + p.netWorth, 0),
        playerDamage: teamPlayers.reduce((sum, p) => sum + p.playerDamage, 0),
        objectiveDamage: teamPlayers.reduce(
          (sum, p) => sum + p.objectiveDamage,
          0
        ),
      },
      players: teamPlayers,
    };
  }

  return {
    matchId: info.match_id,
    durationSeconds: info.duration_s,
    startTime: info.start_time,
    winningTeam,
    teams: [
      buildTeamSummary(0, "The Amber Hand", info.average_badge_team0),
      buildTeamSummary(1, "The Sapphire Flame", info.average_badge_team1),
    ],
  };
}
