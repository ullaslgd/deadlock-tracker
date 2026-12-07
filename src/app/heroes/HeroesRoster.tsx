"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Footprints,
  Heart,
  RefreshCw,
  Search,
  Swords,
  Users,
} from "lucide-react";

type HeroType = "marksman" | "brawler" | "assassin" | "mystic" | "healer";

type Hero = {
  id: number;
  name: string;
  class_name: string;
  player_selectable: boolean;
  disabled: boolean;
  in_development?: boolean;
  hero_type?: HeroType | string;
  complexity?: number;
  tags?: string[];
  starting_stats?: {
    max_health?: { value?: number };
    max_move_speed?: { value?: number };
  };
  images?: {
    icon_hero_card_webp?: string;
    icon_hero_card?: string;
  };
};

type SortOption = "name" | "health" | "speed" | "complexity";

const archetypeMeta: Record<
  HeroType,
  { label: string; pillClass: string; cardAccent: string }
> = {
  marksman: {
    label: "Marksman",
    pillClass:
      "border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-500/35 dark:bg-amber-500/20 dark:text-amber-300",
    cardAccent: "hover:border-amber-400",
  },
  brawler: {
    label: "Brawler",
    pillClass:
      "border-orange-300 bg-orange-100 text-orange-800 dark:border-orange-500/35 dark:bg-orange-500/20 dark:text-orange-300",
    cardAccent: "hover:border-orange-400",
  },
  assassin: {
    label: "Assassin",
    pillClass:
      "border-rose-300 bg-rose-100 text-rose-800 dark:border-rose-500/35 dark:bg-rose-500/20 dark:text-rose-300",
    cardAccent: "hover:border-rose-400",
  },
  mystic: {
    label: "Mystic",
    pillClass:
      "border-blue-300 bg-blue-100 text-blue-800 dark:border-blue-500/35 dark:bg-blue-500/20 dark:text-blue-300",
    cardAccent: "hover:border-[#3B7BFA]",
  },
  healer: {
    label: "Healer",
    pillClass:
      "border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-500/35 dark:bg-emerald-500/20 dark:text-emerald-300",
    cardAccent: "hover:border-emerald-400",
  },
};

function formatHeroType(type?: string) {
  if (!type) return "Hero";
  if (type in archetypeMeta) {
    return archetypeMeta[type as HeroType].label;
  }
  return type.charAt(0).toUpperCase() + type.slice(1);
}

export default function HeroesRoster() {
  const [heroes, setHeroes] = useState<Hero[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState<"all" | HeroType>("all");
  const [complexityFilter, setComplexityFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<SortOption>("name");

  useEffect(() => {
    const controller = new AbortController();

    async function loadHeroes() {
      try {
        const response = await fetch("/api/heroes", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Failed to load heroes");
        }
        const data: Hero[] = await response.json();
        const playable = data
          .filter((hero) => hero.player_selectable && !hero.disabled)
          .sort((a, b) => a.name.localeCompare(b.name));

        setHeroes(playable);
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      }
    }

    void loadHeroes();
    return () => controller.abort();
  }, [attempt]);

  const needle = search.trim().toLowerCase();

  const filteredHeroes = heroes
    .filter((hero) => {
      if (selectedType !== "all" && hero.hero_type !== selectedType) {
        return false;
      }

      if (complexityFilter !== "all") {
        const level = hero.complexity ?? 0;
        if (
          complexityFilter === "3+"
            ? level < 3
            : level !== Number(complexityFilter)
        ) {
          return false;
        }
      }

      if (!needle) return true;

      return [
        hero.name,
        hero.class_name,
        hero.hero_type ?? "",
        ...(hero.tags ?? []),
      ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    })
    .sort((a, b) => {
      if (sortBy === "health") {
        return (
          (b.starting_stats?.max_health?.value ?? 0) -
          (a.starting_stats?.max_health?.value ?? 0)
        );
      }
      if (sortBy === "speed") {
        return (
          (b.starting_stats?.max_move_speed?.value ?? 0) -
          (a.starting_stats?.max_move_speed?.value ?? 0)
        );
      }
      if (sortBy === "complexity") {
        return (
          (b.complexity ?? 0) - (a.complexity ?? 0) ||
          a.name.localeCompare(b.name)
        );
      }
      return a.name.localeCompare(b.name);
    });

  return (
    <div className="space-y-6">
      {/* FILTER & SEARCH TOOLBAR */}
      <div className="space-y-4 rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A] md:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            />
            <input
              type="search"
              aria-label="Search heroes"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by hero name, role, or trait (e.g. Mobility, Tank)..."
              className="w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#3B7BFA] focus:bg-white dark:border-slate-700 dark:bg-[#0B0F19] dark:text-white"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by complexity"
              value={complexityFilter}
              onChange={(event) => setComplexityFilter(event.target.value)}
              className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-[#0F172A] outline-none focus:border-[#3B7BFA] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-200"
            >
              <option value="all">Any Complexity</option>
              <option value="1">Complexity 1 (Accessible)</option>
              <option value="2">Complexity 2 (Moderate)</option>
              <option value="3+">Complexity 3+ (Technical)</option>
            </select>

            <select
              aria-label="Sort heroes"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortOption)}
              className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-[#0F172A] outline-none focus:border-[#3B7BFA] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-200"
            >
              <option value="name">Sort: A – Z</option>
              <option value="health">Sort: Base Health</option>
              <option value="speed">Sort: Move Speed</option>
              <option value="complexity">Sort: Complexity</option>
            </select>
          </div>
        </div>

        {/* ARCHETYPE PILLS */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedType("all")}
            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
              selectedType === "all"
                ? "bg-[#2B66F0] text-white shadow-xs"
                : "bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A] dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            All Roles ({heroes.length})
          </button>
          {(
            Object.entries(archetypeMeta) as [
              HeroType,
              (typeof archetypeMeta)[HeroType],
            ][]
          ).map(([type, meta]) => {
            const count = heroes.filter((h) => h.hero_type === type).length;
            const isActive = selectedType === type;

            return (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                  isActive
                    ? meta.pillClass
                    : "border-transparent bg-[#F1F5F9] text-[#64748B] hover:text-[#0F172A] dark:bg-slate-800 dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {meta.label}
                {status === "ready" ? ` (${count})` : ""}
              </button>
            );
          })}
        </div>
      </div>

      {/* STATUS BAR */}
      <div className="flex items-center justify-between text-xs font-semibold text-[#64748B] dark:text-slate-400">
        <p role="status" className="inline-flex items-center gap-2">
          <Users size={14} className="text-[#2B66F0] dark:text-[#60A5FA]" />
          {status === "loading" && "Loading Deadlock hero roster..."}
          {status === "error" && "Unable to load heroes right now."}
          {status === "ready" &&
            `Showing ${filteredHeroes.length} of ${heroes.length} playable heroes`}
        </p>
      </div>

      {/* LOADING SKELETONS */}
      {status === "loading" && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {Array.from({ length: 10 }).map((_, index) => (
            <div
              key={index}
              className="aspect-[3/4] animate-pulse rounded-3xl bg-white dark:bg-[#131A2A]"
            />
          ))}
        </div>
      )}

      {/* ERROR STATE */}
      {status === "error" && (
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-10 text-center dark:border-slate-800 dark:bg-[#131A2A]">
          <p className="text-sm text-[#475569] dark:text-slate-300">
            Could not load the Deadlock hero roster.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatus("loading");
              setAttempt((prev) => prev + 1);
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#2B66F0] px-5 py-2 text-xs font-bold text-white"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      )}

      {/* EMPTY SEARCH STATE */}
      {status === "ready" && filteredHeroes.length === 0 && (
        <p className="rounded-3xl border border-[#E2E8F0] bg-white p-12 text-center text-sm text-[#64748B] dark:border-slate-800 dark:bg-[#131A2A] dark:text-slate-400">
          No heroes match your current filters.
        </p>
      )}

      {/* HERO CARDS GRID */}
      {status === "ready" && filteredHeroes.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {filteredHeroes.map((hero) => {
            const portrait =
              hero.images?.icon_hero_card_webp || hero.images?.icon_hero_card;
            const roleMeta =
              hero.hero_type && hero.hero_type in archetypeMeta
                ? archetypeMeta[hero.hero_type as HeroType]
                : null;
            const health = hero.starting_stats?.max_health?.value;
            const speed = hero.starting_stats?.max_move_speed?.value;

            return (
              <article
                key={hero.id}
                className={`group flex flex-col overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm transition duration-300 hover:-translate-y-1 dark:border-slate-800 dark:bg-[#131A2A] ${
                  roleMeta?.cardAccent ?? "hover:border-[#3B7BFA]"
                }`}
              >
                <Link
                  href={`/heroes/${hero.id}`}
                  className="relative block aspect-[4/5] overflow-hidden bg-[#0F172A]"
                >
                  {portrait && (
                    <img
                      src={portrait}
                      alt={hero.name}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0F19] via-transparent to-black/25" />

                  {/* TOP BADGES */}
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold backdrop-blur-sm ${
                        roleMeta?.pillClass ??
                        "border-white/20 bg-black/60 text-white"
                      }`}
                    >
                      {formatHeroType(hero.hero_type)}
                    </span>

                    {hero.complexity != null && (
                      <span
                        title={`Complexity ${hero.complexity}`}
                        className="rounded-full bg-[#FFE11D] px-2.5 py-0.5 text-[10px] font-extrabold text-[#111827]"
                      >
                        {"★".repeat(Math.min(hero.complexity, 4))}
                      </span>
                    )}
                  </div>

                  {/* BOTTOM NAME & TAGS */}
                  <div className="absolute inset-x-0 bottom-0 p-4">
                    <div className="flex items-end justify-between gap-2">
                      <h2 className="text-xl font-black uppercase tracking-tight text-white">
                        {hero.name}
                      </h2>
                      <ArrowUpRight
                        size={18}
                        className="shrink-0 text-[#FFE11D] opacity-0 transition group-hover:opacity-100"
                      />
                    </div>

                    {hero.tags && hero.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {hero.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-black/65 px-2 py-0.5 text-[11px] text-slate-200 backdrop-blur-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>

                {/* BASE STATS & QUICK LINKS */}
                <div className="flex items-center justify-between gap-2 px-4 py-3 text-xs text-[#64748B] dark:text-slate-400">
                  <div className="flex items-center gap-3 font-bold">
                    <span className="inline-flex items-center gap-1">
                      <Heart size={12} className="text-rose-500" />
                      {health ?? "—"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Footprints size={12} className="text-[#2B66F0] dark:text-[#60A5FA]" />
                      {speed != null ? `${speed}` : "—"}
                    </span>
                  </div>

                  <Link
                    href={`/builds?hero=${hero.id}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#FFE11D] px-3 py-1 text-[11px] font-extrabold text-[#111827] transition hover:brightness-95"
                  >
                    <Swords size={11} />
                    Builds
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
