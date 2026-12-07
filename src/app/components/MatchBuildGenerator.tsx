"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  Copy,
  Crosshair,
  Flame,
  RefreshCw,
  Search,
  Shield,
  Shuffle,
  Sparkles,
  Swords,
  Trash2,
  UserCheck,
  Users,
  X,
  Zap,
} from "lucide-react";
import type {
  GeneratedMatchBuild,
  MatchBuildItem,
  PlaystyleMode,
} from "@/lib/matchBuildEngine";

type HeroSummary = {
  id: number;
  name: string;
  player_selectable: boolean;
  disabled: boolean;
  hero_type?: string;
  images?: {
    icon_hero_card_webp?: string;
    icon_hero_card?: string;
  };
};

type PickerTarget = "player" | "enemy";

const PLAYSTYLE_OPTIONS: {
  id: PlaystyleMode;
  label: string;
  hint: string;
}[] = [
  { id: "balanced", label: "Adaptive", hint: "Balanced core + counters" },
  { id: "weapon", label: "Gun Carry", hint: "Prioritize weapon DPS" },
  { id: "spirit", label: "Spirit Burst", hint: "Prioritize ability scaling" },
  { id: "survivability", label: "Frontline", hint: "Extra armor & sustain" },
];

const HERO_TYPE_FILTERS = [
  { id: "all", label: "All" },
  { id: "marksman", label: "Marksman" },
  { id: "brawler", label: "Brawler" },
  { id: "assassin", label: "Assassin" },
  { id: "mystic", label: "Mystic" },
  { id: "healer", label: "Healer" },
] as const;

const SLOT_STYLES: Record<
  "weapon" | "vitality" | "spirit",
  { label: string; badge: string; border: string }
> = {
  weapon: {
    label: "Weapon",
    badge:
      "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-500/20 dark:text-amber-300 dark:border-amber-500/35",
    border: "hover:border-amber-300 dark:hover:border-amber-400/60",
  },
  vitality: {
    label: "Vitality",
    badge:
      "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:border-emerald-500/35",
    border: "hover:border-emerald-300 dark:hover:border-emerald-400/60",
  },
  spirit: {
    label: "Spirit",
    badge:
      "bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-500/20 dark:text-violet-300 dark:border-violet-500/35",
    border: "hover:border-violet-300 dark:hover:border-violet-400/60",
  },
};

const THREAT_BAR_COLORS: Record<string, string> = {
  Low: "bg-emerald-500",
  Moderate: "bg-amber-400",
  High: "bg-orange-500",
  Extreme: "bg-rose-500",
};

const THREAT_TEXT_COLORS: Record<string, string> = {
  Low: "text-emerald-600 dark:text-emerald-400",
  Moderate: "text-amber-600 dark:text-amber-400",
  High: "text-orange-600 dark:text-orange-400",
  Extreme: "text-rose-600 dark:text-rose-400",
};

function getHeroPortrait(hero?: HeroSummary | null): string | null {
  if (!hero) return null;
  return (
    hero.images?.icon_hero_card_webp || hero.images?.icon_hero_card || null
  );
}

function formatSouls(amount: number): string {
  return amount.toLocaleString("en-US");
}

function BuildItemCard({ item }: { item: MatchBuildItem }) {
  const slotStyle = SLOT_STYLES[item.slot];
  const isCounter = item.source === "counter";

  return (
    <div
      className={`group flex flex-col justify-between rounded-2xl border p-4 transition ${
        isCounter
          ? "border-[#3B7BFA]/40 bg-[#EFF6FF]/65 shadow-sm hover:border-[#2356D8] dark:border-blue-500/40 dark:bg-blue-950/30"
          : `border-[#E2E8F0] bg-[#F8FAFC] dark:border-slate-800 dark:bg-[#0B0F19] ${slotStyle.border}`
      }`}
    >
      <div>
        <div className="flex items-start gap-3">
          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#0F172A] dark:border-slate-700">
            {item.image ? (
              <img
                src={item.image}
                alt={item.name}
                loading="lazy"
                className="h-full w-full object-contain p-0.5"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                ?
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${
                  isCounter
                    ? "bg-[#2B66F0] text-white"
                    : "border border-[#E2E8F0] bg-white text-[#475569] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {isCounter ? "Counter Pick" : "Hero Core"}
              </span>

              <span
                className={`rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${slotStyle.badge}`}
              >
                {slotStyle.label}
              </span>

              {item.isActive && (
                <span className="rounded-full bg-[#FFE11D] px-2 py-0.5 text-[10px] font-extrabold uppercase text-[#111827]">
                  Active
                </span>
              )}
            </div>

            <h4 className="mt-1.5 truncate text-sm font-extrabold text-[#0F172A] dark:text-white">
              {item.name}
            </h4>

            <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#64748B] dark:text-slate-400">
              <span className="font-bold text-[#B45309] dark:text-[#FFE11D]">
                {formatSouls(item.cost)} souls
              </span>
              {item.winRate !== null && (
                <>
                  <span>·</span>
                  <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                    {item.winRate.toFixed(1)}% WR
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <p className="mt-2.5 text-xs leading-5 text-[#334155] dark:text-slate-300">
          {item.reason}
        </p>
      </div>

      {(item.countersHeroes.length > 0 || item.guideTip) && (
        <div className="mt-2.5 space-y-2 border-t border-[#E2E8F0] pt-2 dark:border-slate-800">
          {item.countersHeroes.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {item.countersHeroes.slice(0, 4).map((enemyName) => (
                <span
                  key={enemyName}
                  className="rounded-md bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300"
                >
                  vs {enemyName}
                </span>
              ))}
            </div>
          )}
          {item.guideTip && (
            <p className="text-[11px] leading-4 text-[#64748B] dark:text-slate-400">
              <span className="font-bold text-[#2356D8] dark:text-[#60A5FA]">
                Tip:
              </span>{" "}
              {item.guideTip}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

export default function MatchBuildGenerator() {
  const [heroes, setHeroes] = useState<HeroSummary[]>([]);
  const [heroStatus, setHeroStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const [heroAttempt, setHeroAttempt] = useState(0);

  const [playerHeroId, setPlayerHeroId] = useState<number | null>(null);
  const [enemyHeroIds, setEnemyHeroIds] = useState<number[]>([]);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget>("player");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [playstyle, setPlaystyle] = useState<PlaystyleMode>("balanced");

  const [buildResult, setBuildResult] = useState<GeneratedMatchBuild | null>(
    null
  );
  const [buildStatus, setBuildStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [buildError, setBuildError] = useState<string | null>(null);
  const [buildAttempt, setBuildAttempt] = useState(0);
  const [copiedSummary, setCopiedSummary] = useState(false);

  const resultsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadHeroes() {
      setHeroStatus("loading");
      try {
        const response = await fetch("/api/heroes", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Failed to load heroes");
        }
        const data: HeroSummary[] = await response.json();
        const playable = data
          .filter((hero) => hero.player_selectable && !hero.disabled)
          .sort((a, b) => a.name.localeCompare(b.name));
        setHeroes(playable);
        setHeroStatus("ready");
      } catch {
        if (!controller.signal.aborted) {
          setHeroStatus("error");
        }
      }
    }

    void loadHeroes();
    return () => controller.abort();
  }, [heroAttempt]);

  const heroById = useMemo(
    () => new Map(heroes.map((hero) => [hero.id, hero])),
    [heroes]
  );

  const playerHero = playerHeroId ? heroById.get(playerHeroId) ?? null : null;
  const enemyHeroes = useMemo(
    () =>
      enemyHeroIds
        .map((id) => heroById.get(id))
        .filter((hero): hero is HeroSummary => Boolean(hero)),
    [enemyHeroIds, heroById]
  );

  const isReadyToBuild = playerHeroId !== null && enemyHeroIds.length === 6;

  useEffect(() => {
    if (!playerHeroId || enemyHeroIds.length !== 6) {
      return;
    }

    const controller = new AbortController();

    async function generate() {
      setBuildStatus("loading");
      setBuildError(null);
      try {
        const response = await fetch("/api/match-build", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            heroId: playerHeroId,
            enemyHeroIds,
            playstyle,
          }),
          signal: controller.signal,
        });

        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload?.error || "Failed to generate build");
        }

        setBuildResult(payload as GeneratedMatchBuild);
        setBuildStatus("ready");
      } catch (err) {
        if (!controller.signal.aborted) {
          setBuildError(
            err instanceof Error
              ? err.message
              : "Could not generate match build."
          );
          setBuildStatus("error");
        }
      }
    }

    void generate();
    return () => controller.abort();
  }, [playerHeroId, enemyHeroIds, playstyle, buildAttempt]);

  const visibleHeroes = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return heroes.filter((hero) => {
      if (typeFilter !== "all" && hero.hero_type !== typeFilter) return false;
      if (!needle) return true;
      return `${hero.name} ${hero.hero_type ?? ""}`
        .toLowerCase()
        .includes(needle);
    });
  }, [heroes, search, typeFilter]);

  function handleSelectHero(heroId: number) {
    if (pickerTarget === "player") {
      setPlayerHeroId(heroId);
      setEnemyHeroIds((prev) => prev.filter((id) => id !== heroId));
      if (enemyHeroIds.length < 6) {
        setPickerTarget("enemy");
      }
      return;
    }

    if (heroId === playerHeroId) {
      return;
    }

    setEnemyHeroIds((prev) => {
      if (prev.includes(heroId)) {
        return prev.filter((id) => id !== heroId);
      }
      if (prev.length >= 6) {
        return prev;
      }
      return [...prev, heroId];
    });
  }

  function removeEnemy(heroId: number) {
    setEnemyHeroIds((prev) => prev.filter((id) => id !== heroId));
    setPickerTarget("enemy");
    setBuildResult(null);
    setBuildStatus("idle");
  }

  function handleReset() {
    setPlayerHeroId(null);
    setEnemyHeroIds([]);
    setPickerTarget("player");
    setBuildResult(null);
    setBuildStatus("idle");
    setBuildError(null);
  }

  function handleRandomMatch() {
    if (heroes.length < 7) return;
    const pool = [...heroes];
    for (let i = pool.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const chosenPlayer = pool[0];
    const chosenEnemies = pool.slice(1, 7);
    setPlayerHeroId(chosenPlayer.id);
    setEnemyHeroIds(chosenEnemies.map((h) => h.id));
    setPickerTarget("enemy");
  }

  async function handleCopyBuildSummary() {
    if (!buildResult) return;
    const lines = [
      `DEADLOCK CODEX — REAL-TIME MATCH BUILD`,
      `Hero: ${buildResult.playerHero.name} (${buildResult.playstyle.toUpperCase()})`,
      `Enemies: ${buildResult.enemies.map((e) => e.name).join(", ")}`,
      "",
      ...buildResult.phases.map(
        (phase) =>
          `${phase.title} (${formatSouls(phase.totalSouls)} souls):\n` +
          phase.items
            .map(
              (item) =>
                `  - ${item.name} [${item.source === "counter" ? "COUNTER" : "CORE"}] (${formatSouls(item.cost)}) — ${item.reason}`
            )
            .join("\n")
      ),
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  return (
    <section id="match-builder" className="space-y-6">
      {/* ROYAL BLUE HEADER BANNER */}
      <div className="flex flex-col justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#3B7BFA] via-[#2B66F0] to-[#1D4ED8] p-6 text-white shadow-xl shadow-blue-500/20 lg:flex-row lg:items-center lg:p-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#FFE11D]" />
            Real-Time Match Build
          </div>

          <h1 className="mt-3 text-3xl font-black tracking-tight md:text-4xl">
            Custom Build For Your Exact Matchup
          </h1>

          <p className="mt-2 max-w-2xl text-xs leading-6 text-blue-100 md:text-sm">
            Pick your hero and the 6 enemy heroes in your lobby. Deadlock Codex
            analyzes enemy threats and fuses your hero&apos;s top meta core with
            real-time counter-items.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRandomMatch}
            disabled={heroStatus !== "ready" || heroes.length < 7}
            className="inline-flex items-center gap-2 rounded-full bg-[#FFE11D] px-5 py-2.5 text-xs font-extrabold text-[#111827] shadow-md transition hover:brightness-95 disabled:opacity-40"
          >
            <Shuffle size={14} />
            Random 6-Enemy Match
          </button>

          {(playerHeroId !== null || enemyHeroIds.length > 0) && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              <Trash2 size={14} />
              Clear Draft
            </button>
          )}
        </div>
      </div>

      {/* DRAFT CONSOLE */}
      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A] md:p-7">
        <div className="grid gap-6 lg:grid-cols-[270px_1fr]">
          {/* YOUR HERO SLOT */}
          <div>
            <div className="mb-2.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2356D8] dark:text-[#60A5FA]">
                <UserCheck size={14} />
                Your Hero (1)
              </span>
              {playerHero && (
                <button
                  type="button"
                  onClick={() => {
                    setPlayerHeroId(null);
                    setPickerTarget("player");
                    setBuildResult(null);
                    setBuildStatus("idle");
                  }}
                  className="text-[11px] font-bold text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
                >
                  Change
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setPickerTarget("player")}
              className={`flex h-28 w-full items-center gap-3.5 rounded-2xl border p-3 text-left transition ${
                pickerTarget === "player"
                  ? "border-[#2B66F0] bg-[#EFF6FF] ring-2 ring-[#3B7BFA]/30 dark:bg-blue-950/40"
                  : playerHero
                    ? "border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#3B7BFA]/50 dark:border-slate-700 dark:bg-[#0B0F19]"
                    : "border-dashed border-[#CBD5E1] bg-[#F8FAFC] hover:border-[#3B7BFA] dark:border-slate-700 dark:bg-[#0B0F19]"
              }`}
            >
              {playerHero ? (
                <>
                  <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#0F172A] dark:border-slate-700">
                    {getHeroPortrait(playerHero) && (
                      <img
                        src={getHeroPortrait(playerHero)!}
                        alt={playerHero.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#2356D8] dark:text-[#60A5FA]">
                      Playing As
                    </p>
                    <p className="mt-0.5 truncate text-lg font-black text-[#0F172A] dark:text-white">
                      {playerHero.name}
                    </p>
                    {playerHero.hero_type && (
                      <p className="mt-0.5 text-xs capitalize text-[#64748B] dark:text-slate-400">
                        {playerHero.hero_type}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex w-full flex-col items-center justify-center text-center">
                  <Swords size={22} className="text-[#2B66F0] dark:text-[#60A5FA]" />
                  <p className="mt-1.5 text-sm font-extrabold text-[#0F172A] dark:text-white">
                    Select Your Hero
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                    Click a hero below
                  </p>
                </div>
              )}
            </button>
          </div>

          {/* 6 ENEMY HERO SLOTS */}
          <div>
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                <Users size={14} />
                Enemy Team ({enemyHeroIds.length} / 6)
              </span>

              <span className="text-[11px] font-medium text-[#64748B] dark:text-slate-400">
                {enemyHeroIds.length < 6
                  ? `Select ${6 - enemyHeroIds.length} more enemy ${
                      6 - enemyHeroIds.length === 1 ? "hero" : "heroes"
                    }`
                  : "All 6 enemy slots filled — live build active"}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              {Array.from({ length: 6 }).map((_, index) => {
                const enemy = enemyHeroes[index];
                const portrait = getHeroPortrait(enemy);

                if (enemy) {
                  return (
                    <button
                      key={enemy.id}
                      type="button"
                      onClick={() => removeEnemy(enemy.id)}
                      title={`Remove ${enemy.name}`}
                      className="group relative flex h-28 flex-col items-center justify-between overflow-hidden rounded-2xl border border-rose-200 bg-rose-50/60 p-2 text-center transition hover:border-rose-400 dark:border-rose-500/40 dark:bg-rose-950/25"
                    >
                      <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#475569] shadow-xs transition group-hover:bg-rose-500 group-hover:text-white dark:bg-slate-800 dark:text-slate-200">
                        <X size={11} />
                      </span>

                      <div className="h-16 w-14 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#0F172A] dark:border-slate-700">
                        {portrait && (
                          <img
                            src={portrait}
                            alt={enemy.name}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <span className="w-full truncate text-xs font-bold text-[#0F172A] dark:text-white">
                        {enemy.name}
                      </span>
                    </button>
                  );
                }

                return (
                  <button
                    key={`empty-${index}`}
                    type="button"
                    onClick={() => setPickerTarget("enemy")}
                    className={`flex h-28 flex-col items-center justify-center rounded-2xl border border-dashed p-2 text-center transition ${
                      pickerTarget === "enemy"
                        ? "border-rose-300 bg-rose-50/40 text-rose-600 hover:bg-rose-50 dark:border-rose-500/40 dark:bg-rose-950/15 dark:text-rose-300"
                        : "border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B] hover:border-[#94A3B8] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-400"
                    }`}
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full border border-current text-sm font-bold">
                      +
                    </span>
                    <span className="mt-2 text-[11px] font-bold">
                      Enemy {index + 1}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* PICKER CONTROLS */}
        <div className="mt-6 border-t border-[#E2E8F0] pt-5 dark:border-slate-800">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-slate-700 dark:bg-[#0B0F19]">
                <button
                  type="button"
                  onClick={() => setPickerTarget("player")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    pickerTarget === "player"
                      ? "bg-[#2B66F0] text-white shadow-xs"
                      : "text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Picking: Your Hero
                </button>
                <button
                  type="button"
                  onClick={() => setPickerTarget("enemy")}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    pickerTarget === "enemy"
                      ? "bg-rose-600 text-white shadow-xs"
                      : "text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  Picking: Enemy ({enemyHeroIds.length}/6)
                </button>
              </div>

              <div className="relative min-w-[200px] flex-1 sm:flex-initial">
                <Search
                  size={14}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
                />
                <input
                  type="search"
                  aria-label="Search hero roster"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Filter heroes..."
                  className="w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-3 text-xs text-[#0F172A] outline-none placeholder:text-[#94A3B8] focus:border-[#3B7BFA] focus:bg-white dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {HERO_TYPE_FILTERS.map((filter) => (
                <button
                  key={filter.id}
                  type="button"
                  onClick={() => setTypeFilter(filter.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    typeFilter === filter.id
                      ? "bg-[#FFE11D] text-[#111827]"
                      : "bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A] dark:bg-slate-800 dark:text-slate-300"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* HERO ROSTER GRID */}
          <div className="mt-4">
            {heroStatus === "loading" && (
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10">
                {Array.from({ length: 10 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-14 animate-pulse rounded-xl bg-[#F1F5F9] dark:bg-slate-800"
                  />
                ))}
              </div>
            )}

            {heroStatus === "error" && (
              <div className="flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300">
                <span>Unable to load Deadlock hero roster.</span>
                <button
                  type="button"
                  onClick={() => setHeroAttempt((n) => n + 1)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-3 py-1.5 text-xs font-bold text-white"
                >
                  <RefreshCw size={13} />
                  Retry
                </button>
              </div>
            )}

            {heroStatus === "ready" && (
              <div className="grid max-h-56 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
                {visibleHeroes.map((hero) => {
                  const isPlayer = hero.id === playerHeroId;
                  const isEnemy = enemyHeroIds.includes(hero.id);
                  const disabledInEnemyMode =
                    pickerTarget === "enemy" &&
                    (isPlayer || (!isEnemy && enemyHeroIds.length >= 6));
                  const portrait = getHeroPortrait(hero);

                  return (
                    <button
                      key={hero.id}
                      type="button"
                      disabled={disabledInEnemyMode}
                      onClick={() => handleSelectHero(hero.id)}
                      className={`relative flex items-center gap-2 rounded-xl border p-1.5 text-left transition ${
                        isPlayer
                          ? "border-[#2B66F0] bg-[#EFF6FF] text-[#1D4ED8] ring-1 ring-[#2B66F0] dark:bg-blue-950/50 dark:text-blue-200"
                          : isEnemy
                            ? "border-rose-400 bg-rose-50 text-rose-700 ring-1 ring-rose-300 dark:border-rose-500/60 dark:bg-rose-950/40 dark:text-rose-200"
                            : disabledInEnemyMode
                              ? "cursor-not-allowed border-[#E2E8F0] bg-[#F8FAFC] text-[#94A3B8] opacity-50 dark:border-slate-800 dark:bg-[#0B0F19]"
                              : "border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-[#3B7BFA]/60 hover:bg-white dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      <div className="h-9 w-7 shrink-0 overflow-hidden rounded-lg bg-[#0F172A]">
                        {portrait && (
                          <img
                            src={portrait}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold">
                          {hero.name}
                        </p>
                        <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                          {isPlayer
                            ? "YOU"
                            : isEnemy
                              ? "ENEMY"
                              : hero.hero_type ?? "Hero"}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* PLAYSTYLE BIAS BAR */}
          <div className="mt-5 flex flex-col gap-3 border-t border-[#E2E8F0] pt-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-xs font-extrabold text-[#0F172A] dark:text-white">
              <Zap size={14} className="text-[#2B66F0] dark:text-[#60A5FA]" />
              Build Focus:
            </div>
            <div className="flex flex-wrap gap-2">
              {PLAYSTYLE_OPTIONS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setPlaystyle(option.id)}
                  title={option.hint}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                    playstyle === option.id
                      ? "bg-[#2B66F0] text-white shadow-xs"
                      : "bg-[#F1F5F9] text-[#475569] hover:text-[#0F172A] dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* LIVE BUILD OUTPUT */}
      <div ref={resultsRef}>
        {!isReadyToBuild && (
          <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#CBD5E1] bg-white px-6 py-12 text-center shadow-sm dark:border-slate-700 dark:bg-[#131A2A]">
            <Sparkles size={26} className="text-[#2B66F0] dark:text-[#60A5FA]" />
            <h3 className="mt-3 text-lg font-black text-[#0F172A] dark:text-white">
              {playerHero
                ? `Select ${6 - enemyHeroIds.length} more enemy ${
                    6 - enemyHeroIds.length === 1 ? "hero" : "heroes"
                  } to generate ${playerHero.name}'s match build`
                : "Pick your hero and 6 enemy heroes above"}
            </h3>
            <p className="mt-2 max-w-lg text-xs leading-6 text-[#64748B] dark:text-slate-400">
              Your custom 4-phase build generates automatically in real time as
              soon as all 7 match slots are filled—complete with counter-items,
              soul costs, and enemy threat analysis.
            </p>
          </div>
        )}

        {isReadyToBuild && buildStatus === "loading" && !buildResult && (
          <div className="space-y-4 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <div className="flex items-center gap-3 text-sm font-bold text-[#2B66F0] dark:text-[#60A5FA]">
              <RefreshCw size={16} className="animate-spin" />
              Analyzing 6-hero enemy composition and building custom loadout...
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-28 animate-pulse rounded-2xl bg-[#F1F5F9] dark:bg-slate-800"
                />
              ))}
            </div>
          </div>
        )}

        {isReadyToBuild && buildStatus === "error" && (
          <div className="flex flex-col items-center justify-between gap-4 rounded-3xl border border-rose-200 bg-rose-50 p-6 dark:border-rose-500/30 dark:bg-rose-950/25 sm:flex-row">
            <div className="flex items-center gap-3 text-sm font-semibold text-rose-700 dark:text-rose-300">
              <AlertTriangle size={18} />
              <span>{buildError || "Unable to compute match build."}</span>
            </div>
            <button
              type="button"
              onClick={() => setBuildAttempt((n) => n + 1)}
              className="rounded-full bg-rose-600 px-4 py-2 text-xs font-bold text-white"
            >
              Try Again
            </button>
          </div>
        )}

        {isReadyToBuild && buildResult && (
          <div className="space-y-6">
            {/* MATCHUP SUMMARY + THREAT BREAKDOWN */}
            <div
              className={`rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition-opacity dark:border-slate-800 dark:bg-[#131A2A] ${
                buildStatus === "loading" ? "opacity-70" : "opacity-100"
              }`}
            >
              <div className="flex flex-col justify-between gap-5 border-b border-[#E2E8F0] pb-6 dark:border-slate-800 lg:flex-row lg:items-center">
                <div className="flex items-center gap-4">
                  <div className="h-20 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F172A] dark:border-slate-700">
                    {buildResult.playerHero.image && (
                      <img
                        src={buildResult.playerHero.image}
                        alt={buildResult.playerHero.name}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                        Custom Match Build Ready
                      </span>
                      <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#2356D8] dark:bg-blue-500/20 dark:text-blue-300">
                        {buildResult.playerHero.damageLean} lean
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-2xl font-black text-[#0F172A] dark:text-white md:text-3xl">
                      {buildResult.playerHero.name} Match Loadout
                    </h3>

                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-[#64748B] dark:text-slate-400">
                      <span>
                        Core Budget:{" "}
                        <strong className="text-[#B45309] dark:text-[#FFE11D]">
                          {formatSouls(buildResult.totalCoreSouls)} souls
                        </strong>
                      </span>
                      <span>·</span>
                      <span className="font-semibold text-amber-700 dark:text-amber-300">
                        {buildResult.slotCounts.weapon} Weapon
                      </span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                        {buildResult.slotCounts.vitality} Vitality
                      </span>
                      <span className="font-semibold text-violet-700 dark:text-violet-300">
                        {buildResult.slotCounts.spirit} Spirit
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyBuildSummary}
                    className="inline-flex items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2.5 text-xs font-bold text-[#0F172A] transition hover:border-[#3B7BFA] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-white"
                  >
                    {copiedSummary ? (
                      <>
                        <Check size={14} className="text-emerald-500" />
                        Copied Build
                      </>
                    ) : (
                      <>
                        <Copy size={14} />
                        Copy Build
                      </>
                    )}
                  </button>

                  <Link
                    href={`/builds?hero=${buildResult.playerHero.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE11D] px-5 py-2.5 text-xs font-extrabold text-[#111827] transition hover:brightness-95"
                  >
                    Top Community Builds
                    <ArrowUpRight size={14} />
                  </Link>
                </div>
              </div>

              {/* THREAT METERS & GAMEPLAN */}
              <div className="mt-6 grid gap-6 lg:grid-cols-2">
                <div>
                  <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-white">
                    <Shield size={14} className="text-rose-500" />
                    Enemy 6-Hero Threat Profile
                  </div>

                  <div className="space-y-3">
                    {buildResult.threats.map((threat) => (
                      <div key={threat.key}>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="font-bold text-[#0F172A] dark:text-slate-100">
                            {threat.label}
                            {threat.contributors.length > 0 && (
                              <span className="ml-2 font-normal text-[#64748B] dark:text-slate-400">
                                ({threat.contributors.slice(0, 3).join(", ")})
                              </span>
                            )}
                          </span>
                          <span
                            className={`font-extrabold ${
                              THREAT_TEXT_COLORS[threat.level] ??
                              "text-[#475569] dark:text-slate-300"
                            }`}
                          >
                            {threat.level}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#E2E8F0] dark:bg-slate-800">
                          <div
                            className={`h-full rounded-full transition-all duration-500 ${
                              THREAT_BAR_COLORS[threat.level] ?? "bg-[#2B66F0]"
                            }`}
                            style={{ width: `${Math.max(8, threat.score)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 dark:border-slate-800 dark:bg-[#0B0F19]">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#2356D8] dark:text-[#60A5FA]">
                      <Crosshair size={14} />
                      Matchup Gameplan
                    </div>

                    <ul className="mt-3 space-y-2.5">
                      {buildResult.gameplan.map((tip, index) => (
                        <li
                          key={index}
                          className="flex items-start gap-2.5 text-sm leading-6 text-[#334155] dark:text-slate-300"
                        >
                          <Flame
                            size={15}
                            className="mt-1 shrink-0 text-amber-500"
                          />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {buildResult.sourceBuildsUsed.length > 0 && (
                    <p className="mt-4 border-t border-[#E2E8F0] pt-3 text-[11px] text-[#64748B] dark:border-slate-800 dark:text-slate-400">
                      Synthesized from live Deadlock popular items &amp; top
                      builds:{" "}
                      {buildResult.sourceBuildsUsed
                        .slice(0, 3)
                        .map((b) => b.name)
                        .join(" · ")}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* 4-PHASE CUSTOM BUILD */}
            <div className="space-y-5">
              {buildResult.phases.map((phase) => (
                <div
                  key={phase.id}
                  className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A] md:p-6"
                >
                  <div className="mb-4 flex flex-col justify-between gap-2 border-b border-[#E2E8F0] pb-3 dark:border-slate-800 sm:flex-row sm:items-center">
                    <div>
                      <h4 className="text-lg font-black text-[#0F172A] dark:text-white md:text-xl">
                        {phase.title}
                      </h4>
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        {phase.subtitle}
                      </p>
                    </div>

                    <div className="inline-flex items-center gap-2 self-start rounded-full bg-[#FFE11D] px-3.5 py-1.5 text-xs font-extrabold text-[#111827] sm:self-auto">
                      {phase.items.length} items ·{" "}
                      {formatSouls(phase.totalSouls)} souls
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {phase.items.map((item) => (
                      <BuildItemCard key={item.id} item={item} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
