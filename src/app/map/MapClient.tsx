"use client";

import { useState } from "react";
import {
  Clock,
  Compass,
  Flame,
  Gem,
  MapPin,
  Package,
  RefreshCw,
  Skull,
  Sparkles,
  Zap,
} from "lucide-react";

type NodeCategory =
  | "midboss"
  | "urn"
  | "sinners"
  | "camps"
  | "teleporter"
  | "shop";

type MapNode = {
  id: string;
  label: string;
  category: NodeCategory;
  x: number;
  y: number;
  spawnSeconds: number;
  spawnLabel: string;
  respawnLabel: string;
  reward: string;
  tip: string;
};

const CATEGORY_META: Record<
  NodeCategory,
  { label: string; color: string; pill: string; icon: typeof Skull }
> = {
  midboss: {
    label: "Mid-Boss & Buffs",
    color: "#E11D48",
    pill: "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/15 dark:text-rose-300",
    icon: Skull,
  },
  urn: {
    label: "Soul Urn",
    color: "#FFE11D",
    pill: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
    icon: Gem,
  },
  sinners: {
    label: "Sinner's Sacrifice",
    color: "#9333EA",
    pill: "border-purple-200 bg-purple-50 text-purple-800 dark:border-purple-500/30 dark:bg-purple-500/15 dark:text-purple-300",
    icon: Flame,
  },
  camps: {
    label: "Neutral Camps",
    color: "#10B981",
    pill: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
    icon: Compass,
  },
  teleporter: {
    label: "Teleporters",
    color: "#2B66F0",
    pill: "border-blue-200 bg-blue-50 text-[#2B66F0] dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
    icon: Zap,
  },
  shop: {
    label: "Secret Shop",
    color: "#0EA5E9",
    pill: "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-500/30 dark:bg-sky-500/15 dark:text-sky-300",
    icon: Package,
  },
};

const MAP_NODES: MapNode[] = [
  {
    id: "mid-boss",
    label: "Mid-Boss Pit",
    category: "midboss",
    x: 400,
    y: 340,
    spawnSeconds: 600,
    spawnLabel: "10:00",
    respawnLabel: "6:00 (after kill)",
    reward: "Rejuvenator Crystal (+Resurrections, Hero Fire Rate & Trooper Buff)",
    tip: "Secure a pick or force enemies off outer walkers before pulling Mid-Boss. Heavy melee the falling Rejuvenator Crystal right as it touches the floor.",
  },
  {
    id: "bridge-left",
    label: "West Bridge Buff",
    category: "midboss",
    x: 245,
    y: 340,
    spawnSeconds: 300,
    spawnLabel: "5:00",
    respawnLabel: "5:00",
    reward: "Casting, Gun, Survival, or Movement Rune (4m duration)",
    tip: "Push your wave into enemy tower at 4:40 so you reach the bridge buff uncontested right at 5:00.",
  },
  {
    id: "bridge-right",
    label: "East Bridge Buff",
    category: "midboss",
    x: 555,
    y: 340,
    spawnSeconds: 300,
    spawnLabel: "5:00",
    respawnLabel: "5:00",
    reward: "Casting, Gun, Survival, or Movement Rune (4m duration)",
    tip: "Movement & Casting runes enable instant diagonal ganks onto mid lane immediately after pickup.",
  },
  {
    id: "urn-west",
    label: "West Soul Urn Spawn",
    category: "urn",
    x: 105,
    y: 340,
    spawnSeconds: 600,
    spawnLabel: "10:00",
    respawnLabel: "5:00 (after delivery)",
    reward: "Team-wide Soul Bounty + Extra Ability Point for runner",
    tip: "Announced 30s ahead. If your team is down by 8%+ net worth, delivery shifts closer to your side for safer comebacks.",
  },
  {
    id: "urn-east",
    label: "East Soul Urn Drop-Off",
    category: "urn",
    x: 695,
    y: 340,
    spawnSeconds: 600,
    spawnLabel: "10:00",
    respawnLabel: "Alternates West/East",
    reward: "+25% Bonus Souls to runner & global AP",
    tip: "Urn carriers are silenced and disarmed but keep sprint bonuses—drop it briefly in teamfights with Active Reload/Return Fire ready.",
  },
  {
    id: "sinners-nw",
    label: "NW Sinner's Sacrifice",
    category: "sinners",
    x: 215,
    y: 205,
    spawnSeconds: 480,
    spawnLabel: "8:00",
    respawnLabel: "5:00",
    reward: "Permanent Golden Statue Buffs + Bonus Souls on final punch",
    tip: "Wait until all 4 lights align on the jackpot timing and Heavy Melee on the last light for maximum permanent buffs.",
  },
  {
    id: "sinners-se",
    label: "SE Sinner's Sacrifice",
    category: "sinners",
    x: 585,
    y: 475,
    spawnSeconds: 480,
    spawnLabel: "8:00",
    respawnLabel: "5:00",
    reward: "Permanent Golden Statue Buffs + Bonus Souls on final punch",
    tip: "Stealing the enemy team's Sinner's machine after knocking down a side Walker yields huge permanent stat swings.",
  },
  {
    id: "tier3-nw",
    label: "NW Tier 3 Camp",
    category: "camps",
    x: 150,
    y: 155,
    spawnSeconds: 480,
    spawnLabel: "8:00",
    respawnLabel: "6:00",
    reward: "Large Soul Cluster (High Neutral HP)",
    tip: "Requires Monster Rounds, Ricochet, or high Spirit AoE early. Clear between pushing side lanes.",
  },
  {
    id: "tier3-se",
    label: "SE Tier 3 Camp",
    category: "camps",
    x: 650,
    y: 525,
    spawnSeconds: 480,
    spawnLabel: "8:00",
    respawnLabel: "6:00",
    reward: "Large Soul Cluster (High Neutral HP)",
    tip: "Watch the minimap while clearing deep Tier 3 camps—enemies often collapse from base ziplines.",
  },
  {
    id: "tier2-mid-n",
    label: "North Medium Camp",
    category: "camps",
    x: 335,
    y: 185,
    spawnSeconds: 240,
    spawnLabel: "4:00",
    respawnLabel: "5:00",
    reward: "Medium Soul Payout + Unsecured Bag",
    tip: "Spend unsecured souls from neutral camps quickly at a Secret Shop so you don't drop them on death.",
  },
  {
    id: "tier2-mid-s",
    label: "South Medium Camp",
    category: "camps",
    x: 465,
    y: 495,
    spawnSeconds: 240,
    spawnLabel: "4:00",
    respawnLabel: "5:00",
    reward: "Medium Soul Payout + Unsecured Bag",
    tip: "Great post-wave farm rotation after clearing your 4-minute lane troopers.",
  },
  {
    id: "small-w",
    label: "West T1 Neutral Camp",
    category: "camps",
    x: 175,
    y: 455,
    spawnSeconds: 120,
    spawnLabel: "2:00",
    respawnLabel: "3:00",
    reward: "Fast Early-Game Souls",
    tip: "Clear immediately after shoving the 2:00 lane wave before enemy Guardians punish.",
  },
  {
    id: "tp-west",
    label: "West Lane Teleporter",
    category: "teleporter",
    x: 120,
    y: 260,
    spawnSeconds: 0,
    spawnLabel: "0:00",
    respawnLabel: "Subway cooldown per hero",
    reward: "Cross-map rotation to East Lane in ~3 seconds",
    tip: "Use subway teleporters right after shoving West lane to surprise overextended enemies pushing East.",
  },
  {
    id: "tp-east",
    label: "East Lane Teleporter",
    category: "teleporter",
    x: 680,
    y: 420,
    spawnSeconds: 0,
    spawnLabel: "0:00",
    respawnLabel: "Subway cooldown per hero",
    reward: "Cross-map rotation to West Lane in ~3 seconds",
    tip: "Ideal for Urn escorts and saving side Walkers without giving up mid wave pressure.",
  },
  {
    id: "shop-mid",
    label: "Mid Secret Shop",
    category: "shop",
    x: 400,
    y: 255,
    spawnSeconds: 0,
    spawnLabel: "0:00",
    respawnLabel: "Always Open",
    reward: "Buy items forward & bank Unsecured Souls",
    tip: "Always stop by the forward Secret Shop after farming enemy jungle camps so unsecured bags convert into permanent items.",
  },
];

const TIMER_MILESTONES = [
  {
    time: "0:00",
    title: "Laning & Side Teleporters Open",
    detail: "Secure every trooper orb and deny enemy orbs before crossing mid bridge.",
  },
  {
    time: "2:00",
    title: "Tier 1 Small Camps & Golden Statues",
    detail: "Break wooden crates and smash Golden Statues during wave resets for free permanent stats.",
  },
  {
    time: "4:00",
    title: "Tier 2 Medium Camps Spawn",
    detail: "Farm Medium camps between waves; convert unsecured soul bags early.",
  },
  {
    time: "5:00",
    title: "Bridge Buff Runes Activate",
    detail: "West & East bridge runes spawn every 5:00—rotate with a teammate to contest.",
  },
  {
    time: "8:00",
    title: "Sinner's Sacrifice & Tier 3 Camps",
    detail: "Jackpot-melee Sinner's Sacrifice machines for huge permanent Spirit, Health, & Fire Rate buffs.",
  },
  {
    time: "10:00",
    title: "Soul Urn & Mid-Boss Unlock",
    detail: "First Soul Urn spawns at 10:00 and Mid-Boss awakens beneath the central cathedral.",
  },
];

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

export default function MapClient() {
  const [filter, setFilter] = useState<"all" | NodeCategory>("all");
  const [selectedId, setSelectedId] = useState<string>("mid-boss");
  const [matchSeconds, setMatchSeconds] = useState<number>(600);

  const visibleNodes = MAP_NODES.filter(
    (node) => filter === "all" || node.category === filter
  );
  const activeNode =
    MAP_NODES.find((node) => node.id === selectedId) ?? MAP_NODES[0];
  const activeMeta = CATEGORY_META[activeNode.category];
  const ActiveIcon = activeMeta.icon;

  return (
    <div className="w-full space-y-6">
      {/* LAYER FILTER + TIMELINE SIMULATOR BAR */}
      <section className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFilter("all")}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                filter === "all"
                  ? "bg-[#2B66F0] text-white shadow-sm"
                  : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300"
              }`}
            >
              All Callouts ({MAP_NODES.length})
            </button>
            {(Object.entries(CATEGORY_META) as [
              NodeCategory,
              (typeof CATEGORY_META)[NodeCategory],
            ][]).map(([key, meta]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${
                  filter === key
                    ? "bg-[#2B66F0] text-white shadow-sm"
                    : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300"
                }`}
              >
                {meta.label}
              </button>
            ))}
          </div>

          <div className="flex min-w-[260px] flex-col gap-1.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 dark:border-slate-800 dark:bg-[#0B0F19]">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-[#64748B] dark:text-slate-400">
                <Clock size={13} className="text-[#2B66F0]" />
                Match Clock Preview
              </span>
              <span className="rounded-full bg-[#FFE11D] px-2.5 py-0.5 font-black text-[#111827]">
                {formatClock(matchSeconds)}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={1500}
              step={30}
              value={matchSeconds}
              onChange={(e) => setMatchSeconds(Number(e.target.value))}
              className="w-full accent-[#2B66F0]"
            />
          </div>
        </div>
      </section>

      {/* MAIN 2-COLUMN MAP + INSPECTOR */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.35fr_1fr] xl:items-start">
        {/* INTERACTIVE TACTICAL SVG MAP */}
        <section className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-[#0F131D] p-4 shadow-sm dark:border-slate-800 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
            <span className="inline-flex items-center gap-2 font-bold">
              <MapPin size={14} className="text-[#FFE11D]" />
              The Cursed Apple — 3-Lane Schematic (York · Broadway · Greenwich)
            </span>
            <span className="text-[11px] text-slate-400">
              Bright pins = Active at {formatClock(matchSeconds)}
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0B0F19]">
            <svg
              viewBox="0 0 800 680"
              role="img"
              aria-label="Interactive Deadlock Cursed Apple tactical map"
              className="h-auto w-full select-none"
            >
              {/* City block grid backdrop */}
              <defs>
                <pattern
                  id="grid"
                  width="40"
                  height="40"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="rgba(148,163,184,0.08)"
                    strokeWidth="1"
                  />
                </pattern>
              </defs>
              <rect width="800" height="680" fill="url(#grid)" />

              {/* Neutral Jungle Quadrants */}
              <rect
                x="130"
                y="130"
                width="190"
                height="160"
                rx="22"
                fill="rgba(16,185,129,0.06)"
                stroke="rgba(16,185,129,0.18)"
              />
              <rect
                x="480"
                y="130"
                width="190"
                height="160"
                rx="22"
                fill="rgba(16,185,129,0.06)"
                stroke="rgba(16,185,129,0.18)"
              />
              <rect
                x="130"
                y="390"
                width="190"
                height="160"
                rx="22"
                fill="rgba(16,185,129,0.06)"
                stroke="rgba(16,185,129,0.18)"
              />
              <rect
                x="480"
                y="390"
                width="190"
                height="160"
                rx="22"
                fill="rgba(16,185,129,0.06)"
                stroke="rgba(16,185,129,0.18)"
              />

              {/* 3 Lanes: West (Yellow), Mid (Blue), East (Green) */}
              <path
                d="M 350 75 Q 100 130 95 340 Q 100 550 350 605"
                fill="none"
                stroke="#F59E0B"
                strokeOpacity="0.45"
                strokeWidth="14"
                strokeLinecap="round"
              />
              <line
                x1="400"
                y1="75"
                x2="400"
                y2="605"
                stroke="#3B7BFA"
                strokeOpacity="0.55"
                strokeWidth="16"
                strokeLinecap="round"
              />
              <path
                d="M 450 75 Q 700 130 705 340 Q 700 550 450 605"
                fill="none"
                stroke="#10B981"
                strokeOpacity="0.45"
                strokeWidth="14"
                strokeLinecap="round"
              />

              {/* Subway Teleporter Link */}
              <line
                x1="120"
                y1="260"
                x2="680"
                y2="420"
                stroke="#2B66F0"
                strokeOpacity="0.35"
                strokeDasharray="6 6"
                strokeWidth="2"
              />

              {/* River / Bridge Line */}
              <line
                x1="60"
                y1="340"
                x2="740"
                y2="340"
                stroke="rgba(148,163,184,0.22)"
                strokeDasharray="4 6"
                strokeWidth="2"
              />

              {/* Bases */}
              <rect
                x="320"
                y="24"
                width="160"
                height="56"
                rx="16"
                fill="#1E3A8A"
                stroke="#60A5FA"
                strokeWidth="2"
              />
              <text
                x="400"
                y="57"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="13"
                fontWeight="800"
              >
                SAPPHIRE PATRON
              </text>

              <rect
                x="320"
                y="600"
                width="160"
                height="56"
                rx="16"
                fill="#78350F"
                stroke="#FBBF24"
                strokeWidth="2"
              />
              <text
                x="400"
                y="633"
                textAnchor="middle"
                fill="#FFFFFF"
                fontSize="13"
                fontWeight="800"
              >
                AMBER PATRON
              </text>

              {/* Lane Labels */}
              <text x="60" y="185" fill="#FBBF24" fontSize="11" fontWeight="800">
                YORK (WEST)
              </text>
              <text x="415" y="120" fill="#60A5FA" fontSize="11" fontWeight="800">
                BROADWAY (MID)
              </text>
              <text x="645" y="185" fill="#34D399" fontSize="11" fontWeight="800">
                GREENWICH (EAST)
              </text>

              {/* Interactive Map Pins */}
              {visibleNodes.map((node) => {
                const isSelected = node.id === activeNode.id;
                const isActive = matchSeconds >= node.spawnSeconds;
                const color = CATEGORY_META[node.category].color;

                return (
                  <g
                    key={node.id}
                    onClick={() => setSelectedId(node.id)}
                    className="cursor-pointer"
                  >
                    {isSelected && (
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={23}
                        fill="none"
                        stroke="#FFE11D"
                        strokeWidth="2.5"
                      />
                    )}
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={isSelected ? 15 : 12}
                      fill={color}
                      fillOpacity={isActive ? 1 : 0.32}
                      stroke="#0B0F19"
                      strokeWidth="2.5"
                    />
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      fill={node.category === "urn" ? "#111827" : "#FFFFFF"}
                      fontSize="10"
                      fontWeight="900"
                    >
                      {node.spawnLabel === "0:00"
                        ? "•"
                        : node.spawnLabel.replace(":00", "m")}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </section>

        {/* RIGHT: SELECTED NODE INSPECTOR + CALLOUT LIST */}
        <aside className="space-y-5">
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${activeMeta.pill}`}
                >
                  <ActiveIcon size={13} />
                  {activeMeta.label}
                </span>
                <h2 className="mt-3 text-2xl font-black text-[#0F172A] dark:text-white">
                  {activeNode.label}
                </h2>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs font-extrabold ${
                  matchSeconds >= activeNode.spawnSeconds
                    ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    : "bg-[#F1F5F9] text-[#64748B] dark:bg-[#0B0F19] dark:text-slate-400"
                }`}
              >
                {matchSeconds >= activeNode.spawnSeconds
                  ? "SPAWNED"
                  : `Unlocks ${activeNode.spawnLabel}`}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-[#0B0F19]">
                <p className="text-[10px] font-extrabold uppercase text-[#64748B] dark:text-slate-400">
                  Initial Spawn
                </p>
                <p className="mt-1 text-lg font-black text-[#2B66F0] dark:text-[#60A5FA]">
                  {activeNode.spawnLabel}
                </p>
              </div>
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 dark:border-slate-800 dark:bg-[#0B0F19]">
                <p className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase text-[#64748B] dark:text-slate-400">
                  <RefreshCw size={10} />
                  Respawn
                </p>
                <p className="mt-1 text-sm font-black text-[#0F172A] dark:text-white">
                  {activeNode.respawnLabel}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-[#0B0F19]">
              <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#2B66F0] dark:text-[#60A5FA]">
                Objective Reward
              </p>
              <p className="mt-1 text-sm font-bold text-[#0F172A] dark:text-white">
                {activeNode.reward}
              </p>
            </div>

            <div className="mt-4 rounded-2xl border border-blue-200 bg-[#EFF6FF] p-4 dark:border-blue-900/50 dark:bg-blue-950/30">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#2B66F0] dark:text-[#60A5FA]">
                <Sparkles size={12} />
                Pro Rotation Tip
              </p>
              <p className="mt-1.5 text-sm leading-6 text-[#334155] dark:text-slate-200">
                {activeNode.tip}
              </p>
            </div>
          </div>

          {/* QUICK CALLOUT DIRECTORY */}
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <h3 className="mb-3 text-sm font-black uppercase tracking-wider text-[#0F172A] dark:text-white">
              Quick Callout Directory
            </h3>
            <div className="grid max-h-[260px] grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {visibleNodes.map((node) => {
                const isSelected = node.id === activeNode.id;
                const unlocked = matchSeconds >= node.spawnSeconds;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedId(node.id)}
                    className={`flex items-center justify-between gap-2 rounded-2xl border p-2.5 text-left text-xs transition ${
                      isSelected
                        ? "border-[#2B66F0] bg-[#2B66F0] text-white"
                        : "border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#2B66F0]/50 dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-200"
                    }`}
                  >
                    <span className="truncate font-bold">{node.label}</span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                        isSelected
                          ? "bg-[#FFE11D] text-[#111827]"
                          : unlocked
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : "bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {node.spawnLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* SPAWN TIMING CHEATSHEET GRID (6 CARDS = 2 EVEN ROWS ON XL) */}
      <section className="space-y-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#2B66F0] dark:text-[#60A5FA]">
            Macro Clock Reference
          </p>
          <h2 className="mt-1 text-2xl font-black text-[#0F172A] dark:text-white">
            Every Key Spawn Timer
          </h2>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {TIMER_MILESTONES.map((m) => (
            <article
              key={m.time}
              className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]"
            >
              <span className="inline-block rounded-full bg-[#FFE11D] px-3 py-1 text-xs font-black text-[#111827]">
                {m.time}
              </span>
              <h3 className="mt-3 text-lg font-black text-[#0F172A] dark:text-white">
                {m.title}
              </h3>
              <p className="mt-2 text-sm leading-6 text-[#475569] dark:text-slate-300">
                {m.detail}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
