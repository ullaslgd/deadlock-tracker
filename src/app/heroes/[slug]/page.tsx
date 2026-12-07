import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CodexShell from "@/app/components/CodexShell";
import HeroMatchupsSection from "@/app/components/HeroMatchupsSection";
import {
  ArrowLeft,
  ArrowRight,
  ChevronsUpDown,
  Clock,
  Crosshair,
  ExternalLink,
  Footprints,
  Heart,
  ScrollText,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from "lucide-react";

export const instant = false;

const API_URL = "https://api.deadlock-api.com/v1/assets/heroes";

const LEADERBOARD_REGIONS = [
  { label: "Europe", value: "Europe" },
  { label: "Asia", value: "Asia" },
  { label: "North America", value: "NAmerica" },
  { label: "South America", value: "SAmerica" },
  { label: "Oceania", value: "Oceania" },
] as const;

interface StatValue {
  value?: number;
  display_stat_name?: string;
}

interface PopularItem {
  item_id: number;
  class_name: string;
  pick_pct: number;
  winrate_pct: number;
}

interface ItemProperty {
  value?: string | number;
  label?: string;
  postfix?: string;
}

interface WeaponInfo {
  bullet_damage?: number;
  damage_per_shot?: number;
  damage_per_second?: number;
  shots_per_second?: number;
  clip_size?: number;
  reload_duration?: number;
  bullet_speed?: number;
}

interface GameItem {
  id: number;
  class_name: string;
  name: string;
  type?: string;
  image?: string;
  image_webp?: string;
  shop_image?: string;
  shop_image_webp?: string;
  cost?: number;
  item_slot_type?: string;
  item_tier?: number;
  description?: {
    desc?: string;
  };
  properties?: Record<string, ItemProperty>;
  weapon_info?: WeaponInfo;
}

interface LeaderboardEntry {
  account_name?: string | null;
  possible_account_ids?: number[];
  rank?: number | null;
}

interface Leaderboard {
  entries: LeaderboardEntry[];
}

interface SteamProfile {
  account_id: number;
  personaname: string;
  profileurl: string;
  avatarmedium: string;
}

interface Hero {
  id: number;
  name: string;
  class_name: string;
  player_selectable: boolean;
  disabled: boolean;
  in_development?: boolean;
  development_state?: string;
  tags?: string[];
  hero_type?: string;
  gender?: string;
  complexity?: number;
  description?: {
    lore?: string;
    role?: string;
    playstyle?: string;
  };
  images?: {
    icon_hero_card?: string;
    icon_hero_card_webp?: string;
    hero_card_gloat?: string;
    hero_card_gloat_webp?: string;
    hero_card_critical?: string;
    hero_card_critical_webp?: string;
    background_image?: string;
    background_image_webp?: string;
    top_bar_vertical_image?: string;
    top_bar_vertical_image_webp?: string;
    name_image?: string;
  };
  starting_stats?: Record<string, StatValue>;
  level_info?: Record<
    string,
    {
      required_gold?: number;
      use_standard_upgrade?: boolean;
      bonus_currencies?: string[];
    }
  >;
  popular_items?: {
    early_game?: PopularItem[];
    mid_game?: PopularItem[];
    late_game?: PopularItem[];
    timestamp?: number;
  };
  items?: Record<string, string>;
}

async function getHero(heroId: number): Promise<Hero | null> {
  const listResponse = await fetch(API_URL, {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(15000),
  }).catch(() => null);

  if (listResponse?.ok) {
    const heroes: Hero[] = await listResponse.json();
    if (Array.isArray(heroes)) {
      const match = heroes.find((hero) => hero.id === heroId);
      if (match) return match;
    }
  }

  const response = await fetch(`${API_URL}/${heroId}`, {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(15000),
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    if (listResponse?.ok) {
      return null;
    }
    throw new Error("Failed to fetch Deadlock hero");
  }

  return response.json();
}

async function getHeroAbilities(heroId: number): Promise<GameItem[]> {
  try {
    const response = await fetch(
      `https://api.deadlock-api.com/v1/assets/items/by-hero-id/${heroId}`,
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function getWeaponItem(className?: string): Promise<GameItem | null> {
  if (!className) return null;

  try {
    const response = await fetch(
      `https://api.deadlock-api.com/v1/assets/items/${encodeURIComponent(className)}`,
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!response.ok) return null;
    return response.json();
  } catch {
    return null;
  }
}

async function getUpgradeItems(): Promise<GameItem[]> {
  try {
    const slots = ["weapon", "vitality", "spirit"] as const;
    const results = await Promise.all(
      slots.map(async (slot) => {
        const response = await fetch(
          `https://api.deadlock-api.com/v1/assets/items/by-slot-type/${slot}`,
          {
            next: { revalidate: 3600 },
            signal: AbortSignal.timeout(15000),
          }
        );
        if (!response.ok) return [];
        const data = await response.json();
        return Array.isArray(data) ? (data as GameItem[]) : [];
      })
    );

    return results.flat();
  } catch {
    return [];
  }
}

async function getHeroLeaderboard(
  region: (typeof LEADERBOARD_REGIONS)[number]["value"],
  heroId: number
): Promise<Leaderboard | null> {
  try {
    const response = await fetch(
      `https://api.deadlock-api.com/v1/leaderboard/${region}/${heroId}`,
      { next: { revalidate: 3600 } }
    );

    return response.ok ? response.json() : null;
  } catch {
    return null;
  }
}

async function getSteamProfiles(
  accountIds: number[]
): Promise<Record<number, SteamProfile>> {
  if (accountIds.length === 0) {
    return {};
  }

  try {
    const response = await fetch(
      `https://api.deadlock-api.com/v1/players/steam?account_ids=${accountIds.join(",")}`,
      { next: { revalidate: 3600 } }
    );

    if (!response.ok) {
      return {};
    }

    const profiles: SteamProfile[] = await response.json();

    return Object.fromEntries(
      profiles.map((profile) => [profile.account_id, profile])
    );
  } catch {
    return {};
  }
}

function sanitizeRichText(raw?: string): string[] {
  if (!raw) return [];

  const stripped = raw
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li)>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");

  return stripped
    .split(/\n+/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function formatName(value: string) {
  return value
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (letter) => letter.toUpperCase())
    .replace(/^E(?=[A-Z])/, "");
}

function formatValue(value: number) {
  return Number.isInteger(value)
    ? value.toLocaleString("en-US")
    : value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
}

function formatPropValue(prop?: ItemProperty): string | null {
  if (!prop || prop.value == null) return null;
  const raw = String(prop.value).trim();
  if (!raw || raw === "0" || raw === "0s" || raw === "0m") return null;
  if (prop.postfix && !raw.endsWith(prop.postfix)) {
    return `${raw}${prop.postfix}`;
  }
  return raw;
}

function getSteamProfileUrl(possibleAccountIds?: number[]) {
  const accountId = possibleAccountIds?.[0];

  if (accountId === undefined || !Number.isInteger(accountId)) {
    return null;
  }

  const steamId64 = BigInt("76561197960265728") + BigInt(accountId);
  return `https://steamcommunity.com/profiles/${steamId64}`;
}

function getRankBadgeUrl(rank?: number | null) {
  if (rank == null) {
    return null;
  }

  const tier = Math.floor(rank / 10);
  const subrank = rank % 10;

  if (tier < 1 || subrank < 1 || subrank > 6) {
    return null;
  }

  return `https://api.deadlock-api.com/v1/assets/ranks/${tier}/${subrank}/image?format=webp`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const heroId = Number(slug);

  if (!Number.isInteger(heroId)) {
    return { title: "Hero Not Found · Deadlock Codex" };
  }

  const hero = await getHero(heroId).catch(() => null);
  if (!hero) {
    return { title: "Hero Not Found · Deadlock Codex" };
  }

  return {
    title: `${hero.name} · Deadlock Codex`,
    description: `${hero.name} abilities, weapon stats, base statistics, popular items, lore, and regional leaderboards.`,
  };
}

function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-6">
      <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#2B66F0] dark:text-[#60A5FA]">
        {eyebrow}
      </p>
      <h2 className="mt-1.5 text-2xl font-black tracking-tight text-[#0F172A] dark:text-white md:text-3xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mt-2 max-w-2xl text-xs leading-6 text-[#64748B] dark:text-slate-400 md:text-sm">
          {subtitle}
        </p>
      )}
    </div>
  );
}

function ItemGroup({
  title,
  items,
  itemsByClass,
  itemsById,
}: {
  title: string;
  items: PopularItem[];
  itemsByClass: Map<string, GameItem>;
  itemsById: Map<number, GameItem>;
}) {
  return (
    <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
      <div className="mb-4 flex items-center justify-between border-b border-[#E2E8F0] pb-3 dark:border-slate-800">
        <h3 className="text-sm font-black uppercase tracking-wider text-[#0F172A] dark:text-white">
          {title}
        </h3>
        <ChevronsUpDown
          size={15}
          aria-label="Scrollable item list"
          className="text-[#2B66F0] dark:text-[#60A5FA]"
        />
      </div>

      {items.length === 0 ? (
        <p className="py-8 text-center text-xs text-[#64748B] dark:text-slate-400">
          No recorded picks yet.
        </p>
      ) : (
        <div className="max-h-[440px] space-y-2.5 overflow-y-auto pr-1">
          {items.map((item) => {
            const gameItem =
              itemsByClass.get(item.class_name) ?? itemsById.get(item.item_id);
            const image =
              gameItem?.shop_image_webp ||
              gameItem?.shop_image ||
              gameItem?.image_webp ||
              gameItem?.image;

            return (
              <div
                key={item.item_id}
                className="flex items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition hover:border-[#3B7BFA]/60 dark:border-slate-800 dark:bg-[#0B0F19]"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#0F172A] dark:border-slate-700">
                  {image ? (
                    <img
                      src={image}
                      alt={gameItem?.name || item.class_name}
                      loading="lazy"
                      className="h-full w-full object-contain p-0.5"
                    />
                  ) : (
                    <span className="text-xs text-slate-400">?</span>
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#0F172A] dark:text-white">
                    {gameItem?.name || formatName(item.class_name)}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
                    <span>Pick {item.pick_pct.toFixed(1)}%</span>
                    {gameItem?.cost ? (
                      <>
                        <span>·</span>
                        <span className="font-semibold text-[#B45309] dark:text-[#FFE11D]">
                          {gameItem.cost.toLocaleString("en-US")}
                        </span>
                      </>
                    ) : null}
                  </div>
                </div>

                <div className="shrink-0 text-right">
                  <p className="text-sm font-black text-[#2356D8] dark:text-[#60A5FA]">
                    {item.winrate_pct.toFixed(1)}%
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                    Win rate
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const sectionNav = [
  { href: "#abilities", label: "Abilities & Weapon" },
  { href: "#lore", label: "Lore" },
  { href: "#stats", label: "Base Stats" },
  { href: "#popular-items", label: "Popular Items" },
  { href: "#leaderboards", label: "Top Players" },
  { href: "#progression", label: "Progression" },
];

const statGroups = [
  {
    title: "Health & Vitality",
    keys: [
      "max_health",
      "base_health_regen",
      "ooc_health_regen",
      "stamina",
      "stamina_regen_per_second",
      "crit_damage_received_scale",
    ],
  },
  {
    title: "Movement",
    keys: [
      "max_move_speed",
      "sprint_speed",
      "crouch_speed",
      "move_acceleration",
      "ground_dash_distance_in_meters",
      "ground_dash_duration",
      "air_dash_distance_in_meters",
      "air_dash_duration",
    ],
  },
  {
    title: "Weapon & Melee",
    keys: [
      "weapon_power",
      "weapon_power_scale",
      "light_melee_damage",
      "heavy_melee_damage",
      "reload_speed",
      "proc_build_up_rate_scale",
    ],
  },
  {
    title: "Ability & Spirit",
    keys: [
      "ability_resource_max",
      "ability_resource_regen_per_second",
      "tech_duration",
      "tech_range",
    ],
  },
];

export default async function HeroDetailsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const heroId = Number(slug);

  if (!Number.isInteger(heroId)) {
    notFound();
  }

  const hero = await getHero(heroId);

  if (!hero) {
    notFound();
  }

  const [heroAbilities, primaryWeapon, upgradeItems, ...leaderboardResponses] =
    await Promise.all([
      getHeroAbilities(heroId),
      getWeaponItem(hero.items?.weapon_primary),
      getUpgradeItems(),
      ...LEADERBOARD_REGIONS.map(({ value }) =>
        getHeroLeaderboard(value, heroId)
      ),
    ]);

  const leaderboardAccountIds = [
    ...new Set(
      leaderboardResponses.flatMap(
        (leaderboard) =>
          leaderboard?.entries.flatMap(
            (entry) => entry.possible_account_ids || []
          ) || []
      )
    ),
  ];
  const steamProfiles = await getSteamProfiles(leaderboardAccountIds);

  const regionalLeaderboards = LEADERBOARD_REGIONS.map((region, index) => ({
    ...region,
    entries: leaderboardResponses[index]?.entries.slice(0, 5) || [],
  })).filter(({ entries }) => entries.length > 0);

  const itemsByClass = new Map(
    upgradeItems.map((item) => [item.class_name, item])
  );
  const itemsById = new Map(upgradeItems.map((item) => [item.id, item]));
  const abilitiesByClass = new Map(
    heroAbilities.map((item) => [item.class_name, item])
  );

  const abilitySlots = [
    { key: "signature1", label: "Ability 1", isUltimate: false },
    { key: "signature2", label: "Ability 2", isUltimate: false },
    { key: "signature3", label: "Ability 3", isUltimate: false },
    { key: "signature4", label: "Ultimate", isUltimate: true },
  ] as const;

  const signatureAbilities = abilitySlots
    .map((slot) => {
      const className = hero.items?.[slot.key];
      const item = className ? abilitiesByClass.get(className) : undefined;
      return {
        ...slot,
        className,
        item,
      };
    })
    .filter((entry) => entry.item || entry.className);

  const weaponInfo = primaryWeapon?.weapon_info;

  const heroRender =
    hero.images?.hero_card_gloat_webp ||
    hero.images?.hero_card_gloat ||
    hero.images?.hero_card_critical_webp ||
    hero.images?.icon_hero_card_webp ||
    hero.images?.icon_hero_card;

  const background =
    hero.images?.background_image_webp || hero.images?.background_image;

  const loreParagraphs = sanitizeRichText(hero.description?.lore);
  const roleBlurbs = sanitizeRichText(
    hero.description?.playstyle || hero.description?.role
  );

  const stats = Object.entries(hero.starting_stats || {});
  const levelEntries = Object.entries(hero.level_info || {}).sort(
    ([a], [b]) => Number(a) - Number(b)
  );
  const popularItems = hero.popular_items;

  return (
    <CodexShell activeNav="heroes">
      <div className="space-y-8">
        {/* HERO SHOWCASE BANNER — NATURAL ARTWORK */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0F131D] text-white shadow-xl">
          {background && (
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-cover bg-center opacity-55"
              style={{ backgroundImage: `url(${background})` }}
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F19]/95 via-[#0B0F19]/80 to-[#0B0F19]/65" />

          <div className="relative z-10 grid items-center gap-8 p-6 md:grid-cols-[340px_1fr] md:p-10">
            {/* PORTRAIT SHOWCASE */}
            <div className="relative flex h-[360px] items-end justify-center overflow-hidden rounded-3xl border border-white/15 bg-black/50 px-6 pt-6 shadow-2xl md:h-[420px]">
              {heroRender && (
                <img
                  src={heroRender}
                  alt={hero.name}
                  className="relative z-10 h-full w-full object-contain object-bottom"
                />
              )}
            </div>

            {/* HERO IDENTITY & SNAPSHOT */}
            <div>
              <div className="flex flex-wrap items-center gap-2.5 text-xs">
                <span className="rounded-full bg-[#2B66F0] px-3 py-1 font-extrabold uppercase tracking-wider text-white">
                  {formatName(hero.hero_type || "Hero")}
                </span>
                {hero.gender && (
                  <span className="rounded-full border border-white/15 bg-black/50 px-3 py-1 font-semibold text-slate-200">
                    {formatName(hero.gender)}
                  </span>
                )}
                {hero.complexity != null && (
                  <span className="rounded-full bg-[#FFE11D] px-3 py-1 font-extrabold text-[#111827]">
                    Complexity {"★".repeat(Math.min(hero.complexity, 4))}
                  </span>
                )}
              </div>

              <h1 className="mt-4 text-4xl font-black uppercase tracking-tight md:text-6xl">
                {hero.name}
              </h1>

              {roleBlurbs.length > 0 && (
                <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200 md:text-base">
                  {roleBlurbs[0]}
                </p>
              )}

              {hero.tags && hero.tags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {hero.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/15 bg-black/50 px-3 py-1 text-xs text-slate-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {/* QUICK COMBAT STATS */}
              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-white/15 bg-black/50 p-3.5 backdrop-blur-sm">
                  <p className="flex items-center gap-1.5 text-xs text-slate-300">
                    <Heart size={13} className="text-rose-400" />
                    Health
                  </p>
                  <p className="mt-1 text-xl font-black text-white">
                    {hero.starting_stats?.max_health?.value ?? "—"}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-black/50 p-3.5 backdrop-blur-sm">
                  <p className="flex items-center gap-1.5 text-xs text-slate-300">
                    <Footprints size={13} className="text-[#60A5FA]" />
                    Move Speed
                  </p>
                  <p className="mt-1 text-xl font-black text-white">
                    {hero.starting_stats?.max_move_speed?.value ?? "—"}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-black/50 p-3.5 backdrop-blur-sm">
                  <p className="flex items-center gap-1.5 text-xs text-slate-300">
                    <Zap size={13} className="text-[#FFE11D]" />
                    Stamina
                  </p>
                  <p className="mt-1 text-xl font-black text-white">
                    {hero.starting_stats?.stamina?.value ?? "—"}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/15 bg-black/50 p-3.5 backdrop-blur-sm">
                  <p className="flex items-center gap-1.5 text-xs text-slate-300">
                    <Crosshair size={13} className="text-emerald-400" />
                    Weapon DPS
                  </p>
                  <p className="mt-1 text-xl font-black text-white">
                    {weaponInfo?.damage_per_second != null
                      ? Math.round(weaponInfo.damage_per_second)
                      : hero.starting_stats?.heavy_melee_damage?.value ?? "—"}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href={`/builds?hero=${hero.id}`}
                  className="inline-flex items-center gap-2 rounded-full bg-[#FFE11D] px-6 py-3 text-xs font-extrabold text-[#111827] shadow-md transition hover:brightness-95"
                >
                  <Swords size={15} />
                  {hero.name} Community Builds
                  <ArrowRight size={14} />
                </Link>
                <Link
                  href="/heroes"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/45 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/15"
                >
                  <ArrowLeft size={14} />
                  All Heroes
                </Link>
              </div>
            </div>
          </div>

          {/* SECTION JUMP PILLS */}
          <div className="relative z-10 border-t border-white/10 bg-black/50 px-6 py-3.5 backdrop-blur-md">
            <nav
              aria-label="Hero dossier sections"
              className="flex flex-wrap gap-2"
            >
              {sectionNav.map((nav) => (
                <a
                  key={nav.href}
                  href={nav.href}
                  className="rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-bold text-slate-200 transition hover:bg-[#2B66F0] hover:text-white"
                >
                  {nav.label}
                </a>
              ))}
            </nav>
          </div>
        </section>

        {/* ABILITIES & WEAPON */}
        <section id="abilities" className="scroll-mt-24">
          <SectionHeading
            eyebrow="Hero Kit"
            title="Abilities & Primary Weapon"
            subtitle={`Core weapon profile and the four signature abilities defining ${hero.name}'s kit.`}
          />

          {/* PRIMARY WEAPON */}
          {primaryWeapon && (
            <div className="mb-6 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 p-2 dark:border-amber-500/30 dark:bg-amber-500/10">
                    {primaryWeapon.image_webp || primaryWeapon.image ? (
                      <img
                        src={primaryWeapon.image_webp || primaryWeapon.image}
                        alt={primaryWeapon.name}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Crosshair size={26} className="text-amber-500" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#B45309] dark:text-[#FFE11D]">
                      Primary Weapon
                    </p>
                    <h3 className="mt-1 text-2xl font-black text-[#0F172A] dark:text-white">
                      {primaryWeapon.name}
                    </h3>
                  </div>
                </div>

                {weaponInfo && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 dark:border-slate-800 dark:bg-[#0B0F19]">
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                        Bullet Dmg
                      </p>
                      <p className="mt-0.5 text-sm font-extrabold text-[#0F172A] dark:text-white">
                        {weaponInfo.bullet_damage != null
                          ? formatValue(weaponInfo.bullet_damage)
                          : "—"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 dark:border-slate-800 dark:bg-[#0B0F19]">
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                        Fire Rate
                      </p>
                      <p className="mt-0.5 text-sm font-extrabold text-[#0F172A] dark:text-white">
                        {weaponInfo.shots_per_second != null
                          ? `${weaponInfo.shots_per_second.toFixed(1)}/s`
                          : "—"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 dark:border-slate-800 dark:bg-[#0B0F19]">
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                        Ammo
                      </p>
                      <p className="mt-0.5 text-sm font-extrabold text-[#0F172A] dark:text-white">
                        {weaponInfo.clip_size ?? "—"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 dark:border-slate-800 dark:bg-[#0B0F19]">
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                        Reload
                      </p>
                      <p className="mt-0.5 text-sm font-extrabold text-[#0F172A] dark:text-white">
                        {weaponInfo.reload_duration != null
                          ? `${formatValue(weaponInfo.reload_duration)}s`
                          : "—"}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 dark:border-slate-800 dark:bg-[#0B0F19]">
                      <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                        Base DPS
                      </p>
                      <p className="mt-0.5 text-sm font-extrabold text-[#B45309] dark:text-[#FFE11D]">
                        {weaponInfo.damage_per_second != null
                          ? formatValue(Math.round(weaponInfo.damage_per_second))
                          : "—"}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ABILITY CARDS */}
          <div className="grid gap-5 md:grid-cols-2">
            {signatureAbilities.map(
              ({ key, label, isUltimate, item, className }) => {
                const icon = item?.image_webp || item?.image;
                const descLines = sanitizeRichText(item?.description?.desc);
                const cooldown = formatPropValue(
                  item?.properties?.AbilityCooldown
                );
                const range = formatPropValue(
                  item?.properties?.AbilityCastRange
                );
                const duration = formatPropValue(
                  item?.properties?.AbilityDuration
                );
                const charges = formatPropValue(
                  item?.properties?.AbilityCharges
                );

                return (
                  <article
                    key={key}
                    className={`flex flex-col justify-between rounded-3xl border p-6 shadow-sm transition ${
                      isUltimate
                        ? "border-[#3B7BFA]/50 bg-[#EFF6FF]/60 dark:border-blue-500/40 dark:bg-[#162038]"
                        : "border-[#E2E8F0] bg-white hover:border-[#3B7BFA] dark:border-slate-800 dark:bg-[#131A2A]"
                    }`}
                  >
                    <div>
                      <div className="flex items-start gap-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F172A] p-2 dark:border-slate-700">
                          {icon ? (
                            <img
                              src={icon}
                              alt={item?.name || label}
                              loading="lazy"
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <Sparkles size={22} className="text-[#60A5FA]" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <span
                            className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
                              isUltimate
                                ? "bg-[#FFE11D] text-[#111827]"
                                : "bg-[#EFF6FF] text-[#2356D8] dark:bg-blue-500/20 dark:text-[#60A5FA]"
                            }`}
                          >
                            {label}
                          </span>
                          <h3 className="mt-2 text-xl font-black text-[#0F172A] dark:text-white">
                            {item?.name || formatName(className || label)}
                          </h3>
                        </div>
                      </div>

                      <div className="mt-4 space-y-2 border-t border-[#E2E8F0] pt-4 text-sm leading-7 text-[#334155] dark:border-slate-800 dark:text-slate-300">
                        {descLines.length > 0 ? (
                          descLines.map((line, i) => <p key={i}>{line}</p>)
                        ) : (
                          <p className="italic text-[#64748B] dark:text-slate-500">
                            Ability description unavailable in catalog.
                          </p>
                        )}
                      </div>
                    </div>

                    {(cooldown || range || duration || charges) && (
                      <div className="mt-5 flex flex-wrap gap-2 border-t border-[#E2E8F0] pt-4 text-xs dark:border-slate-800">
                        {cooldown && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 font-semibold text-[#0F172A] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-200">
                            <Clock
                              size={12}
                              className="text-[#2B66F0] dark:text-[#60A5FA]"
                            />
                            {cooldown.endsWith("s") ? cooldown : `${cooldown}s`} CD
                          </span>
                        )}
                        {range && (
                          <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-[#475569] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-300">
                            Range {range}
                          </span>
                        )}
                        {duration && (
                          <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-[#475569] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-300">
                            Duration{" "}
                            {duration.endsWith("s") ? duration : `${duration}s`}
                          </span>
                        )}
                        {charges && Number(charges) > 1 && (
                          <span className="rounded-full bg-[#2B66F0] px-3 py-1 font-bold text-white">
                            {charges} Charges
                          </span>
                        )}
                      </div>
                    )}
                  </article>
                );
              }
            )}
          </div>
        </section>

        {/* HERO LORE */}
        <section id="lore" className="scroll-mt-24">
          <SectionHeading eyebrow="Background" title="Hero Lore" />

          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-7 shadow-sm dark:border-slate-800 dark:bg-[#131A2A] md:p-9">
            <div className="mb-4 flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.2em] text-[#2B66F0] dark:text-[#60A5FA]">
              <ScrollText size={15} />
              <span>Cursed Apple Dossier</span>
            </div>

            {loreParagraphs.length > 0 ? (
              <div className="space-y-4 text-base leading-8 text-[#334155] dark:text-slate-200">
                {loreParagraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            ) : (
              <p className="text-sm italic text-[#64748B] dark:text-slate-400">
                Official lore dossier for {hero.name} is still sealed.
              </p>
            )}
          </div>
        </section>

        {/* BASE STATISTICS */}
        <section id="stats" className="scroll-mt-24">
          <SectionHeading
            eyebrow="Hero Attributes"
            title="Base Statistics"
            subtitle="Starting attributes at level 0 before items or boons."
          />

          <div className="grid gap-5 md:grid-cols-2">
            {statGroups.map((group) => {
              const groupStats = group.keys
                .map((key) => ({
                  key,
                  stat: hero.starting_stats?.[key],
                }))
                .filter((entry) => entry.stat?.value !== undefined);

              if (groupStats.length === 0) return null;

              return (
                <div
                  key={group.title}
                  className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]"
                >
                  <h3 className="mb-4 border-b border-[#E2E8F0] pb-3 text-sm font-black uppercase tracking-wider text-[#2356D8] dark:border-slate-800 dark:text-[#60A5FA]">
                    {group.title}
                  </h3>

                  <dl className="grid grid-cols-2 gap-3">
                    {groupStats.map(({ key, stat }) => (
                      <div
                        key={key}
                        className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-[#0B0F19]"
                      >
                        <dt className="text-xs text-[#64748B] dark:text-slate-400">
                          {formatName(key)}
                        </dt>
                        <dd className="mt-1 text-lg font-black text-[#0F172A] dark:text-white">
                          {formatValue(stat!.value!)}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              );
            })}
          </div>

          <details className="mt-6 rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <summary className="cursor-pointer text-sm font-bold text-[#0F172A] dark:text-slate-200">
              View all raw starting statistics ({stats.length})
            </summary>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {stats.map(([key, stat]) => (
                <div
                  key={key}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-slate-800 dark:bg-[#0B0F19]"
                >
                  <p className="text-xs text-[#64748B] dark:text-slate-400">
                    {formatName(key)}
                  </p>
                  <p className="mt-1 text-base font-extrabold text-[#0F172A] dark:text-white">
                    {stat.value !== undefined ? formatValue(stat.value) : "—"}
                  </p>
                </div>
              ))}
            </div>
          </details>
        </section>

        {/* POPULAR ITEMS */}
        <section id="popular-items" className="scroll-mt-24">
          <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-[#2B66F0] dark:text-[#60A5FA]">
                Community Data
              </p>
              <h2 className="mt-1.5 text-2xl font-black tracking-tight text-[#0F172A] dark:text-white md:text-3xl">
                Popular Items
              </h2>
              <p className="mt-2 max-w-2xl text-xs leading-6 text-[#64748B] dark:text-slate-400 md:text-sm">
                Most-purchased upgrades by match phase with observed pick and
                win rates.
              </p>
            </div>

            <Link
              href={`/builds?hero=${hero.id}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#FFE11D] px-5 py-2.5 text-xs font-extrabold text-[#111827] transition hover:brightness-95"
            >
              <Swords size={14} />
              View Top 6 {hero.name} Builds
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <ItemGroup
              title="Early Game"
              items={popularItems?.early_game || []}
              itemsByClass={itemsByClass}
              itemsById={itemsById}
            />
            <ItemGroup
              title="Mid Game"
              items={popularItems?.mid_game || []}
              itemsByClass={itemsByClass}
              itemsById={itemsById}
            />
            <ItemGroup
              title="Late Game"
              items={popularItems?.late_game || []}
              itemsByClass={itemsByClass}
              itemsById={itemsById}
            />
          </div>
        </section>

        {/* TOP PLAYERS */}
        <section id="leaderboards" className="scroll-mt-24">
          <SectionHeading
            eyebrow="Ranked Leaderboards"
            title="Top Regional Players"
            subtitle={`The top five ranked players on ${hero.name} in each region, updated hourly.`}
          />

          {regionalLeaderboards.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
              {regionalLeaderboards.map(({ label, entries }) => (
                <div
                  key={label}
                  className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm dark:border-slate-800 dark:bg-[#131A2A]"
                >
                  <div className="flex items-center gap-2 border-b border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 dark:border-slate-800 dark:bg-[#0B0F19]">
                    <Trophy size={15} className="text-[#FFE11D]" />
                    <h3 className="text-sm font-black text-[#0F172A] dark:text-white">
                      {label}
                    </h3>
                  </div>

                  <ol className="divide-y divide-[#F1F5F9] dark:divide-slate-800/80">
                    {entries.map((player, index) => {
                      const steamProfile = player.possible_account_ids
                        ?.map((accountId) => steamProfiles[accountId])
                        .find((profile) => profile !== undefined);
                      const steamProfileUrl =
                        steamProfile?.profileurl ||
                        getSteamProfileUrl(player.possible_account_ids);
                      const rankBadgeUrl = getRankBadgeUrl(player.rank);
                      const playerName =
                        steamProfile?.personaname ||
                        player.account_name ||
                        "Unknown player";

                      return (
                        <li
                          key={`${player.account_name || "unknown"}-${index}`}
                          className="flex items-center gap-2.5 px-3.5 py-3"
                        >
                          <span className="w-5 text-xs font-extrabold text-[#2B66F0] dark:text-[#60A5FA]">
                            #{index + 1}
                          </span>

                          {steamProfileUrl ? (
                            <a
                              href={steamProfileUrl}
                              target="_blank"
                              rel="noreferrer"
                              title={`Open ${playerName}'s Steam profile`}
                              className="group flex min-w-0 flex-1 items-center gap-2 text-sm font-semibold text-[#0F172A] transition hover:text-[#2356D8] dark:text-slate-200 dark:hover:text-[#60A5FA]"
                            >
                              {steamProfile?.avatarmedium ? (
                                <img
                                  src={steamProfile.avatarmedium}
                                  alt=""
                                  loading="lazy"
                                  className="h-7 w-7 shrink-0 rounded-full"
                                />
                              ) : (
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFF6FF] text-xs font-bold text-[#2356D8] dark:bg-blue-500/20 dark:text-[#60A5FA]">
                                  {playerName.slice(0, 1).toUpperCase()}
                                </span>
                              )}
                              <span className="truncate">{playerName}</span>
                              <ExternalLink
                                size={11}
                                aria-hidden="true"
                                className="shrink-0 opacity-0 transition group-hover:opacity-100"
                              />
                            </a>
                          ) : (
                            <span className="flex min-w-0 flex-1 items-center gap-2 text-sm text-[#64748B] dark:text-slate-400">
                              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F1F5F9] text-xs font-bold text-[#64748B] dark:bg-slate-800 dark:text-slate-400">
                                {playerName.slice(0, 1).toUpperCase()}
                              </span>
                              <span className="truncate">{playerName}</span>
                            </span>
                          )}

                          {rankBadgeUrl ? (
                            <img
                              src={rankBadgeUrl}
                              alt={`Rank ${player.rank} badge`}
                              loading="lazy"
                              className="h-7 w-7 shrink-0 object-contain"
                            />
                          ) : (
                            <Trophy
                              size={15}
                              aria-label="Rank unavailable"
                              className="shrink-0 text-[#CBD5E1] dark:text-slate-600"
                            />
                          )}
                        </li>
                      );
                    })}
                  </ol>
                </div>
              ))}
            </div>
          ) : (
            <p className="rounded-3xl border border-[#E2E8F0] bg-white p-6 text-sm text-[#64748B] dark:border-slate-800 dark:bg-[#131A2A] dark:text-slate-400">
              Leaderboard data is currently unavailable for this hero.
            </p>
          )}
        </section>

        {/* META MATCHUPS & SYNERGIES */}
        <HeroMatchupsSection heroId={hero.id} heroName={hero.name} />

        {/* LEVEL PROGRESSION & TECHNICAL */}
        <section id="progression" className="scroll-mt-24 space-y-6">
          <SectionHeading
            eyebrow="Progression & Technical"
            title="Level Progression"
            subtitle="Soul thresholds and bonus upgrades earned at each boon level."
          />

          <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <div className="grid grid-cols-3 border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5 text-xs font-extrabold uppercase tracking-wider text-[#64748B] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-400">
              <span>Level</span>
              <span>Required Souls</span>
              <span>Bonus Upgrade</span>
            </div>

            <div className="max-h-[420px] overflow-y-auto">
              {levelEntries.map(([level, info]) => (
                <div
                  key={level}
                  className="grid grid-cols-3 border-b border-[#F1F5F9] px-5 py-3 text-sm last:border-0 hover:bg-[#F8FAFC] dark:border-slate-800/70 dark:hover:bg-slate-800/40"
                >
                  <span className="font-bold text-[#0F172A] dark:text-white">
                    Level {level}
                  </span>
                  <span className="font-semibold text-[#B45309] dark:text-[#FFE11D]">
                    {info.required_gold?.toLocaleString("en-US") ?? "—"}
                  </span>
                  <span className="text-[#64748B] dark:text-slate-400">
                    {info.bonus_currencies?.map(formatName).join(", ") || "—"}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <details className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <summary className="cursor-pointer text-sm font-bold text-[#0F172A] dark:text-slate-200">
              Technical identifiers (Hero ID #{hero.id} · {hero.class_name})
            </summary>

            <div className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-[#0B0F19]">
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Hero ID
                </p>
                <p className="mt-1 font-extrabold text-[#0F172A] dark:text-white">
                  {hero.id}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-[#0B0F19]">
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Class Name
                </p>
                <p className="mt-1 truncate font-extrabold text-[#0F172A] dark:text-white">
                  {hero.class_name}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-[#0B0F19]">
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Development
                </p>
                <p className="mt-1 font-extrabold text-[#0F172A] dark:text-white">
                  {hero.development_state || "Unknown"}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-[#0B0F19]">
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Complexity
                </p>
                <p className="mt-1 font-extrabold text-[#0F172A] dark:text-white">
                  {hero.complexity ?? "—"}
                </p>
              </div>
            </div>

            {hero.items && (
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                {Object.entries(hero.items).map(([key, value]) => (
                  <div
                    key={key}
                    className="flex justify-between gap-2 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-[#0B0F19]"
                  >
                    <span className="text-[#64748B] dark:text-slate-400">
                      {formatName(key)}
                    </span>
                    <span className="truncate font-mono font-semibold text-[#2356D8] dark:text-[#60A5FA]">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </details>
        </section>
      </div>
    </CodexShell>
  );
}
