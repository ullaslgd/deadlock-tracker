"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeftRight,
  Crosshair,
  Heart,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";
import type { SimHero, SimItem } from "@/app/api/simulator/route";

const MAX_SLOTS = 12;

const SLOT_STYLE = {
  weapon: {
    label: "Weapon",
    badge:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
  },
  vitality: {
    label: "Vitality",
    badge:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  spirit: {
    label: "Spirit",
    badge:
      "border-blue-200 bg-blue-50 text-[#2B66F0] dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
  },
};

type ComputedBuild = {
  totalCost: number;
  totalHealth: number;
  bulletResistPct: number;
  spiritResistPct: number;
  effectiveHpBullet: number;
  effectiveHpSpirit: number;
  weaponDamagePct: number;
  fireRatePct: number;
  spiritPower: number;
  cdrPct: number;
  burstDps: number;
  sustainedDps: number;
  headshotDps: number;
  dpsPer1kSouls: number;
  bulletLifestealPct: number;
  spiritLifestealPct: number;
  moveSpeed: number;
};

function computeStats(hero: SimHero, items: SimItem[], boonLevel: number): ComputedBuild {
  const levelBonusHp = (boonLevel - 1) * 32;
  const levelWeaponMult = 1 + (boonLevel - 1) * 0.025;

  let totalCost = 0;
  let bonusHealth = 0;
  let weaponDamagePct = 0;
  let fireRatePct = 0;
  let clipSizePct = 0;
  let spiritPower = 0;
  let bulletMultRemain = 1;
  let spiritMultRemain = 1;
  let cdrMultRemain = 1;
  let bulletLifestealPct = 0;
  let spiritLifestealPct = 0;
  let moveSpeed = hero.moveSpeed;

  for (const item of items) {
    totalCost += item.cost;
    bonusHealth += item.stats.bonusHealth;
    weaponDamagePct += item.stats.weaponDamagePct;
    fireRatePct += item.stats.fireRatePct;
    clipSizePct += item.stats.clipSizePct;
    spiritPower += item.stats.spiritPower;
    bulletLifestealPct += item.stats.bulletLifestealPct;
    spiritLifestealPct += item.stats.spiritLifestealPct;
    moveSpeed += item.stats.moveSpeed;

    // Multiplicative stacking for resistances and cooldown reduction (capped cleanly)
    if (item.stats.bulletResistPct > 0) {
      bulletMultRemain *= 1 - Math.min(item.stats.bulletResistPct, 80) / 100;
    }
    if (item.stats.spiritResistPct > 0) {
      spiritMultRemain *= 1 - Math.min(item.stats.spiritResistPct, 80) / 100;
    }
    if (item.stats.cooldownReductionPct > 0) {
      cdrMultRemain *= 1 - Math.min(item.stats.cooldownReductionPct, 60) / 100;
    }
  }

  const totalHealth = Math.round(hero.baseHealth + levelBonusHp + bonusHealth);
  const bulletResistPct = Math.min(80, Math.round((1 - bulletMultRemain) * 1000) / 10);
  const spiritResistPct = Math.min(80, Math.round((1 - spiritMultRemain) * 1000) / 10);
  const cdrPct = Math.min(65, Math.round((1 - cdrMultRemain) * 1000) / 10);

  const effectiveHpBullet = Math.round(totalHealth / Math.max(0.2, bulletMultRemain));
  const effectiveHpSpirit = Math.round(totalHealth / Math.max(0.2, spiritMultRemain));

  const weaponMult = levelWeaponMult * (1 + weaponDamagePct / 100);
  const fireMult = 1 + Math.max(-50, fireRatePct) / 100;
  const effectiveClip = Math.max(1, Math.round(hero.weapon.clipSize * (1 + clipSizePct / 100)));
  const effectiveShotsPerSec = Math.max(0.2, hero.weapon.shotsPerSecond * fireMult);

  const burstDps = Math.round(hero.weapon.baseDps * weaponMult * fireMult);
  const magFireTime = effectiveClip / effectiveShotsPerSec;
  const sustainedRatio = magFireTime / (magFireTime + hero.weapon.reloadDuration);
  const sustainedDps = Math.round(burstDps * sustainedRatio);
  const headshotDps = Math.round(burstDps * hero.weapon.critBonus);
  const dpsPer1kSouls = totalCost > 0 ? Number(((burstDps / totalCost) * 1000).toFixed(1)) : 0;

  return {
    totalCost,
    totalHealth,
    bulletResistPct,
    spiritResistPct,
    effectiveHpBullet,
    effectiveHpSpirit,
    weaponDamagePct: Math.round(weaponDamagePct),
    fireRatePct: Math.round(fireRatePct),
    spiritPower: Math.round(spiritPower),
    cdrPct,
    burstDps,
    sustainedDps,
    headshotDps,
    dpsPer1kSouls,
    bulletLifestealPct: Math.round(bulletLifestealPct),
    spiritLifestealPct: Math.round(spiritLifestealPct),
    moveSpeed: Number(moveSpeed.toFixed(1)),
  };
}

export default function SimulatorClient() {
  const [heroes, setHeroes] = useState<SimHero[]>([]);
  const [items, setItems] = useState<SimItem[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [heroId, setHeroId] = useState<number>(1);
  const [boonLevel, setBoonLevel] = useState<number>(12);
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [activeSlotGroup, setActiveSlotGroup] = useState<"A" | "B">("A");
  const [buildA, setBuildA] = useState<SimItem[]>([]);
  const [buildB, setBuildB] = useState<SimItem[]>([]);

  const [itemQuery, setItemQuery] = useState("");
  const [slotFilter, setSlotFilter] = useState<"all" | "weapon" | "vitality" | "spirit">("all");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const res = await fetch("/api/simulator", { signal: controller.signal });
        if (!res.ok) throw new Error("Failed");
        const json: { heroes: SimHero[]; items: SimItem[] } = await res.json();
        setHeroes(json.heroes);
        setItems(json.items);
        if (json.heroes[0]) setHeroId(json.heroes[0].id);
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }

    void load();
    return () => controller.abort();
  }, []);

  const hero = heroes.find((h) => h.id === heroId) ?? heroes[0] ?? null;

  function addItem(item: SimItem) {
    const setter = activeSlotGroup === "A" ? setBuildA : setBuildB;
    setter((prev) => {
      if (prev.length >= MAX_SLOTS || prev.some((i) => i.id === item.id)) {
        return prev;
      }
      return [...prev, item];
    });
  }

  function removeItem(group: "A" | "B", id: number) {
    const setter = group === "A" ? setBuildA : setBuildB;
    setter((prev) => prev.filter((i) => i.id !== id));
  }

  const visibleItems = items.filter(
    (item) =>
      (slotFilter === "all" || item.slot === slotFilter) &&
      item.name.toLowerCase().includes(itemQuery.trim().toLowerCase())
  );

  if (status === "error") {
    return (
      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
        <p className="text-sm text-[#475569] dark:text-slate-300">
          Unable to load simulator catalog.
        </p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#2B66F0] px-5 py-2.5 text-xs font-bold text-white"
        >
          <RefreshCw size={14} />
          Retry
        </button>
      </div>
    );
  }

  if (status === "loading" || !hero) {
    return (
      <div className="space-y-6">
        <div className="h-36 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]" />
        <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
          <div className="h-96 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]" />
          <div className="h-96 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]" />
        </div>
      </div>
    );
  }

  const statsA = computeStats(hero, buildA, boonLevel);
  const statsB = computeStats(hero, buildB, boonLevel);

  return (
    <div className="w-full space-y-6">
      {/* HERO & LEVEL CONTROLS */}
      <section className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-4">
            <div className="h-16 w-14 shrink-0 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F131D] dark:border-slate-700">
              {hero.image && (
                <img
                  src={hero.image}
                  alt={hero.name}
                  className="h-full w-full object-cover"
                />
              )}
            </div>

            <div>
              <label
                htmlFor="sim-hero-select"
                className="block text-[11px] font-extrabold uppercase tracking-wider text-[#2B66F0] dark:text-[#60A5FA]"
              >
                Hero Target
              </label>
              <select
                id="sim-hero-select"
                value={hero.id}
                onChange={(e) => setHeroId(Number(e.target.value))}
                className="mt-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-sm font-black text-[#0F172A] outline-none focus:border-[#2B66F0] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-white"
              >
                {heroes.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="min-w-[200px]">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-[#64748B] dark:text-slate-400">
                  Boon Level
                </span>
                <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-black text-[#2B66F0] dark:bg-blue-950/60 dark:text-[#60A5FA]">
                  Lv {boonLevel}
                </span>
              </div>
              <input
                type="range"
                min={1}
                max={30}
                value={boonLevel}
                onChange={(e) => setBoonLevel(Number(e.target.value))}
                className="mt-2 w-full accent-[#2B66F0]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setCompareMode((prev) => {
                  const next = !prev;
                  if (!next) setActiveSlotGroup("A");
                  return next;
                });
              }}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-extrabold transition ${
                compareMode
                  ? "bg-[#FFE11D] text-[#111827] shadow-sm"
                  : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#2B66F0] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-200"
              }`}
            >
              <ArrowLeftRight size={14} />
              {compareMode ? "Compare Mode: ON (A vs B)" : "Compare Two Builds"}
            </button>

            <button
              type="button"
              onClick={() => {
                if (activeSlotGroup === "A") setBuildA([]);
                else setBuildB([]);
              }}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-[#475569] hover:border-rose-400 hover:text-rose-600 dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-300"
            >
              <Trash2 size={13} />
              Clear {compareMode ? `Build ${activeSlotGroup}` : "Slots"}
            </button>
          </div>
        </div>
      </section>

      {/* MAIN 2-COLUMN WORKBENCH */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.15fr_1fr] xl:items-start">
        {/* LEFT: STAT OUTPUT + SLOTTED BUILD A/B */}
        <div className="space-y-6">
          {/* STATS DASHBOARD */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-amber-600 dark:text-amber-300">
                <Crosshair size={14} />
                Burst Weapon DPS
              </div>
              <p className="mt-2 text-3xl font-black text-[#0F172A] dark:text-white">
                {statsA.burstDps.toLocaleString("en-US")}
              </p>
              <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                Sustained: {statsA.sustainedDps} · Headshot: {statsA.headshotDps}
              </p>
              {compareMode && (
                <p
                  className={`mt-2 text-xs font-black ${
                    statsA.burstDps >= statsB.burstDps
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  vs Build B:{" "}
                  {statsA.burstDps - statsB.burstDps >= 0 ? "+" : ""}
                  {statsA.burstDps - statsB.burstDps} DPS (B: {statsB.burstDps})
                </p>
              )}
            </div>

            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-emerald-600 dark:text-emerald-300">
                <Shield size={14} />
                Bullet Effective HP
              </div>
              <p className="mt-2 text-3xl font-black text-[#0F172A] dark:text-white">
                {statsA.effectiveHpBullet.toLocaleString("en-US")}
              </p>
              <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                HP: {statsA.totalHealth} · Bullet Resist: {statsA.bulletResistPct}%
              </p>
              {compareMode && (
                <p
                  className={`mt-2 text-xs font-black ${
                    statsA.effectiveHpBullet >= statsB.effectiveHpBullet
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  vs Build B:{" "}
                  {statsA.effectiveHpBullet - statsB.effectiveHpBullet >= 0
                    ? "+"
                    : ""}
                  {statsA.effectiveHpBullet - statsB.effectiveHpBullet} EHP (B:{" "}
                  {statsB.effectiveHpBullet})
                </p>
              )}
            </div>

            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase text-[#2B66F0] dark:text-[#60A5FA]">
                <Heart size={14} />
                Spirit Effective HP
              </div>
              <p className="mt-2 text-3xl font-black text-[#0F172A] dark:text-white">
                {statsA.effectiveHpSpirit.toLocaleString("en-US")}
              </p>
              <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                Spirit Resist: {statsA.spiritResistPct}% · Spirit Power:{" "}
                {statsA.spiritPower}
              </p>
              {compareMode && (
                <p
                  className={`mt-2 text-xs font-black ${
                    statsA.effectiveHpSpirit >= statsB.effectiveHpSpirit
                      ? "text-emerald-600 dark:text-emerald-400"
                      : "text-rose-600 dark:text-rose-400"
                  }`}
                >
                  vs Build B:{" "}
                  {statsA.effectiveHpSpirit - statsB.effectiveHpSpirit >= 0
                    ? "+"
                    : ""}
                  {statsA.effectiveHpSpirit - statsB.effectiveHpSpirit} EHP (B:{" "}
                  {statsB.effectiveHpSpirit})
                </p>
              )}
            </div>
          </div>

          {/* SECONDARY EFFICIENCY STRIP */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 dark:border-slate-800 dark:bg-[#131A2A]">
              <p className="text-[10px] font-extrabold uppercase text-[#64748B] dark:text-slate-400">
                Build A Cost
              </p>
              <p className="mt-1 text-lg font-black text-[#B45309] dark:text-[#FFE11D]">
                {statsA.totalCost.toLocaleString("en-US")}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 dark:border-slate-800 dark:bg-[#131A2A]">
              <p className="text-[10px] font-extrabold uppercase text-[#64748B] dark:text-slate-400">
                DPS / 1k Souls
              </p>
              <p className="mt-1 text-lg font-black text-[#2B66F0] dark:text-[#60A5FA]">
                {statsA.dpsPer1kSouls}
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 dark:border-slate-800 dark:bg-[#131A2A]">
              <p className="text-[10px] font-extrabold uppercase text-[#64748B] dark:text-slate-400">
                Cooldown Red.
              </p>
              <p className="mt-1 text-lg font-black text-[#0F172A] dark:text-white">
                {statsA.cdrPct}%
              </p>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 dark:border-slate-800 dark:bg-[#131A2A]">
              <p className="text-[10px] font-extrabold uppercase text-[#64748B] dark:text-slate-400">
                Lifesteal (B / S)
              </p>
              <p className="mt-1 text-lg font-black text-emerald-600 dark:text-emerald-400">
                {statsA.bulletLifestealPct}% / {statsA.spiritLifestealPct}%
              </p>
            </div>
          </div>

          {/* SLOTTED LOADOUT(S) */}
          {(["A", ...(compareMode ? ["B"] : [])] as ("A" | "B")[]).map((group) => {
            const list = group === "A" ? buildA : buildB;
            const summary = group === "A" ? statsA : statsB;
            const isEditing = activeSlotGroup === group;

            return (
              <section
                key={group}
                className={`rounded-3xl border bg-white p-5 shadow-sm transition dark:bg-[#131A2A] ${
                  isEditing
                    ? "border-[#2B66F0]"
                    : "border-[#E2E8F0] dark:border-slate-800"
                }`}
              >
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-black text-[#0F172A] dark:text-white">
                        {compareMode ? `Build ${group} Loadout` : "Equipped Loadout"}{" "}
                        ({list.length}/{MAX_SLOTS})
                      </h2>
                      {compareMode && (
                        <button
                          type="button"
                          onClick={() => setActiveSlotGroup(group)}
                          className={`rounded-full px-3 py-0.5 text-[11px] font-extrabold ${
                            isEditing
                              ? "bg-[#2B66F0] text-white"
                              : "bg-[#F1F5F9] text-[#475569] dark:bg-[#0B0F19] dark:text-slate-300"
                          }`}
                        >
                          {isEditing ? "Adding here" : `Select Build ${group}`}
                        </button>
                      )}
                    </div>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                      {summary.totalCost.toLocaleString("en-US")} souls ·{" "}
                      {summary.burstDps} DPS · {summary.effectiveHpBullet} Bullet EHP
                    </p>
                  </div>
                </div>

                {list.length === 0 ? (
                  <p className="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFC] p-6 text-center text-xs text-[#64748B] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-400">
                    Click any item from the shop catalog to equip up to{" "}
                    {MAX_SLOTS} upgrades.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {list.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => removeItem(group, item.id)}
                        className="group flex items-center gap-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 text-left transition hover:border-rose-400 dark:border-slate-800 dark:bg-[#0B0F19]"
                      >
                        {item.image && (
                          <img
                            src={item.image}
                            alt=""
                            className="h-9 w-9 shrink-0 rounded-xl bg-[#0F131D] object-contain p-1"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-bold text-[#0F172A] dark:text-white">
                            {item.name}
                          </p>
                          <p className="text-[10px] font-semibold text-[#64748B] dark:text-slate-400">
                            {item.cost.toLocaleString("en-US")} · Remove
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>

        {/* RIGHT: ITEM CATALOG PICKER */}
        <section className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-black text-[#0F172A] dark:text-white">
                <Zap size={16} className="text-[#2B66F0]" />
                Curiosity Shop Items
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Click an item to add to{" "}
                {compareMode ? `Build ${activeSlotGroup}` : "your build"}
              </p>
            </div>
            <span className="rounded-full bg-[#FFE11D] px-2.5 py-0.5 text-[11px] font-extrabold text-[#111827]">
              {visibleItems.length} items
            </span>
          </div>

          <div className="space-y-3">
            <div className="relative">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
              />
              <input
                type="search"
                value={itemQuery}
                onChange={(e) => setItemQuery(e.target.value)}
                placeholder="Search item name (e.g. Ricochet, Escalating Exposure)..."
                className="w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-4 text-xs text-[#0F172A] outline-none focus:border-[#2B66F0] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-white"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(["all", "weapon", "vitality", "spirit"] as const).map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSlotFilter(slot)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold capitalize transition ${
                    slotFilter === slot
                      ? "bg-[#2B66F0] text-white"
                      : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300"
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid max-h-[600px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
            {visibleItems.map((item) => {
              const currentList = activeSlotGroup === "A" ? buildA : buildB;
              const isEquipped = currentList.some((i) => i.id === item.id);
              const style = SLOT_STYLE[item.slot];

              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={isEquipped || currentList.length >= MAX_SLOTS}
                  onClick={() => addItem(item)}
                  className={`flex items-center gap-3 rounded-2xl border p-2.5 text-left transition ${
                    isEquipped
                      ? "border-[#2B66F0] bg-[#EFF6FF] opacity-65 dark:bg-blue-950/30"
                      : "border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#2B66F0]/60 dark:border-slate-800 dark:bg-[#0B0F19]"
                  }`}
                >
                  {item.image && (
                    <img
                      src={item.image}
                      alt=""
                      loading="lazy"
                      className="h-10 w-10 shrink-0 rounded-xl bg-[#0F131D] object-contain p-1"
                    />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[9px] font-extrabold ${style.badge}`}
                      >
                        T{item.tier}
                      </span>
                      <span className="text-[10px] font-bold text-[#64748B] dark:text-slate-400">
                        {item.cost.toLocaleString("en-US")}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-black text-[#0F172A] dark:text-white">
                      {item.name}
                    </p>
                  </div>
                  {!isEquipped ? (
                    <Plus size={14} className="shrink-0 text-[#2B66F0]" />
                  ) : (
                    <Sparkles size={13} className="shrink-0 text-[#2B66F0]" />
                  )}
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
