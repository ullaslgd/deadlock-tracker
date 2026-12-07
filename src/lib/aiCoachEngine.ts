import type {
  PlayerHeroSummary,
  PlayerProfilePayload,
} from "@/lib/deadlockPlayers";

export interface CoachHeroCatalogEntry {
  id: number;
  name: string;
  player_selectable?: boolean;
  disabled?: boolean;
  hero_type?: string;
  complexity?: number;
  description?: {
    role?: string;
    playstyle?: string;
  };
  images?: {
    icon_hero_card_webp?: string;
    icon_hero_card?: string;
  };
}

export interface CoachImprovement {
  id: string;
  title: string;
  priority: "high" | "medium" | "strength";
  metricLabel: string;
  summary: string;
  actionTip: string;
}

export interface CoachHeroFit {
  heroId: number;
  heroName: string;
  heroImage: string | null;
  heroType: string | null;
  fitScore: number;
  playedMatches: number;
  winRate: number | null;
  tag: "Best Comfort Pick" | "Playstyle Match" | "New Hero To Try";
  reason: string;
}

export interface CoachScoutingReport {
  accountId: number;
  personaName: string;
  avatarUrl: string | null;
  rankLabel: string | null;
  playstyleArchetype: string;
  playstyleSummary: string;
  metrics: {
    totalMatches: number;
    winRate: number;
    kda: number;
    avgSoulsPerMin: number;
    avgLastHitsPerMin: number;
    avgDeniesPerMin: number;
    avgDamagePerMin: number;
    avgObjDamagePerMin: number;
    avgDamageTakenPerMin: number;
    avgDamageMitigatedPerMin: number;
    avgDamagePerSoul: number;
    avgAccuracy: number;
    avgDeathsPerGame: number;
    avgAssistsPerGame: number;
    recentMatchesCount: number;
    recentWinRate: number;
    recentAvgDeaths: number;
    recentAvgSoulsPerMin: number;
  };
  improvements: CoachImprovement[];
  recommendedHeroes: CoachHeroFit[];
  openingMessage: string;
  suggestedPrompts: string[];
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function weightedAverage(
  heroes: PlayerHeroSummary[],
  selector: (hero: PlayerHeroSummary) => number
): number {
  let totalWeight = 0;
  let totalSum = 0;
  for (const hero of heroes) {
    const w = hero.matchesPlayed;
    if (w <= 0) continue;
    const val = selector(hero);
    if (!Number.isFinite(val)) continue;
    totalWeight += w;
    totalSum += val * w;
  }
  return totalWeight > 0 ? totalSum / totalWeight : 0;
}

function stripTags(raw?: string): string {
  if (!raw) return "";
  return raw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function buildCoachScoutingReport(
  profile: PlayerProfilePayload,
  heroCatalog: CoachHeroCatalogEntry[]
): CoachScoutingReport {
  const heroes = profile.topHeroes;
  const totalMatches = Math.max(
    1,
    profile.summary.totalMatches ||
      heroes.reduce((sum, h) => sum + h.matchesPlayed, 0)
  );

  const avgSoulsPerMin = Math.round(
    weightedAverage(heroes, (h) => h.netWorthPerMin)
  );
  const avgLastHitsPerMin = round1(
    weightedAverage(heroes, (h) => h.lastHitsPerMin)
  );
  const avgDeniesPerMin = round1(
    weightedAverage(heroes, (h) => h.deniesPerMin)
  );
  const avgDamagePerMin = Math.round(
    weightedAverage(heroes, (h) => h.damagePerMin)
  );
  const avgObjDamagePerMin = Math.round(
    weightedAverage(heroes, (h) => h.objDamagePerMin)
  );
  const avgDamageTakenPerMin = Math.round(
    weightedAverage(heroes, (h) => h.damageTakenPerMin)
  );
  const avgDamageMitigatedPerMin = Math.round(
    weightedAverage(heroes, (h) => h.damageMitigatedPerMin)
  );
  const avgDamagePerSoul = round2(
    weightedAverage(heroes, (h) => h.damagePerSoul)
  );
  const avgAccuracy = round1(weightedAverage(heroes, (h) => h.accuracy));

  const avgKillsPerGame = round1(profile.summary.totalKills / totalMatches);
  const avgDeathsPerGame = round1(profile.summary.totalDeaths / totalMatches);
  const avgAssistsPerGame = round1(profile.summary.totalAssists / totalMatches);
  const kda = round2(
    (profile.summary.totalKills + profile.summary.totalAssists) /
      Math.max(1, profile.summary.totalDeaths)
  );

  // Recent 15 matches slice
  const recent = profile.recentMatches.slice(0, 15);
  const recentWins = recent.filter((m) => m.won).length;
  const recentWinRate =
    recent.length > 0 ? round1((recentWins / recent.length) * 100) : 0;
  const recentAvgDeaths =
    recent.length > 0
      ? round1(recent.reduce((s, m) => s + m.deaths, 0) / recent.length)
      : avgDeathsPerGame;
  const recentAvgSoulsPerMin =
    recent.length > 0
      ? Math.round(
          recent.reduce(
            (s, m) => s + m.netWorth / Math.max(1, m.durationSeconds / 60),
            0
          ) / recent.length
        )
      : avgSoulsPerMin;

  // Analyze performance by hero archetype
  const byType = new Map<
    string,
    { matches: number; wins: number; assists: number; kills: number }
  >();
  for (const h of heroes) {
    const type = (h.heroType || "unknown").toLowerCase();
    const entry = byType.get(type) ?? {
      matches: 0,
      wins: 0,
      assists: 0,
      kills: 0,
    };
    entry.matches += h.matchesPlayed;
    entry.wins += h.wins;
    entry.assists += h.assists;
    entry.kills += h.kills;
    byType.set(type, entry);
  }

  let bestType = "balanced";
  let bestTypeScore = -1;
  for (const [type, data] of byType.entries()) {
    if (type === "unknown" || data.matches < 3) continue;
    const wr = data.wins / data.matches;
    const score = wr * 100 + Math.min(20, data.matches * 0.5);
    if (score > bestTypeScore) {
      bestTypeScore = score;
      bestType = type;
    }
  }

  // Classify Playstyle Archetype
  let playstyleArchetype = "Adaptive All-Rounder";
  let playstyleSummary =
    "You balance skirmishing, lane farm, and team utility without locking into a single extreme.";

  if (avgAssistsPerGame >= 10 && avgDamageMitigatedPerMin >= 140) {
    playstyleArchetype = "Teamfight Anchor & Initiator";
    playstyleSummary = `You average ${avgAssistsPerGame} assists/game and mitigate ${avgDamageMitigatedPerMin} dmg/min—you thrive setting up fights and absorbing pressure for your team.`;
  } else if (avgAccuracy >= 42 && avgSoulsPerMin >= 960) {
    playstyleArchetype = "Precision Gun Carry";
    playstyleSummary = `With ${avgAccuracy}% weapon accuracy and ${avgSoulsPerMin} souls/min, your mechanics shine on sustained gun carries that scale with Weapon items.`;
  } else if (avgObjDamagePerMin >= 110 && avgSoulsPerMin >= 950) {
    playstyleArchetype = "Macro Objective Pusher";
    playstyleSummary = `At ${avgObjDamagePerMin} objective dmg/min and ${avgSoulsPerMin} souls/min, you convert map control directly into Guardians, Walkers, and lane pressure.`;
  } else if (avgKillsPerGame >= 6.5 && avgDamagePerMin >= 360) {
    playstyleArchetype = "Aggressive Skirmisher";
    playstyleSummary = `Averaging ${avgKillsPerGame} kills/game and ${avgDamagePerMin} dmg/min, you look for early picks and snowballs in mid-game fights.`;
  } else if (avgAssistsPerGame >= 9) {
    playstyleArchetype = "Playmaking Support / Bruiser";
    playstyleSummary = `Your ${avgAssistsPerGame} assists/game shows strong teamfight presence—utility, crowd-control, and Spirit/Vitality heroes maximize your impact.`;
  }

  // Build personalized improvements
  const improvements: CoachImprovement[] = [];

  // 1. Soul collection
  if (avgSoulsPerMin < 950) {
    improvements.push({
      id: "souls",
      title: "Collect More Souls & Last Hits",
      priority: avgSoulsPerMin < 850 ? "high" : "medium",
      metricLabel: `${avgSoulsPerMin.toLocaleString("en-US")} souls/min · ${avgLastHitsPerMin} LH/m`,
      summary: `Your soul income (${avgSoulsPerMin} souls/min, ${avgDeniesPerMin} denies/min) is below the 1,000+ souls/min benchmark for carrying mid-to-late fights.`,
      actionTip:
        "Clear T1/T2 neutral camps between lane waves, secure floating soul orbs aggressively, and buy Monster Rounds or Cultist Sacrifice early when roaming.",
    });
  } else {
    improvements.push({
      id: "souls",
      title: "Strong Soul Economy",
      priority: "strength",
      metricLabel: `${avgSoulsPerMin.toLocaleString("en-US")} souls/min · ${avgLastHitsPerMin} LH/m`,
      summary: `You farm consistently at ${avgSoulsPerMin} souls/min (${recentAvgSoulsPerMin} souls/min in your last ${recent.length} games).`,
      actionTip:
        "Keep converting that gold lead into timely 3,200/6,400-soul power spikes before contesting Mid Boss or Walkers.",
    });
  }

  // 2. Survivability / Deaths
  if (avgDeathsPerGame >= 5.2 || recentAvgDeaths >= 5.5) {
    improvements.push({
      id: "deaths",
      title: "Cut Unnecessary Deaths",
      priority: avgDeathsPerGame >= 6.2 || recentAvgDeaths >= 6.2 ? "high" : "medium",
      metricLabel: `${avgDeathsPerGame} deaths/game (recent: ${recentAvgDeaths})`,
      summary: `You take ${avgDamageTakenPerMin} dmg/min while mitigating ${avgDamageMitigatedPerMin} dmg/min, leading to ${avgDeathsPerGame} deaths per match.`,
      actionTip:
        "Don't push side lanes past river without mini-map info on enemy roamers, and slot a defensive Vitality counter (Reactive Barrier, Bullet/Spirit Resilience, or Counterspell) before your 3rd major offensive item.",
    });
  } else {
    improvements.push({
      id: "deaths",
      title: "Disciplined Positioning",
      priority: "strength",
      metricLabel: `${avgDeathsPerGame} deaths/game · ${kda} KDA`,
      summary: `Keeping deaths low at ${avgDeathsPerGame}/game lets you maintain map presence and avoid feeding comeback souls.`,
      actionTip:
        "Use that survival discipline to bait enemy ultimates and anchor objectives safely.",
    });
  }

  // 3. Objective Pressure
  if (avgObjDamagePerMin < 90) {
    improvements.push({
      id: "objectives",
      title: "Convert Kills Into Objectives",
      priority: avgObjDamagePerMin < 65 ? "high" : "medium",
      metricLabel: `${avgObjDamagePerMin} obj dmg/min`,
      summary: `Your objective damage (${avgObjDamagePerMin}/min) trails your hero fight output (${avgDamagePerMin} player dmg/min).`,
      actionTip:
        "Right after winning a lane trade or mid-game pick, immediately push the wave into Guardians/Walkers instead of backing with full HP or chasing deep into enemy jungle.",
    });
  } else {
    improvements.push({
      id: "objectives",
      title: "Reliable Objective Pressure",
      priority: "strength",
      metricLabel: `${avgObjDamagePerMin} obj dmg/min`,
      summary: `You deal ${avgObjDamagePerMin} objective damage/min, reliably turning picks into tower and Walker takes.`,
      actionTip:
        "Coordinate flex-slot timings with your team right after knocking down Walkers.",
    });
  }

  // 4. Combat Efficiency (Damage per soul & accuracy)
  if (avgDamagePerSoul > 0 && avgDamagePerSoul < 0.36) {
    improvements.push({
      id: "efficiency",
      title: "Convert Farm Into Fight Impact",
      priority: "medium",
      metricLabel: `${avgDamagePerSoul} dmg/soul · ${avgDamagePerMin} dmg/min`,
      summary: `Your damage-per-soul ratio (${avgDamagePerSoul}) shows you sometimes hold souls or build defensively without joining decisive skirmishes.`,
      actionTip:
        "Arrive at urn runs and lane pushes right after hitting a key 1,600 or 3,200 soul item spike.",
    });
  }

  // Sort high -> medium -> strength
  const order = { high: 0, medium: 1, strength: 2 };
  improvements.sort((a, b) => order[a.priority] - order[b.priority]);

  // Recommend heroes that fit the player's playstyle
  const playedById = new Map(heroes.map((h) => [h.heroId, h]));
  const playableCatalog = heroCatalog.filter(
    (h) => h.player_selectable !== false && !h.disabled
  );

  const scoredHeroes: CoachHeroFit[] = playableCatalog.map((hero) => {
    const played = playedById.get(hero.id);
    const type = (hero.hero_type || "").toLowerCase();
    let fitScore = 50;
    const reasons: string[] = [];

    if (type === "marksman") {
      if (avgAccuracy >= 38) {
        fitScore += 20;
        reasons.push(`your ${avgAccuracy}% accuracy translates directly into gun DPS`);
      }
      if (avgSoulsPerMin >= 920) {
        fitScore += 12;
        reasons.push(`your ${avgSoulsPerMin} souls/min funds Weapon scaling`);
      }
    } else if (type === "brawler") {
      if (avgDamageMitigatedPerMin >= 130 || avgAssistsPerGame >= 8) {
        fitScore += 22;
        reasons.push(
          `fits your frontline absorption (${avgDamageMitigatedPerMin} mitigated/m) and ${avgAssistsPerGame} assists/game`
        );
      }
      if (avgDeathsPerGame >= 5) {
        fitScore += 8;
        reasons.push("adds natural durability for aggressive engagements");
      }
    } else if (type === "healer") {
      if (avgAssistsPerGame >= 9) {
        fitScore += 24;
        reasons.push(`matches your team-first ${avgAssistsPerGame} assists/game tempo`);
      }
    } else if (type === "assassin") {
      if (avgKillsPerGame >= 5.5 || avgDamagePerMin >= 350) {
        fitScore += 20;
        reasons.push(`rewards your ${avgKillsPerGame} kills/game pick-hunting`);
      }
    } else if (type === "mystic") {
      if (avgDamagePerMin >= 330 || avgAssistsPerGame >= 8.5) {
        fitScore += 18;
        reasons.push("fits ability-combo and teamfight damage spacing");
      }
    }

    if (type && type === bestType) {
      fitScore += 12;
      reasons.push(`you already win strongly on ${type} heroes`);
    }

    let tag: CoachHeroFit["tag"] = "Playstyle Match";
    if (played && played.matchesPlayed >= 5) {
      if (played.winRate >= 52) {
        fitScore += Math.min(20, (played.winRate - 50) * 1.1 + played.matchesPlayed * 0.4);
        tag = "Best Comfort Pick";
        reasons.unshift(
          `you have a ${played.winRate.toFixed(1)}% win rate over ${played.matchesPlayed} matches`
        );
      } else if (played.winRate < 45) {
        fitScore -= 12;
      }
    } else if (!played || played.matchesPlayed <= 2) {
      tag = "New Hero To Try";
    }

    const fallbackRole = stripTags(hero.description?.role);
    const reason =
      reasons.length > 0
        ? `${hero.name} fits because ${reasons.slice(0, 2).join(" and ")}.`
        : fallbackRole ||
          `${hero.name} (${hero.hero_type || "Hero"}) complements your overall ${playstyleArchetype} tempo.`;

    return {
      heroId: hero.id,
      heroName: hero.name,
      heroImage:
        hero.images?.icon_hero_card_webp || hero.images?.icon_hero_card || null,
      heroType: hero.hero_type ?? null,
      fitScore: Math.min(99, Math.max(40, Math.round(fitScore))),
      playedMatches: played?.matchesPlayed ?? 0,
      winRate: played ? played.winRate : null,
      tag,
      reason,
    };
  });

  scoredHeroes.sort((a, b) => b.fitScore - a.fitScore);

  // Pick top 2 played comfort/match picks + top 2 fresh heroes to try (4 total)
  const comfortOrPlayed = scoredHeroes
    .filter((h) => h.playedMatches >= 3)
    .slice(0, 2);
  const freshPicks = scoredHeroes
    .filter((h) => h.playedMatches <= 2)
    .slice(0, 2);
  const recommendedHeroes = [...comfortOrPlayed, ...freshPicks];
  if (recommendedHeroes.length < 4) {
    const used = new Set(recommendedHeroes.map((h) => h.heroId));
    for (const candidate of scoredHeroes) {
      if (recommendedHeroes.length >= 4) break;
      if (!used.has(candidate.heroId)) {
        recommendedHeroes.push(candidate);
        used.add(candidate.heroId);
      }
    }
  }

  const topFocus = improvements
    .filter((i) => i.priority !== "strength")
    .slice(0, 2);

  const openingLines = [
    `I scanned your Deadlock profile (**${profile.personaName}**${
      profile.rankLabel ? ` · ${profile.rankLabel}` : ""
    }) across **${profile.summary.totalMatches} matches** (${profile.summary.winRate.toFixed(
      1
    )}% WR, **${kda} KDA**).`,
    ``,
    `Your playstyle profiles as **${playstyleArchetype}** — ${playstyleSummary}`,
    ``,
    topFocus.length > 0
      ? `**Top things to improve right now:**\n` +
        topFocus
          .map(
            (item) =>
              `- **${item.title}** (${item.metricLabel}): ${item.actionTip}`
          )
          .join("\n")
      : `**Your fundamentals look sharp** — your economy (${avgSoulsPerMin} souls/min) and survival (${avgDeathsPerGame} deaths/game) are ahead of curve.`,
    ``,
    `**Heroes that fit your playstyle:** ${recommendedHeroes
      .map(
        (h) =>
          `${h.heroName}${
            h.winRate !== null && h.playedMatches > 0
              ? ` (${h.winRate.toFixed(0)}% WR in ${h.playedMatches}g)`
              : " (new pick)"
          }`
      )
      .join(", ")}.`,
    ``,
    `Ask me anything below — e.g. how to collect more souls, why you're dying in recent matches, which hero fits you best, or ask about a specific hero!`,
  ];

  return {
    accountId: profile.accountId,
    personaName: profile.personaName,
    avatarUrl: profile.avatarUrl,
    rankLabel: profile.rankLabel,
    playstyleArchetype,
    playstyleSummary,
    metrics: {
      totalMatches: profile.summary.totalMatches,
      winRate: profile.summary.winRate,
      kda,
      avgSoulsPerMin,
      avgLastHitsPerMin,
      avgDeniesPerMin,
      avgDamagePerMin,
      avgObjDamagePerMin,
      avgDamageTakenPerMin,
      avgDamageMitigatedPerMin,
      avgDamagePerSoul,
      avgAccuracy,
      avgDeathsPerGame,
      avgAssistsPerGame,
      recentMatchesCount: recent.length,
      recentWinRate,
      recentAvgDeaths,
      recentAvgSoulsPerMin,
    },
    improvements,
    recommendedHeroes,
    openingMessage: openingLines.join("\n"),
    suggestedPrompts: [
      "What should I improve first?",
      "How can I collect more souls?",
      "Which hero fits my playstyle?",
      "Review my recent matches",
      "How do I die less?",
      "Check my objective & teamfight damage",
    ],
  };
}

export function generateCoachChatReply(params: {
  question: string;
  report: CoachScoutingReport;
  profile: PlayerProfilePayload;
  heroCatalog: CoachHeroCatalogEntry[];
}): string {
  const { question, report, profile, heroCatalog } = params;
  const q = question.trim().toLowerCase();
  const m = report.metrics;

  // Check if the user asked about a specific Deadlock hero
  const mentionedHero = heroCatalog.find((h) =>
    q.includes(h.name.toLowerCase())
  );
  if (mentionedHero) {
    const stat = profile.topHeroes.find((h) => h.heroId === mentionedHero.id);
    const fit = report.recommendedHeroes.find(
      (h) => h.heroId === mentionedHero.id
    );

    if (stat) {
      const kdaHero = round2(
        (stat.kills + stat.assists) / Math.max(1, stat.deaths)
      );
      const soulDelta = stat.netWorthPerMin - m.avgSoulsPerMin;
      const soulNote =
        soulDelta >= 40
          ? `above your ${m.avgSoulsPerMin} avg`
          : soulDelta <= -40
            ? `below your ${m.avgSoulsPerMin} avg — grab more camps between waves`
            : `right around your ${m.avgSoulsPerMin} avg`;

      return [
        `Here is your breakdown on **${stat.heroName}**:`,
        `- **Record:** ${stat.wins}W – ${
          stat.matchesPlayed - stat.wins
        }L (**${stat.winRate.toFixed(1)}% WR** across ${
          stat.matchesPlayed
        } matches, **${kdaHero} KDA**)`,
        `- **Soul Income:** ${stat.netWorthPerMin} souls/min (${soulNote}) · ${stat.lastHitsPerMin} LH/m · ${stat.deniesPerMin} denies/m`,
        `- **Combat & Macro:** ${stat.damagePerMin} player dmg/min · ${stat.objDamagePerMin} obj dmg/min · ${stat.accuracy}% weapon accuracy`,
        ``,
        stat.winRate >= 53
          ? `**Coach Verdict:** ${stat.heroName} is one of your strongest comfort picks. Keep locking ${stat.heroName} when you want consistent MMR gains, and use our Match Builder for lobby-specific counter items.`
          : stat.netWorthPerMin < 920
            ? `**Coach Verdict:** To boost your ${stat.heroName} win rate, push your farming from ${stat.netWorthPerMin} toward 1,000+ souls/min before forcing mid-game fights.`
            : `**Coach Verdict:** Your farm on ${stat.heroName} is solid—focus on pairing ${stat.heroName}'s mid-game spikes with cleaner objective conversions (${stat.objDamagePerMin} obj dmg/min currently).`,
      ].join("\n");
    }

    const desc = stripTags(mentionedHero.description?.playstyle || mentionedHero.description?.role);
    return [
      `You haven't recorded matches on **${mentionedHero.name}** (${
        mentionedHero.hero_type || "Hero"
      }) yet in your Deadlock API history.`,
      fit
        ? `**Fit Score: ${fit.fitScore}/100** — ${fit.reason}`
        : `With your **${report.playstyleArchetype}** profile (${m.avgAccuracy}% accuracy, ${m.avgAssistsPerGame} assists/game, ${m.avgSoulsPerMin} souls/min), ${mentionedHero.name} ${
            desc ? `(${desc}) ` : ""
          }can work well if you lean into their ${
            mentionedHero.hero_type || "core"
          } strengths.`,
    ].join("\n\n");
  }

  // 1. Souls / Farming / Economy
  if (
    /soul|farm|net ?worth|last ?hit|den(y|ies)|gold|money|rich|income|camp|wave/.test(
      q
    )
  ) {
    const lowFarmRecent = [...profile.recentMatches]
      .slice(0, 15)
      .sort(
        (a, b) =>
          a.netWorth / Math.max(1, a.durationSeconds / 60) -
          b.netWorth / Math.max(1, b.durationSeconds / 60)
      )[0];

    const bestFarmHero = [...profile.topHeroes]
      .filter((h) => h.matchesPlayed >= 2)
      .sort((a, b) => b.netWorthPerMin - a.netWorthPerMin)[0];

    return [
      `**Soul Economy Audit for ${profile.personaName}:**`,
      `- **Career Avg:** **${m.avgSoulsPerMin.toLocaleString("en-US")} souls/min** (${m.avgLastHitsPerMin} last hits/min · ${m.avgDeniesPerMin} denies/min)`,
      `- **Recent ${m.recentMatchesCount} Matches:** **${m.recentAvgSoulsPerMin.toLocaleString("en-US")} souls/min**`,
      bestFarmHero
        ? `- **Best Farming Hero:** ${bestFarmHero.heroName} at **${bestFarmHero.netWorthPerMin} souls/min**`
        : null,
      lowFarmRecent
        ? `- **Low-Farm Game Example:** Match #${lowFarmRecent.matchId} (${lowFarmRecent.heroName}) finished at ${Math.round(
            lowFarmRecent.netWorth / Math.max(1, lowFarmRecent.durationSeconds / 60)
          )} souls/min`
        : null,
      ``,
      `**How to collect more souls every match:**`,
      `1. **Never miss the 2-to-8 minute wave + small camp cycle:** Shove your lane wave first, immediately clear the nearby T1/T2 camp, and return before the next wave dies to your Guardian.`,
      `2. **Prioritize soul orbs over risky poke:** At ${m.avgDeniesPerMin} denies/min, shooting enemy orbs and securing yours swings lane net worth faster than forcing low-percentage kills.`,
      `3. **Slot a farming catalyst when behind:** Buy **Monster Rounds** or **Cultist Sacrifice** early so camp clears take seconds instead of draining HP and tempo.`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  // 2. Hero Recommendations / Playstyle Fit
  if (
    /hero|main|playstyle|fit|recommend|pick|character|roster|who should/.test(
      q
    )
  ) {
    const worstPlayed = [...profile.topHeroes]
      .filter((h) => h.matchesPlayed >= 5)
      .sort((a, b) => a.winRate - b.winRate)[0];

    return [
      `Your gameplay DNA fits **${report.playstyleArchetype}** (${report.playstyleSummary}).`,
      ``,
      `**Top Hero Fits Based on Your Stats:**`,
      ...report.recommendedHeroes.map(
        (h) =>
          `- **${h.heroName}** (${h.tag} · ${h.fitScore}% fit${
            h.winRate !== null && h.playedMatches > 0
              ? ` · ${h.winRate.toFixed(1)}% WR in ${h.playedMatches}g`
              : ""
          }): ${h.reason}`
      ),
      worstPlayed && worstPlayed.winRate < 45
        ? `\n**Hero Holding You Back:** Consider dropping or reworking **${worstPlayed.heroName}** for now (${worstPlayed.winRate.toFixed(
            1
          )}% WR across ${worstPlayed.matchesPlayed} matches) until you tighten its itemization.`
        : "",
    ]
      .filter(Boolean)
      .join("\n");
  }

  // 3. Deaths / Survivability
  if (
    /die|death|dying|survive|feed|kill(ed)?|position|defen|tank|vitality|armor/.test(
      q
    )
  ) {
    const highDeathMatch = [...profile.recentMatches]
      .slice(0, 15)
      .sort((a, b) => b.deaths - a.deaths)[0];

    return [
      `**Survivability Breakdown:**`,
      `- **Career Deaths:** **${m.avgDeathsPerGame}/game** (${m.kda} KDA)`,
      `- **Recent ${m.recentMatchesCount} Games:** **${m.recentAvgDeaths} deaths/game**`,
      `- **Damage Taken vs Mitigated:** ${m.avgDamageTakenPerMin} taken/min vs **${m.avgDamageMitigatedPerMin} mitigated/min**`,
      highDeathMatch
        ? `- **Toughest Recent Match:** Match #${highDeathMatch.matchId} (${highDeathMatch.heroName}) with **${highDeathMatch.deaths} deaths**`
        : null,
      ``,
      `**3 Ways to Cut Deaths Immediately:**`,
      `1. **Respect missing-hero timers:** If 2+ enemies disappear from minimap while you're past river, shove one wave and rotate to camps or safe lanes.`,
      `2. **Don't delay Vitality counters:** Against hook/CC comps pick **Reactive Barrier** early; against gun carries slot **Bullet Resilience** or **Metal Skin** before pushing Tier 2s.`,
      `3. **Save 1 stamina bar for disengage:** Entering a fight with 0 stamina guarantees you get chased down after abilities go on cooldown.`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  // 4. Recent Matches / Form
  if (
    /recent|match|history|streak|trend|form|last|win ?rate|climb|mmr/.test(q)
  ) {
    const wins = profile.recentMatches.slice(0, 15).filter((x) => x.won).length;
    const count = m.recentMatchesCount;
    const delta = round1(m.recentWinRate - m.winRate);

    return [
      `**Recent Form Report (Last ${count} Matches):**`,
      `- **Recent Record:** **${wins}W – ${
        count - wins
      }L (${m.recentWinRate.toFixed(1)}% WR)** — ${
        delta >= 2
          ? `trending **+${delta}%** above your ${m.winRate.toFixed(1)}% career average`
          : delta <= -2
            ? `dipping **${delta}%** below your ${m.winRate.toFixed(1)}% career average`
            : `steady near your ${m.winRate.toFixed(1)}% career average`
      }.`,
      `- **Recent Souls/min:** ${m.recentAvgSoulsPerMin.toLocaleString(
        "en-US"
      )} vs ${m.avgSoulsPerMin.toLocaleString("en-US")} career`,
      `- **Recent Deaths/game:** ${m.recentAvgDeaths} vs ${m.avgDeathsPerGame} career`,
      ``,
      m.recentAvgDeaths > m.avgDeathsPerGame + 0.4
        ? `Your recent dip correlates with extra deaths (${m.recentAvgDeaths}/game). Slow down mid-game solo pushes and group around Walker timers.`
        : m.recentAvgSoulsPerMin < m.avgSoulsPerMin - 50
          ? `Your farm dropped recently (${m.recentAvgSoulsPerMin} souls/min). Focus on lane waves + side camps in minutes 4–12.`
          : `Keep leaning into your top comfort picks (${report.recommendedHeroes
              .slice(0, 2)
              .map((h) => h.heroName)
              .join(" & ")}) and review any loss scoreboards on your Profile to spot enemy carries you didn't counter-build.`,
    ].join("\n");
  }

  // 5. Objectives / Damage / Aim
  if (/objective|walker|guardian|patron|damage|aim|accuracy|crit|push/.test(q)) {
    return [
      `**Combat & Objective Output:**`,
      `- **Player Damage:** **${m.avgDamagePerMin}/min** (${m.avgDamagePerSoul} damage per soul spent)`,
      `- **Objective Damage:** **${m.avgObjDamagePerMin}/min**`,
      `- **Weapon Accuracy:** **${m.avgAccuracy}%**`,
      ``,
      m.avgObjDamagePerMin < 90
        ? `**Action Plan:** Your objective damage (${m.avgObjDamagePerMin}/min) is your easiest macro upgrade. After winning a duel, stay 8 extra seconds with your wave to melt the Guardian or Walker before resetting.`
        : `**Action Plan:** You already pressure structures well (${m.avgObjDamagePerMin} obj dmg/min). Pair that with **${
            m.avgAccuracy >= 40 ? "Headshot / Crippling Headshot" : "Spirit shred & teamfight utility"
          }** to turn tower sieges into team wipes.`,
    ].join("\n");
  }

  // Default: Comprehensive prioritized improvement plan
  return [
    `**Personalized Coaching Plan for ${profile.personaName} (${report.playstyleArchetype}):**`,
    ...report.improvements.map(
      (item, idx) =>
        `${idx + 1}. **${item.title}** (${item.metricLabel}) — ${item.actionTip}`
    ),
    ``,
    `**Best-Fit Heroes for You:** ${report.recommendedHeroes
      .map((h) => `**${h.heroName}** (${h.tag})`)
      .join(" · ")}`,
  ].join("\n");
}
