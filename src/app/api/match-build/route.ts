import { NextRequest, NextResponse } from "next/server";
import {
  generateMatchBuild,
  type ApiHero,
  type ApiUpgradeItem,
  type PlaystyleMode,
  type RawHeroBuildRow,
} from "@/lib/matchBuildEngine";

const API_BASE = "https://api.deadlock-api.com/v1";

const VALID_PLAYSTYLES = new Set<PlaystyleMode>([
  "balanced",
  "weapon",
  "spirit",
  "survivability",
]);

async function fetchJson<T>(url: string, revalidateSeconds: number): Promise<T> {
  const response = await fetch(url, {
    next: { revalidate: revalidateSeconds },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    throw new Error(`Deadlock API returned ${response.status} for ${url}`);
  }
  return response.json();
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const payload = body as {
    heroId?: unknown;
    enemyHeroIds?: unknown;
    playstyle?: unknown;
  };

  const heroId = Number(payload.heroId);
  if (!Number.isInteger(heroId) || heroId <= 0) {
    return NextResponse.json(
      { error: "Please select a valid hero." },
      { status: 400 }
    );
  }

  if (!Array.isArray(payload.enemyHeroIds)) {
    return NextResponse.json(
      { error: "enemyHeroIds must be an array of hero IDs." },
      { status: 400 }
    );
  }

  const enemyHeroIds = [
    ...new Set(
      payload.enemyHeroIds
        .map((id) => Number(id))
        .filter((id) => Number.isInteger(id) && id > 0)
    ),
  ];

  if (enemyHeroIds.length !== 6) {
    return NextResponse.json(
      { error: "Please select 6 unique enemy heroes." },
      { status: 400 }
    );
  }

  const playstyle: PlaystyleMode =
    typeof payload.playstyle === "string" &&
    VALID_PLAYSTYLES.has(payload.playstyle as PlaystyleMode)
      ? (payload.playstyle as PlaystyleMode)
      : "balanced";

  try {
    const [heroes, upgrades, heroBuilds] = await Promise.all([
      fetchJson<ApiHero[]>(`${API_BASE}/assets/heroes`, 3600),
      fetchJson<ApiUpgradeItem[]>(
        `${API_BASE}/assets/items/by-type/upgrade`,
        3600
      ),
      fetchJson<RawHeroBuildRow[]>(
        `${API_BASE}/builds?hero_id=${heroId}&only_latest=true&sort_by=weekly_favorites&sort_direction=desc&limit=6&language=0`,
        900
      ).catch(() => [] as RawHeroBuildRow[]),
    ]);

    const playableHeroes = heroes.filter(
      (hero) => hero.player_selectable && !hero.disabled
    );
    const heroById = new Map(playableHeroes.map((hero) => [hero.id, hero]));

    const playerHero = heroById.get(heroId);
    if (!playerHero) {
      return NextResponse.json(
        { error: "Selected hero was not found in active roster." },
        { status: 404 }
      );
    }

    const enemyHeroes = enemyHeroIds
      .map((id) => heroById.get(id))
      .filter((hero): hero is ApiHero => Boolean(hero));

    if (enemyHeroes.length !== 6) {
      return NextResponse.json(
        { error: "One or more selected enemy heroes could not be found." },
        { status: 404 }
      );
    }

    const matchBuild = generateMatchBuild({
      playerHero,
      enemyHeroes,
      upgrades,
      heroBuilds,
      playstyle,
    });

    return NextResponse.json(matchBuild);
  } catch (error) {
    console.error("Match build generation error:", error);
    return NextResponse.json(
      { error: "Unable to generate custom match build right now." },
      { status: 502 }
    );
  }
}
