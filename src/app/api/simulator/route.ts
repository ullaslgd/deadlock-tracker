import { NextResponse } from "next/server";

const API_BASE = "https://api.deadlock-api.com/v1";

type RawProperty = {
  value?: string | number;
};

type RawWeaponInfo = {
  bullet_damage?: number;
  damage_per_shot?: number;
  damage_per_second?: number;
  damage_per_second_with_reload?: number;
  shots_per_second?: number;
  bullets?: number;
  clip_size?: number;
  reload_duration?: number;
  crit_bonus_start?: number;
};

type RawHero = {
  id: number;
  name: string;
  player_selectable?: boolean;
  disabled?: boolean;
  hero_type?: string;
  images?: {
    icon_hero_card_webp?: string;
    icon_hero_card?: string;
  };
  items?: Record<string, string>;
  starting_stats?: Record<string, { value?: number }>;
};

type RawItem = {
  id: number;
  class_name: string;
  name: string;
  type?: string;
  disabled?: boolean;
  shopable?: boolean;
  item_slot_type?: "weapon" | "vitality" | "spirit";
  item_tier?: number;
  cost?: number;
  shop_image_webp?: string;
  image_webp?: string;
  weapon_info?: RawWeaponInfo;
  properties?: Record<string, RawProperty>;
};

export type SimHero = {
  id: number;
  name: string;
  role: string;
  image: string | null;
  baseHealth: number;
  baseHealthRegen: number;
  moveSpeed: number;
  stamina: number;
  weapon: {
    bulletDamage: number;
    shotsPerSecond: number;
    clipSize: number;
    reloadDuration: number;
    critBonus: number;
    baseDps: number;
  };
};

export type SimItem = {
  id: number;
  name: string;
  slot: "weapon" | "vitality" | "spirit";
  tier: number;
  cost: number;
  image: string | null;
  stats: {
    weaponDamagePct: number;
    fireRatePct: number;
    clipSizePct: number;
    spiritPower: number;
    bonusHealth: number;
    bulletResistPct: number;
    spiritResistPct: number;
    cooldownReductionPct: number;
    bulletLifestealPct: number;
    spiritLifestealPct: number;
    healthRegen: number;
    moveSpeed: number;
  };
};

function numProp(props: Record<string, RawProperty> | undefined, ...keys: string[]): number {
  if (!props) return 0;
  let total = 0;
  for (const key of keys) {
    const raw = props[key]?.value;
    if (raw == null) continue;
    const parsed = parseFloat(String(raw).replace(/[^0-9.-]/g, ""));
    if (Number.isFinite(parsed)) {
      total += parsed;
    }
  }
  return total;
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`API ${response.status}`);
  return response.json();
}

export async function GET() {
  try {
    const [heroesRaw, itemsRaw] = await Promise.all([
      fetchJson<RawHero[]>(`${API_BASE}/assets/heroes`),
      fetchJson<RawItem[]>(`${API_BASE}/assets/items`),
    ]);

    const itemByClass = new Map(itemsRaw.map((item) => [item.class_name, item]));

    const heroes: SimHero[] = heroesRaw
      .filter((h) => h.player_selectable && !h.disabled)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((h) => {
        const primaryClass = h.items?.weapon_primary;
        const primaryWeapon = primaryClass ? itemByClass.get(primaryClass) : undefined;
        const w = primaryWeapon?.weapon_info;

        const pellets = Math.max(1, w?.bullets ?? 1);
        const bulletDmg = (w?.bullet_damage ?? w?.damage_per_shot ?? 12) * (w?.damage_per_shot ? 1 : pellets);
        const shotsPerSec = w?.shots_per_second ?? 5;
        const clip = w?.clip_size ?? 20;
        const reload = w?.reload_duration ?? 2.0;
        const crit = w?.crit_bonus_start ?? 1.6;
        const baseDps = w?.damage_per_second ?? bulletDmg * shotsPerSec;

        return {
          id: h.id,
          name: h.name,
          role: (h.hero_type || "Combatant").replace(/[_-]+/g, " "),
          image: h.images?.icon_hero_card_webp || h.images?.icon_hero_card || null,
          baseHealth: h.starting_stats?.max_health?.value ?? 600,
          baseHealthRegen: h.starting_stats?.base_health_regen?.value ?? 2,
          moveSpeed: h.starting_stats?.max_move_speed?.value ?? 6.8,
          stamina: h.starting_stats?.stamina?.value ?? 3,
          weapon: {
            bulletDamage: Number(bulletDmg.toFixed(1)),
            shotsPerSecond: Number(shotsPerSec.toFixed(2)),
            clipSize: clip,
            reloadDuration: Number(reload.toFixed(2)),
            critBonus: Number(crit.toFixed(2)),
            baseDps: Number(baseDps.toFixed(1)),
          },
        };
      });

    const items: SimItem[] = itemsRaw
      .filter(
        (i): i is RawItem & { item_slot_type: "weapon" | "vitality" | "spirit"; cost: number } =>
          i.type === "upgrade" &&
          !i.disabled &&
          i.shopable !== false &&
          (i.cost ?? 0) > 0 &&
          (i.item_slot_type === "weapon" ||
            i.item_slot_type === "vitality" ||
            i.item_slot_type === "spirit")
      )
      .sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name))
      .map((i) => ({
        id: i.id,
        name: i.name,
        slot: i.item_slot_type,
        tier: i.item_tier ?? 1,
        cost: i.cost,
        image: i.shop_image_webp || i.image_webp || null,
        stats: {
          weaponDamagePct: numProp(
            i.properties,
            "BaseAttackDamagePercent",
            "WeaponPower"
          ),
          fireRatePct: numProp(i.properties, "BonusFireRate"),
          clipSizePct: numProp(i.properties, "BonusClipSizePercent"),
          spiritPower: numProp(i.properties, "TechPower", "SpiritPower", "SpiritPowerInnate"),
          bonusHealth: numProp(i.properties, "BonusHealth"),
          bulletResistPct: numProp(i.properties, "BulletResist", "BulletArmorDamageReduction"),
          spiritResistPct: numProp(i.properties, "TechResist", "TechArmorDamageReduction"),
          cooldownReductionPct: numProp(i.properties, "CooldownReduction"),
          bulletLifestealPct: numProp(i.properties, "BulletLifestealPercent"),
          spiritLifestealPct: numProp(i.properties, "TechLifestealPercent", "SpiritLifestealPercent"),
          healthRegen: numProp(
            i.properties,
            "BonusHealthRegen",
            "OutOfCombatHealthRegen"
          ),
          moveSpeed: numProp(i.properties, "BonusMoveSpeed", "BonusSprintSpeed"),
        },
      }));

    return NextResponse.json({ heroes, items });
  } catch (error) {
    console.error("Simulator API error:", error);
    return NextResponse.json(
      { error: "Unable to load simulator dataset" },
      { status: 500 }
    );
  }
}
