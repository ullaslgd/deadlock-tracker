import { itemGuides } from "@/app/items/guides";

export type PlaystyleMode = "balanced" | "weapon" | "spirit" | "survivability";

export interface PopularItemStat {
  item_id: number;
  class_name: string;
  pick_pct: number;
  winrate_pct: number;
}

export interface ApiHero {
  id: number;
  name: string;
  class_name: string;
  player_selectable: boolean;
  disabled: boolean;
  hero_type?: string;
  complexity?: number;
  tags?: string[];
  description?: {
    role?: string;
    playstyle?: string;
  };
  starting_stats?: Record<string, { value?: number }>;
  popular_items?: {
    early_game?: PopularItemStat[];
    mid_game?: PopularItemStat[];
    late_game?: PopularItemStat[];
  };
  images?: {
    icon_hero_card_webp?: string;
    icon_hero_card?: string;
    top_bar_vertical_image_webp?: string;
    top_bar_vertical_image?: string;
  };
}

export interface ApiUpgradeItem {
  id: number;
  name: string;
  class_name: string;
  type?: string;
  disabled?: boolean;
  shopable?: boolean;
  cost?: number;
  item_tier?: number;
  item_slot_type?: "weapon" | "vitality" | "spirit";
  is_active_item?: boolean;
  shop_image_webp?: string;
  shop_image?: string;
  image_webp?: string;
  image?: string;
  description?: {
    desc?: string;
  };
  properties?: Record<
    string,
    { label?: string; value?: string | number; postfix?: string }
  >;
  tooltip_sections?: {
    section_attributes?: { loc_string?: string }[];
  }[];
}

export interface RawHeroBuildRow {
  num_weekly_favorites?: number | null;
  num_favorites?: number | null;
  hero_build: {
    hero_build_id: number;
    hero_id: number;
    name: string;
    details?: {
      mod_categories?: {
        name: string;
        optional?: boolean | null;
        mods?: { ability_id: number; annotation?: string | null }[];
      }[];
    };
  };
}

export type ThreatKey =
  | "bullet"
  | "spirit"
  | "healing"
  | "cc"
  | "aerialMobility"
  | "frontline";

export type ThreatScores = Record<ThreatKey, number>;

export interface MatchBuildItem {
  id: number;
  name: string;
  cost: number;
  tier: number;
  slot: "weapon" | "vitality" | "spirit";
  isActive: boolean;
  image: string | null;
  source: "counter" | "core";
  reason: string;
  countersHeroes: string[];
  guideTip: string | null;
  pickRate: number | null;
  winRate: number | null;
}

export interface MatchBuildPhase {
  id: "early" | "mid" | "late" | "situational";
  title: string;
  subtitle: string;
  totalSouls: number;
  items: MatchBuildItem[];
}

export interface EnemyThreatSummary {
  heroId: number;
  name: string;
  image: string | null;
  heroType: string | null;
  primaryThreats: string[];
}

export interface ThreatAxisBreakdown {
  key: ThreatKey;
  label: string;
  score: number; // 0 to 100
  level: "Low" | "Moderate" | "High" | "Extreme";
  contributors: string[];
}

export interface GeneratedMatchBuild {
  playerHero: {
    id: number;
    name: string;
    heroType: string | null;
    image: string | null;
    role: string | null;
    damageLean: "weapon" | "spirit" | "hybrid";
  };
  enemies: EnemyThreatSummary[];
  playstyle: PlaystyleMode;
  threats: ThreatAxisBreakdown[];
  gameplan: string[];
  phases: MatchBuildPhase[];
  slotCounts: {
    weapon: number;
    vitality: number;
    spirit: number;
  };
  totalCoreSouls: number;
  sourceBuildsUsed: { id: number; name: string }[];
  generatedAt: string;
}

const THREAT_LABELS: Record<ThreatKey, string> = {
  bullet: "Bullet DPS",
  spirit: "Spirit Burst",
  healing: "Healing & Sustain",
  cc: "Crowd Control",
  aerialMobility: "Aerial & Elusive",
  frontline: "Frontline & Melee",
};

// Curated 0-3 threat ratings per Deadlock hero across the 6 combat dimensions.
const CURATED_HERO_THREATS: Record<string, ThreatScores> = {
  abrams: { bullet: 1, spirit: 1, healing: 3, cc: 2, aerialMobility: 0, frontline: 3 },
  bebop: { bullet: 1, spirit: 3, healing: 1, cc: 3, aerialMobility: 0, frontline: 2 },
  billy: { bullet: 2, spirit: 1, healing: 2, cc: 2, aerialMobility: 1, frontline: 3 },
  calico: { bullet: 1, spirit: 3, healing: 2, cc: 1, aerialMobility: 3, frontline: 2 },
  doorman: { bullet: 1, spirit: 2, healing: 1, cc: 3, aerialMobility: 1, frontline: 1 },
  drifter: { bullet: 2, spirit: 2, healing: 2, cc: 1, aerialMobility: 2, frontline: 2 },
  dynamo: { bullet: 1, spirit: 2, healing: 3, cc: 3, aerialMobility: 0, frontline: 2 },
  "grey talon": { bullet: 1, spirit: 3, healing: 0, cc: 2, aerialMobility: 3, frontline: 0 },
  haze: { bullet: 3, spirit: 1, healing: 1, cc: 2, aerialMobility: 2, frontline: 0 },
  holliday: { bullet: 2, spirit: 2, healing: 0, cc: 3, aerialMobility: 2, frontline: 1 },
  infernus: { bullet: 3, spirit: 2, healing: 2, cc: 1, aerialMobility: 2, frontline: 1 },
  ivy: { bullet: 2, spirit: 2, healing: 2, cc: 2, aerialMobility: 3, frontline: 0 },
  kelvin: { bullet: 1, spirit: 2, healing: 3, cc: 2, aerialMobility: 2, frontline: 2 },
  "lady geist": { bullet: 1, spirit: 3, healing: 3, cc: 1, aerialMobility: 0, frontline: 2 },
  lash: { bullet: 1, spirit: 3, healing: 1, cc: 3, aerialMobility: 3, frontline: 1 },
  mcginnis: { bullet: 3, spirit: 2, healing: 2, cc: 2, aerialMobility: 0, frontline: 2 },
  mina: { bullet: 1, spirit: 3, healing: 1, cc: 1, aerialMobility: 3, frontline: 0 },
  mirage: { bullet: 3, spirit: 1, healing: 1, cc: 2, aerialMobility: 2, frontline: 1 },
  "mo & krill": { bullet: 1, spirit: 2, healing: 3, cc: 3, aerialMobility: 1, frontline: 3 },
  paige: { bullet: 1, spirit: 2, healing: 2, cc: 2, aerialMobility: 0, frontline: 1 },
  paradox: { bullet: 2, spirit: 2, healing: 0, cc: 3, aerialMobility: 1, frontline: 1 },
  pocket: { bullet: 1, spirit: 3, healing: 1, cc: 1, aerialMobility: 3, frontline: 1 },
  seven: { bullet: 2, spirit: 3, healing: 1, cc: 2, aerialMobility: 1, frontline: 0 },
  shiv: { bullet: 2, spirit: 2, healing: 3, cc: 1, aerialMobility: 2, frontline: 3 },
  sinclair: { bullet: 1, spirit: 3, healing: 0, cc: 2, aerialMobility: 2, frontline: 0 },
  victor: { bullet: 1, spirit: 2, healing: 3, cc: 1, aerialMobility: 0, frontline: 3 },
  vindicta: { bullet: 3, spirit: 2, healing: 0, cc: 2, aerialMobility: 3, frontline: 0 },
  viscous: { bullet: 1, spirit: 2, healing: 2, cc: 2, aerialMobility: 2, frontline: 2 },
  vyper: { bullet: 3, spirit: 1, healing: 1, cc: 2, aerialMobility: 2, frontline: 1 },
  warden: { bullet: 2, spirit: 2, healing: 2, cc: 3, aerialMobility: 1, frontline: 2 },
  wraith: { bullet: 3, spirit: 2, healing: 1, cc: 2, aerialMobility: 2, frontline: 0 },
  yamato: { bullet: 1, spirit: 3, healing: 2, cc: 1, aerialMobility: 2, frontline: 2 },
};

function normalizeKey(value: string): string {
  return value.trim().toLowerCase();
}

function getHeroImage(hero: ApiHero): string | null {
  return (
    hero.images?.icon_hero_card_webp ||
    hero.images?.icon_hero_card ||
    hero.images?.top_bar_vertical_image_webp ||
    hero.images?.top_bar_vertical_image ||
    null
  );
}

function getItemImage(item: ApiUpgradeItem): string | null {
  return (
    item.shop_image_webp ||
    item.shop_image ||
    item.image_webp ||
    item.image ||
    null
  );
}

function stripHtml(raw?: string): string {
  if (!raw) return "";
  return raw
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getItemSearchText(item: ApiUpgradeItem): string {
  const attrs =
    item.tooltip_sections
      ?.flatMap((s) => s.section_attributes ?? [])
      .map((a) => a.loc_string ?? "")
      .join(" ") ?? "";
  const props = Object.values(item.properties ?? {})
    .map((p) => `${p.label ?? ""} ${p.value ?? ""}`)
    .join(" ");
  return stripHtml(
    `${item.name} ${item.description?.desc ?? ""} ${attrs} ${props}`
  ).toLowerCase();
}

function inferHeroThreats(
  hero: ApiHero,
  itemById: Map<number, ApiUpgradeItem>
): ThreatScores {
  const normalized = normalizeKey(hero.name);
  const curated = CURATED_HERO_THREATS[normalized];
  if (curated) {
    return { ...curated };
  }

  // Dynamic fallback using live API metadata so future/unlisted heroes work automatically.
  const scores: ThreatScores = {
    bullet: 1,
    spirit: 1,
    healing: 0,
    cc: 1,
    aerialMobility: 1,
    frontline: 1,
  };

  const type = normalizeKey(hero.hero_type ?? "");
  const text = `${type} ${(hero.tags ?? []).join(" ")} ${
    hero.description?.role ?? ""
  } ${hero.description?.playstyle ?? ""}`.toLowerCase();

  if (type === "marksman") {
    scores.bullet += 2;
  } else if (type === "mystic") {
    scores.spirit += 2;
  } else if (type === "brawler") {
    scores.frontline += 2;
    scores.healing += 1;
  } else if (type === "assassin") {
    scores.aerialMobility += 1;
    scores.spirit += 1;
    scores.bullet += 1;
  } else if (type === "healer") {
    scores.healing += 3;
    scores.cc += 1;
  }

  if (/heal|regen|sustain|lifesteal|support/.test(text)) scores.healing += 2;
  if (/stun|hook|crowd|control|lockdown|silence|displace|root/.test(text)) {
    scores.cc += 2;
  }
  if (/fly|aerial|air|mobile|dash|stealth|escape/.test(text)) {
    scores.aerialMobility += 2;
  }
  if (/melee|tank|frontline|close/.test(text)) scores.frontline += 2;

  const hp = hero.starting_stats?.max_health?.value ?? 550;
  if (hp >= 650) scores.frontline += 1;

  const midPicks = hero.popular_items?.mid_game ?? [];
  let weaponPicks = 0;
  let spiritPicks = 0;
  for (const pick of midPicks.slice(0, 8)) {
    const item = itemById.get(pick.item_id);
    if (item?.item_slot_type === "weapon") weaponPicks += 1;
    if (item?.item_slot_type === "spirit") spiritPicks += 1;
  }
  if (weaponPicks >= spiritPicks + 2) scores.bullet += 1;
  if (spiritPicks >= weaponPicks + 2) scores.spirit += 1;

  for (const key of Object.keys(scores) as ThreatKey[]) {
    scores[key] = Math.min(3, scores[key]);
  }
  return scores;
}

function inferPlayerDamageLean(
  hero: ApiHero,
  itemById: Map<number, ApiUpgradeItem>,
  playstyle: PlaystyleMode
): "weapon" | "spirit" | "hybrid" {
  if (playstyle === "weapon") return "weapon";
  if (playstyle === "spirit") return "spirit";

  const type = normalizeKey(hero.hero_type ?? "");
  const allPicks = [
    ...(hero.popular_items?.early_game ?? []).slice(0, 6),
    ...(hero.popular_items?.mid_game ?? []).slice(0, 8),
    ...(hero.popular_items?.late_game ?? []).slice(0, 6),
  ];

  let weaponScore = type === "marksman" ? 2 : 0;
  let spiritScore = type === "mystic" ? 2 : 0;

  for (const pick of allPicks) {
    const item = itemById.get(pick.item_id);
    if (!item) continue;
    if (item.item_slot_type === "weapon") weaponScore += 1;
    if (item.item_slot_type === "spirit") spiritScore += 1;
  }

  if (weaponScore >= spiritScore + 3) return "weapon";
  if (spiritScore >= weaponScore + 3) return "spirit";
  return "hybrid";
}

interface CounterSpec {
  id: string;
  preferredNames: string[];
  keywordPattern: RegExp;
  phase: "early" | "mid" | "late" | "situational";
  allowedLeans?: ("weapon" | "spirit" | "hybrid")[];
  evaluate: (ctx: {
    totals: ThreatScores;
    enemyThreats: { hero: ApiHero; scores: ThreatScores }[];
    damageLean: "weapon" | "spirit" | "hybrid";
    playstyle: PlaystyleMode;
  }) => { score: number; reason: string; targets: string[] } | null;
}

function pickTargets(
  enemyThreats: { hero: ApiHero; scores: ThreatScores }[],
  key: ThreatKey,
  minScore = 2
): string[] {
  return enemyThreats
    .filter((entry) => entry.scores[key] >= minScore)
    .sort((a, b) => b.scores[key] - a.scores[key])
    .map((entry) => entry.hero.name);
}

function formatTargets(names: string[], max = 3): string {
  const sliced = names.slice(0, max);
  if (sliced.length === 0) return "enemy threats";
  if (sliced.length === 1) return sliced[0];
  if (sliced.length === 2) return `${sliced[0]} & ${sliced[1]}`;
  return `${sliced[0]}, ${sliced[1]} & ${sliced[2]}`;
}

const COUNTER_SPECS: CounterSpec[] = [
  // EARLY COUNTERS
  {
    id: "reactive-barrier",
    preferredNames: ["Reactive Barrier"],
    keywordPattern: /barrier.*movement|stun|immobilize|shield/,
    phase: "early",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = pickTargets(enemyThreats, "cc", 2);
      if (totals.cc < 5 || targets.length < 2) return null;
      return {
        score: 70 + totals.cc * 5,
        targets,
        reason: `Triggers an emergency shield when caught by ${formatTargets(targets)} in lane.`,
      };
    },
  },
  {
    id: "rusted-barrel",
    preferredNames: ["Rusted Barrel"],
    keywordPattern: /fire rate.*slow|bullet resist/,
    phase: "early",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = pickTargets(enemyThreats, "bullet", 2);
      if (totals.bullet < 6 || targets.length < 2) return null;
      return {
        score: 58 + totals.bullet * 4,
        targets,
        reason: `Slows enemy fire rate and strips bullet armor in trades against ${formatTargets(targets)}.`,
      };
    },
  },
  {
    id: "weapon-shielding",
    preferredNames: ["Weapon Shielding", "Bullet Armor"],
    keywordPattern: /bullet shield|bullet resist/,
    phase: "early",
    evaluate: ({ totals, enemyThreats, playstyle }) => {
      const targets = pickTargets(enemyThreats, "bullet", 2);
      if (totals.bullet < 6 && playstyle !== "survivability") return null;
      return {
        score: 52 + totals.bullet * 4 + (playstyle === "survivability" ? 12 : 0),
        targets,
        reason: `Absorbs early gun poke from ${formatTargets(targets)} during laning.`,
      };
    },
  },
  {
    id: "spirit-shielding",
    preferredNames: ["Spirit Shielding", "Spirit Armor", "Enchanter's Emblem"],
    keywordPattern: /spirit shield|spirit resist/,
    phase: "early",
    evaluate: ({ totals, enemyThreats, playstyle }) => {
      const targets = pickTargets(enemyThreats, "spirit", 2);
      if (totals.spirit < 6 && playstyle !== "survivability") return null;
      return {
        score: 54 + totals.spirit * 4 + (playstyle === "survivability" ? 12 : 0),
        targets,
        reason: `Blunts early ability burst from ${formatTargets(targets)}.`,
      };
    },
  },
  {
    id: "extra-regen",
    preferredNames: ["Extra Regen", "Restorative Shot"],
    keywordPattern: /health regen|heal/,
    phase: "early",
    evaluate: ({ totals, enemyThreats }) => {
      if (totals.spirit + totals.bullet < 11) return null;
      const targets = [
        ...pickTargets(enemyThreats, "spirit", 3),
        ...pickTargets(enemyThreats, "bullet", 3),
      ];
      return {
        score: 48 + Math.min(20, targets.length * 4),
        targets: [...new Set(targets)],
        reason: `Keeps your lane HP topped off against heavy poke from ${formatTargets(targets)}.`,
      };
    },
  },

  // MID GAME COUNTERS
  {
    id: "healbane",
    preferredNames: ["Healbane"],
    keywordPattern: /healing reduction|anti-heal|reduce.*heal/,
    phase: "mid",
    evaluate: ({ totals, enemyThreats, damageLean }) => {
      const targets = pickTargets(enemyThreats, "healing", 2);
      if (totals.healing < 5 || targets.length === 0) return null;
      return {
        score:
          78 +
          totals.healing * 5 +
          (damageLean === "spirit" || damageLean === "hybrid" ? 10 : 0),
        targets,
        reason: `Cuts sustain and rewards kill-confirm healing against ${formatTargets(targets)}.`,
      };
    },
  },
  {
    id: "toxic-bullets",
    preferredNames: ["Toxic Bullets"],
    keywordPattern: /bleed|healing reduction/,
    phase: "mid",
    allowedLeans: ["weapon", "hybrid"],
    evaluate: ({ totals, enemyThreats, damageLean }) => {
      const targets = pickTargets(enemyThreats, "healing", 2);
      if (damageLean === "spirit" || totals.healing < 5 || targets.length === 0) {
        return null;
      }
      return {
        score: 80 + totals.healing * 4 + (damageLean === "weapon" ? 10 : 0),
        targets,
        reason: `Applies anti-heal and max-HP bleed to punish ${formatTargets(targets)}.`,
      };
    },
  },
  {
    id: "decay",
    preferredNames: ["Decay"],
    keywordPattern: /healing.*reduc|current health.*damage/,
    phase: "mid",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = pickTargets(enemyThreats, "healing", 2);
      const tanks = pickTargets(enemyThreats, "frontline", 2);
      const combined = [...new Set([...targets, ...tanks])];
      if (totals.healing < 6 && totals.frontline < 6) return null;
      return {
        score: 68 + totals.healing * 3 + totals.frontline * 2,
        targets: combined,
        reason: `Shreds high-HP sustain targets (${formatTargets(combined)}) on demand.`,
      };
    },
  },
  {
    id: "knockdown",
    preferredNames: ["Knockdown"],
    keywordPattern: /stun.*falling|interrupt|anvil/,
    phase: "mid",
    evaluate: ({ totals, enemyThreats }) => {
      const flyers = pickTargets(enemyThreats, "aerialMobility", 2);
      const highThreatCasters = enemyThreats
        .filter((e) =>
          ["seven", "vindicta", "grey talon", "lash", "bebop", "haze"].includes(
            normalizeKey(e.hero.name)
          )
        )
        .map((e) => e.hero.name);
      const targets = [...new Set([...highThreatCasters, ...flyers])];
      if (targets.length === 0 && totals.aerialMobility < 6) return null;
      return {
        score: 74 + targets.length * 8,
        targets,
        reason: `Grounds airborne carries and cancels channeled ults on ${formatTargets(targets)}.`,
      };
    },
  },
  {
    id: "slowing-hex",
    preferredNames: ["Slowing Hex"],
    keywordPattern: /silence.*movement|movement.*ability|dash/,
    phase: "mid",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = pickTargets(enemyThreats, "aerialMobility", 2);
      if (totals.aerialMobility < 5 || targets.length < 2) return null;
      return {
        score: 72 + totals.aerialMobility * 4,
        targets,
        reason: `Locks down movement abilities and escapes from ${formatTargets(targets)}.`,
      };
    },
  },
  {
    id: "bullet-resilience",
    preferredNames: ["Bullet Resilience", "Improved Bullet Armor"],
    keywordPattern: /bullet resist/,
    phase: "mid",
    evaluate: ({ totals, enemyThreats, playstyle }) => {
      const targets = pickTargets(enemyThreats, "bullet", 2);
      if (totals.bullet < 7 && playstyle !== "survivability") return null;
      return {
        score: 75 + totals.bullet * 4 + (playstyle === "survivability" ? 12 : 0),
        targets,
        reason: `Essential mid-game bullet mitigation vs ${formatTargets(targets)}.`,
      };
    },
  },
  {
    id: "spirit-resilience",
    preferredNames: ["Spirit Resilience", "Improved Spirit Armor"],
    keywordPattern: /spirit resist/,
    phase: "mid",
    evaluate: ({ totals, enemyThreats, playstyle }) => {
      const targets = pickTargets(enemyThreats, "spirit", 2);
      if (totals.spirit < 7 && playstyle !== "survivability") return null;
      return {
        score: 75 + totals.spirit * 4 + (playstyle === "survivability" ? 12 : 0),
        targets,
        reason: `Cuts mid-game ability burst damage from ${formatTargets(targets)}.`,
      };
    },
  },
  {
    id: "metal-skin",
    preferredNames: ["Metal Skin"],
    keywordPattern: /immune to bullet|bullet.*immune/,
    phase: "mid",
    evaluate: ({ totals, enemyThreats }) => {
      const carries = enemyThreats
        .filter((e) =>
          ["haze", "wraith", "vindicta", "vyper", "infernus", "mcginnis"].includes(
            normalizeKey(e.hero.name)
          ) || e.scores.bullet >= 3
        )
        .map((e) => e.hero.name);
      if (totals.bullet < 8 || carries.length < 2) return null;
      return {
        score: 78 + carries.length * 7,
        targets: carries,
        reason: `Creates a window of bullet immunity to survive focus fire from ${formatTargets(carries)}.`,
      };
    },
  },
  {
    id: "debuff-reducer",
    preferredNames: ["Debuff Reducer", "Dispel Magic"],
    keywordPattern: /debuff resist|reduces.*duration/,
    phase: "mid",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = pickTargets(enemyThreats, "cc", 2);
      if (totals.cc < 7 || targets.length < 2) return null;
      return {
        score: 72 + totals.cc * 4,
        targets,
        reason: `Shortens stun, silence, and burn durations from ${formatTargets(targets)}.`,
      };
    },
  },
  {
    id: "silence-wave",
    preferredNames: ["Silence Wave", "Silence Glyph"],
    keywordPattern: /silence/,
    phase: "mid",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = [
        ...pickTargets(enemyThreats, "spirit", 3),
        ...pickTargets(enemyThreats, "aerialMobility", 3),
      ];
      const unique = [...new Set(targets)];
      if (totals.spirit < 7 && unique.length < 2) return null;
      return {
        score: 70 + unique.length * 6,
        targets: unique,
        reason: `Silences key casters and dive threats (${formatTargets(unique)}) before they combo.`,
      };
    },
  },
  {
    id: "suppressor",
    preferredNames: ["Suppressor"],
    keywordPattern: /fire rate slow/,
    phase: "mid",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = pickTargets(enemyThreats, "bullet", 2);
      if (totals.bullet < 8 || targets.length < 2) return null;
      return {
        score: 65 + totals.bullet * 3,
        targets,
        reason: `Passively slows the fire rate of ${formatTargets(targets)} whenever you land abilities.`,
      };
    },
  },

  // LATE GAME COUNTERS
  {
    id: "unstoppable",
    preferredNames: ["Unstoppable"],
    keywordPattern: /immune.*stun|debuff immune|cc immune/,
    phase: "late",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = pickTargets(enemyThreats, "cc", 2);
      if (totals.cc < 7 || targets.length < 2) return null;
      return {
        score: 90 + totals.cc * 4,
        targets,
        reason: `Prevents ${formatTargets(targets)} from interrupting your teamfight impact.`,
      };
    },
  },
  {
    id: "inhibitor",
    preferredNames: ["Inhibitor"],
    keywordPattern: /outgoing damage.*reduc|healing.*reduc/,
    phase: "late",
    allowedLeans: ["weapon", "hybrid"],
    evaluate: ({ totals, enemyThreats, damageLean }) => {
      if (damageLean === "spirit") return null;
      const targets = [
        ...pickTargets(enemyThreats, "healing", 2),
        ...pickTargets(enemyThreats, "frontline", 3),
      ];
      const unique = [...new Set(targets)];
      if (totals.healing < 6 && totals.frontline < 6) return null;
      return {
        score: 82 + unique.length * 5,
        targets: unique,
        reason: `Cuts both outgoing damage and healing on ${formatTargets(unique)} in late fights.`,
      };
    },
  },
  {
    id: "plated-armor",
    preferredNames: ["Plated Armor", "Juggernaut"],
    keywordPattern: /deflect|bullet.*armor|bullet resist/,
    phase: "late",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = pickTargets(enemyThreats, "bullet", 2);
      if (totals.bullet < 8 || targets.length < 2) return null;
      return {
        score: 84 + totals.bullet * 3,
        targets,
        reason: `Shuts down late-game gun scaling from ${formatTargets(targets)}.`,
      };
    },
  },
  {
    id: "spellbreaker",
    preferredNames: ["Spellbreaker", "Witchmail"],
    keywordPattern: /max.*spirit|spirit.*shield|cooldown/,
    phase: "late",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = pickTargets(enemyThreats, "spirit", 2);
      if (totals.spirit < 8 || targets.length < 2) return null;
      return {
        score: 84 + totals.spirit * 3,
        targets,
        reason: `Neutralizes massive late-game spirit nukes from ${formatTargets(targets)}.`,
      };
    },
  },
  {
    id: "cursed-relic",
    preferredNames: ["Cursed Relic", "Curse"],
    keywordPattern: /interrupt|disarm|silence|curse/,
    phase: "late",
    evaluate: ({ enemyThreats, totals }) => {
      const targets = enemyThreats
        .filter(
          (e) =>
            e.scores.healing >= 3 ||
            e.scores.aerialMobility >= 3 ||
            e.scores.cc >= 3
        )
        .map((e) => e.hero.name);
      if (targets.length === 0) return null;
      return {
        score: 76 + Math.min(20, (totals.cc + totals.healing) * 1.5),
        targets,
        reason: `Single-target shutdown tool to delete or neutralize ${formatTargets(targets)}.`,
      };
    },
  },
  {
    id: "phantom-strike",
    preferredNames: ["Phantom Strike"],
    keywordPattern: /teleport.*enemy|pull.*ground|disarm/,
    phase: "late",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = pickTargets(enemyThreats, "aerialMobility", 2);
      if (totals.aerialMobility < 6 || targets.length < 2) return null;
      return {
        score: 75 + targets.length * 6,
        targets,
        reason: `Closes the gap instantly and grounds elusive carries (${formatTargets(targets)}).`,
      };
    },
  },
  {
    id: "leech",
    preferredNames: ["Leech"],
    keywordPattern: /bullet lifesteal.*spirit lifesteal|lifesteal/,
    phase: "late",
    evaluate: ({ totals, enemyThreats, playstyle }) => {
      if (totals.frontline < 5 && playstyle !== "survivability") return null;
      const targets = pickTargets(enemyThreats, "frontline", 2);
      return {
        score: 73 + totals.frontline * 3 + (playstyle === "survivability" ? 10 : 0),
        targets,
        reason: `Sustain through extended late-game brawls against ${formatTargets(targets)}.`,
      };
    },
  },

  // SITUATIONAL / FLEX SWAPS
  {
    id: "counterspell",
    preferredNames: ["Counterspell", "Ethereal Shift"],
    keywordPattern: /parry.*spell|invulnerable|untargetable/,
    phase: "situational",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = [
        ...pickTargets(enemyThreats, "cc", 3),
        ...pickTargets(enemyThreats, "spirit", 3),
      ];
      const unique = [...new Set(targets)];
      if (unique.length === 0 && totals.spirit < 7) return null;
      return {
        score: 74 + unique.length * 6,
        targets: unique,
        reason: `Time this to dodge telegraphed ultimates from ${formatTargets(unique)}.`,
      };
    },
  },
  {
    id: "return-fire",
    preferredNames: ["Return Fire"],
    keywordPattern: /reflect.*bullet|return.*damage/,
    phase: "situational",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = pickTargets(enemyThreats, "bullet", 2);
      if (totals.bullet < 6 || targets.length === 0) return null;
      return {
        score: 64 + totals.bullet * 3,
        targets,
        reason: `Punishes high-fire-rate attackers like ${formatTargets(targets)} when they focus you.`,
      };
    },
  },
  {
    id: "tankbuster",
    preferredNames: ["Tankbuster", "Mystic Reverb"],
    keywordPattern: /max health.*spirit|bonus.*damage/,
    phase: "situational",
    allowedLeans: ["spirit", "hybrid"],
    evaluate: ({ totals, enemyThreats, damageLean }) => {
      if (damageLean === "weapon") return null;
      const targets = pickTargets(enemyThreats, "frontline", 2);
      if (totals.frontline < 6 || targets.length < 2) return null;
      return {
        score: 70 + totals.frontline * 4,
        targets,
        reason: `Chunks high-HP bruisers (${formatTargets(targets)}) with percentage spirit damage.`,
      };
    },
  },
  {
    id: "disarming-hex",
    preferredNames: ["Disarming Hex"],
    keywordPattern: /disarm/,
    phase: "situational",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = pickTargets(enemyThreats, "bullet", 3);
      if (totals.bullet < 7 || targets.length === 0) return null;
      return {
        score: 72 + targets.length * 7,
        targets,
        reason: `Stops weapon carries (${formatTargets(targets)}) from firing during key duels.`,
      };
    },
  },
  {
    id: "capacitor",
    preferredNames: ["Capacitor"],
    keywordPattern: /remove.*buff|purge|slow/,
    phase: "situational",
    evaluate: ({ totals, enemyThreats }) => {
      const targets = [
        ...pickTargets(enemyThreats, "healing", 2),
        ...pickTargets(enemyThreats, "aerialMobility", 2),
      ];
      const unique = [...new Set(targets)];
      if (totals.healing + totals.aerialMobility < 9 || unique.length === 0) {
        return null;
      }
      return {
        score: 66 + unique.length * 4,
        targets: unique,
        reason: `Strips buffs and slows slippery targets like ${formatTargets(unique)}.`,
      };
    },
  },
];

function resolveCounterItem(
  spec: CounterSpec,
  upgrades: ApiUpgradeItem[]
): ApiUpgradeItem | null {
  for (const preferred of spec.preferredNames) {
    const exact = upgrades.find(
      (item) => normalizeKey(item.name) === normalizeKey(preferred)
    );
    if (exact) return exact;
  }

  return (
    upgrades.find((item) => spec.keywordPattern.test(getItemSearchText(item))) ??
    null
  );
}

function classifyBuildGroupPhase(
  groupName: string,
  optional: boolean
): "early" | "mid" | "late" | "situational" {
  const lower = groupName.toLowerCase();
  if (optional || /situational|counter|flex|optional|luxury/.test(lower)) {
    return "situational";
  }
  if (/early|lane|laning|start|opening/.test(lower)) return "early";
  if (/late|end|final|luxury|scale/.test(lower)) return "late";
  return "mid";
}

function phaseFitsCost(
  item: ApiUpgradeItem,
  phase: "early" | "mid" | "late" | "situational"
): boolean {
  const cost = item.cost ?? 0;
  if (phase === "early") return cost <= 1800;
  if (phase === "mid") return cost >= 1200 && cost <= 4200;
  if (phase === "late") return cost >= 2800;
  return true;
}

export function generateMatchBuild(params: {
  playerHero: ApiHero;
  enemyHeroes: ApiHero[];
  upgrades: ApiUpgradeItem[];
  heroBuilds: RawHeroBuildRow[];
  playstyle: PlaystyleMode;
}): GeneratedMatchBuild {
  const { playerHero, enemyHeroes, upgrades, heroBuilds, playstyle } = params;

  const shopUpgrades = upgrades.filter(
    (item) =>
      item.type === "upgrade" &&
      !item.disabled &&
      item.shopable !== false &&
      (item.cost ?? 0) > 0 &&
      (item.item_slot_type === "weapon" ||
        item.item_slot_type === "vitality" ||
        item.item_slot_type === "spirit")
  );

  const itemById = new Map(shopUpgrades.map((item) => [item.id, item]));
  const itemByClass = new Map(
    shopUpgrades.map((item) => [item.class_name, item])
  );

  const damageLean = inferPlayerDamageLean(playerHero, itemById, playstyle);

  // 1. Analyze each enemy hero's threat profile
  const enemyThreats = enemyHeroes.map((hero) => ({
    hero,
    scores: inferHeroThreats(hero, itemById),
  }));

  const totals: ThreatScores = {
    bullet: 0,
    spirit: 0,
    healing: 0,
    cc: 0,
    aerialMobility: 0,
    frontline: 0,
  };

  for (const entry of enemyThreats) {
    for (const key of Object.keys(totals) as ThreatKey[]) {
      totals[key] += entry.scores[key];
    }
  }

  const maxPossible = Math.max(1, enemyHeroes.length * 3);
  const threats: ThreatAxisBreakdown[] = (Object.keys(totals) as ThreatKey[]).map(
    (key) => {
      const raw = totals[key];
      const pct = Math.min(100, Math.round((raw / maxPossible) * 100));
      const level =
        pct >= 72
          ? "Extreme"
          : pct >= 48
            ? "High"
            : pct >= 26
              ? "Moderate"
              : "Low";
      const contributors = enemyThreats
        .filter((e) => e.scores[key] >= 2)
        .sort((a, b) => b.scores[key] - a.scores[key])
        .map((e) => e.hero.name);
      return {
        key,
        label: THREAT_LABELS[key],
        score: pct,
        level,
        contributors,
      };
    }
  );

  const enemySummaries: EnemyThreatSummary[] = enemyThreats.map(
    ({ hero, scores }) => {
      const primaryThreats = (Object.entries(scores) as [ThreatKey, number][])
        .filter(([, val]) => val >= 2)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 2)
        .map(([key]) => THREAT_LABELS[key]);

      return {
        heroId: hero.id,
        name: hero.name,
        image: getHeroImage(hero),
        heroType: hero.hero_type ?? null,
        primaryThreats,
      };
    }
  );

  // 2. Score counter items tailored to this exact 6-hero enemy team
  const countersByPhase: Record<
    "early" | "mid" | "late" | "situational",
    { item: ApiUpgradeItem; score: number; reason: string; targets: string[] }[]
  > = {
    early: [],
    mid: [],
    late: [],
    situational: [],
  };

  for (const spec of COUNTER_SPECS) {
    const resolved = resolveCounterItem(spec, shopUpgrades);
    if (!resolved) continue;
    const result = spec.evaluate({
      totals,
      enemyThreats,
      damageLean,
      playstyle,
    });
    if (!result) continue;
    countersByPhase[spec.phase].push({
      item: resolved,
      score: result.score,
      reason: result.reason,
      targets: result.targets,
    });
  }

  for (const phase of Object.keys(countersByPhase) as (keyof typeof countersByPhase)[]) {
    countersByPhase[phase].sort((a, b) => b.score - a.score);
  }

  // 3. Score player hero core items from popular_items + top community builds
  const coreScores = new Map<
    number,
    {
      item: ApiUpgradeItem;
      phaseScores: Record<"early" | "mid" | "late" | "situational", number>;
      pickRate: number | null;
      winRate: number | null;
      annotation: string | null;
    }
  >();

  function ensureCoreEntry(item: ApiUpgradeItem) {
    let entry = coreScores.get(item.id);
    if (!entry) {
      entry = {
        item,
        phaseScores: { early: 0, mid: 0, late: 0, situational: 0 },
        pickRate: null,
        winRate: null,
        annotation: null,
      };
      coreScores.set(item.id, entry);
    }
    return entry;
  }

  const popularByPhase: {
    phase: "early" | "mid" | "late";
    list: PopularItemStat[];
  }[] = [
    { phase: "early", list: playerHero.popular_items?.early_game ?? [] },
    { phase: "mid", list: playerHero.popular_items?.mid_game ?? [] },
    { phase: "late", list: playerHero.popular_items?.late_game ?? [] },
  ];

  for (const { phase, list } of popularByPhase) {
    for (const stat of list.slice(0, 14)) {
      const item =
        itemById.get(stat.item_id) ?? itemByClass.get(stat.class_name);
      if (!item) continue;
      const entry = ensureCoreEntry(item);
      const winBonus = Math.max(0, stat.winrate_pct - 45) * 1.6;
      const pickBonus = Math.min(40, stat.pick_pct * 0.8);
      entry.phaseScores[phase] += pickBonus + winBonus;
      entry.pickRate = stat.pick_pct;
      entry.winRate = stat.winrate_pct;
    }
  }

  const sourceBuildsUsed: { id: number; name: string }[] = [];
  heroBuilds.slice(0, 4).forEach((row, index) => {
    const build = row.hero_build;
    sourceBuildsUsed.push({ id: build.hero_build_id, name: build.name });
    const buildWeight = Math.max(10, 32 - index * 6);

    for (const group of build.details?.mod_categories ?? []) {
      const phase = classifyBuildGroupPhase(
        group.name ?? "",
        Boolean(group.optional)
      );
      for (const mod of group.mods ?? []) {
        const item = itemById.get(mod.ability_id);
        if (!item) continue;
        const entry = ensureCoreEntry(item);
        entry.phaseScores[phase] += buildWeight;
        if (mod.annotation?.trim() && !entry.annotation) {
          entry.annotation = mod.annotation.trim();
        }
      }
    }
  });

  // Apply playstyle bonus to core items
  for (const entry of coreScores.values()) {
    const slot = entry.item.item_slot_type;
    let multiplier = 1;
    if (playstyle === "weapon" && slot === "weapon") multiplier = 1.45;
    if (playstyle === "spirit" && slot === "spirit") multiplier = 1.45;
    if (playstyle === "survivability" && slot === "vitality") multiplier = 1.45;

    for (const phase of Object.keys(entry.phaseScores) as (keyof typeof entry.phaseScores)[]) {
      entry.phaseScores[phase] *= multiplier;
    }
  }

  // 4. Assemble deduplicated 4-phase build
  const usedIds = new Set<number>();

  function buildPhaseItems(
    phase: "early" | "mid" | "late" | "situational",
    targetTotal: number,
    maxCounters: number
  ): MatchBuildItem[] {
    const result: MatchBuildItem[] = [];

    // Counter picks first (up to maxCounters)
    for (const counter of countersByPhase[phase]) {
      if (result.length >= maxCounters) break;
      if (usedIds.has(counter.item.id)) continue;
      usedIds.add(counter.item.id);
      const coreMeta = coreScores.get(counter.item.id);
      result.push({
        id: counter.item.id,
        name: counter.item.name,
        cost: counter.item.cost ?? 0,
        tier: counter.item.item_tier ?? 1,
        slot: counter.item.item_slot_type ?? "vitality",
        isActive: Boolean(counter.item.is_active_item),
        image: getItemImage(counter.item),
        source: "counter",
        reason: counter.reason,
        countersHeroes: counter.targets,
        guideTip: itemGuides.get(counter.item.name) ?? null,
        pickRate: coreMeta?.pickRate ?? null,
        winRate: coreMeta?.winRate ?? null,
      });
    }

    // Fill remaining slots with hero core items ranked for this phase
    const coreCandidates = [...coreScores.values()]
      .filter(
        (entry) =>
          !usedIds.has(entry.item.id) &&
          entry.phaseScores[phase] > 0 &&
          phaseFitsCost(entry.item, phase)
      )
      .sort((a, b) => b.phaseScores[phase] - a.phaseScores[phase]);

    for (const candidate of coreCandidates) {
      if (result.length >= targetTotal) break;
      usedIds.add(candidate.item.id);
      const defaultReason =
        candidate.annotation ??
        (candidate.winRate
          ? `High-impact ${playerHero.name} core pickup (${candidate.winRate.toFixed(1)}% win rate).`
          : `Standard ${playerHero.name} build priority for ${phase} scaling.`);

      result.push({
        id: candidate.item.id,
        name: candidate.item.name,
        cost: candidate.item.cost ?? 0,
        tier: candidate.item.item_tier ?? 1,
        slot: candidate.item.item_slot_type ?? "weapon",
        isActive: Boolean(candidate.item.is_active_item),
        image: getItemImage(candidate.item),
        source: "core",
        reason: defaultReason,
        countersHeroes: [],
        guideTip: itemGuides.get(candidate.item.name) ?? null,
        pickRate: candidate.pickRate,
        winRate: candidate.winRate,
      });
    }

    // Fallback: if hero has sparse API popular_items/builds, fill from slot-matched catalog items
    if (result.length < targetTotal) {
      const preferredSlot =
        playstyle === "survivability"
          ? "vitality"
          : damageLean === "spirit"
            ? "spirit"
            : "weapon";
      const fallbackItems = shopUpgrades
        .filter(
          (item) =>
            !usedIds.has(item.id) &&
            phaseFitsCost(item, phase) &&
            (item.item_slot_type === preferredSlot ||
              item.item_slot_type === "vitality")
        )
        .sort((a, b) => (a.cost ?? 0) - (b.cost ?? 0));

      for (const item of fallbackItems) {
        if (result.length >= targetTotal) break;
        usedIds.add(item.id);
        result.push({
          id: item.id,
          name: item.name,
          cost: item.cost ?? 0,
          tier: item.item_tier ?? 1,
          slot: item.item_slot_type ?? "vitality",
          isActive: Boolean(item.is_active_item),
          image: getItemImage(item),
          source: "core",
          reason: `Synergizes with ${playerHero.name}'s ${damageLean} scaling.`,
          countersHeroes: [],
          guideTip: itemGuides.get(item.name) ?? null,
          pickRate: null,
          winRate: null,
        });
      }
    }

    // Keep counters visible first, then sort by soul cost ascending
    result.sort((a, b) => {
      if (a.source !== b.source) return a.source === "counter" ? -1 : 1;
      return a.cost - b.cost;
    });

    return result;
  }

  const earlyItems = buildPhaseItems("early", 6, 2);
  const midItems = buildPhaseItems("mid", 6, 3);
  const lateItems = buildPhaseItems("late", 5, 3);
  const situationalItems = buildPhaseItems("situational", 4, 4);

  const phases: MatchBuildPhase[] = [
    {
      id: "early",
      title: "Laning & Early Game",
      subtitle: "800 – 1,600 Soul Tempo & Lane Survival",
      totalSouls: earlyItems.reduce((sum, item) => sum + item.cost, 0),
      items: earlyItems,
    },
    {
      id: "mid",
      title: "Mid Game Core",
      subtitle: "1,600 – 3,200 Soul Spikes & Matchup Counters",
      totalSouls: midItems.reduce((sum, item) => sum + item.cost, 0),
      items: midItems,
    },
    {
      id: "late",
      title: "Late Game & Luxury",
      subtitle: "3,200 – 6,400+ Soul Teamfight Closers",
      totalSouls: lateItems.reduce((sum, item) => sum + item.cost, 0),
      items: lateItems,
    },
    {
      id: "situational",
      title: "Flex & Situational Swaps",
      subtitle: "Adapt if an enemy snowballs",
      totalSouls: situationalItems.reduce((sum, item) => sum + item.cost, 0),
      items: situationalItems,
    },
  ];

  // 5. Generate concise matchup gameplan callouts
  const topThreats = [...threats].sort((a, b) => b.score - a.score);
  const gameplan: string[] = [];

  for (const threat of topThreats.slice(0, 3)) {
    if (threat.score < 35) continue;
    const names = formatTargets(threat.contributors);
    if (threat.key === "healing") {
      gameplan.push(
        `Anti-heal is mandatory early/mid: ${names} will out-sustain prolonged fights without Healbane, Toxic Bullets, or Inhibitor.`
      );
    } else if (threat.key === "bullet") {
      gameplan.push(
        `Heavy gun lineup (${names}): layer Bullet Resilience and time Metal Skin or Disarming Hex around their DPS windows.`
      );
    } else if (threat.key === "spirit") {
      gameplan.push(
        `High spirit burst (${names}): pick up Spirit Shielding/Resilience before mid-game objective fights.`
      );
    } else if (threat.key === "cc") {
      gameplan.push(
        `Lockdown threat (${names}): Reactive Barrier saves lanes early, and Unstoppable protects late-game engagements.`
      );
    } else if (threat.key === "aerialMobility") {
      gameplan.push(
        `Elusive/aerial carries (${names}): carry Knockdown or Slowing Hex to ground ults and stop escapes.`
      );
    } else if (threat.key === "frontline") {
      gameplan.push(
        `Durable frontline (${names}): avoid clustering at melee range and pair %HP shred (Decay / Tankbuster) with sustain.`
      );
    }
  }

  if (gameplan.length === 0) {
    gameplan.push(
      `Balanced enemy draft: lean into ${playerHero.name}'s standard ${damageLean} power spikes and flex defensively against whoever wins lane.`
    );
  }

  const slotCounts = { weapon: 0, vitality: 0, spirit: 0 };
  for (const phase of phases.slice(0, 3)) {
    for (const item of phase.items) {
      slotCounts[item.slot] += 1;
    }
  }

  const totalCoreSouls = phases
    .slice(0, 3)
    .reduce((sum, phase) => sum + phase.totalSouls, 0);

  return {
    playerHero: {
      id: playerHero.id,
      name: playerHero.name,
      heroType: playerHero.hero_type ?? null,
      image: getHeroImage(playerHero),
      role: stripHtml(playerHero.description?.role) || null,
      damageLean,
    },
    enemies: enemySummaries,
    playstyle,
    threats,
    gameplan,
    phases,
    slotCounts,
    totalCoreSouls,
    sourceBuildsUsed,
    generatedAt: new Date().toISOString(),
  };
}
