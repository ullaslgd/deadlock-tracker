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
    pillClass: "border-amber-500/35 bg-amber-500/15 text-amber-300",
    cardAccent: "hover:border-amber-400/60",
  },
  brawler: {
    label: "Brawler",
    pillClass: "border-orange-500/35 bg-orange-500/15 text-orange-300",
    cardAccent: "hover:border-orange-400/60",
  },
  assassin: {
    label: "Assassin",
    pillClass: "border-rose-500/35 bg-rose-500/15 text-rose-300",
    cardAccent: "hover:border-rose-400/60",
  },
  mystic: {
    label: "Mystic",
    pillClass: "border-purple-500/35 bg-purple-500/15 text-purple-300",
    cardAccent: "hover:border-purple-400/60",
  },
  healer: {
    label: "Healer",
    pillClass: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
    cardAccent: "hover:border-emerald-400/60",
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
        if (complexityFilter === "3+" ? level < 3 : level !== Number(complexityFilter)) {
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
        return (b.complexity ?? 0) - (a.complexity ?? 0) || a.name.localeCompare(b.name);
      }
      return a.name.localeCompare(b.name);
    });

  return (
    <div className="space-y-8">
      {/* FILTER & SEARCH TOOLBAR */}
      <div className="space-y-4 rounded-2xl border border-white/10 bg-[#121218] p-5 md:p-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              type="search"
              aria-label="Search heroes"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search by hero name, role, or trait (e.g. Mobility, Tank)..."
              className="w-full rounded-xl border border-white/10 bg-[#0b0b10] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500/60"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Filter by complexity"
              value={complexityFilter}
              onChange={(event) => setComplexityFilter(event.target.value)}
              className="rounded-xl border border-white/10 bg-[#0b0b10] px-3.5 py-2.5 text-xs font-semibold text-gray-200 outline-none focus:border-purple-500/60"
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
              className="rounded-xl border border-white/10 bg-[#0b0b10] px-3.5 py-2.5 text-xs font-semibold text-gray-200 outline-none focus:border-purple-500/60"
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
            className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
              selectedType === "all"
                ? "border-purple-400 bg-purple-500/20 text-purple-200"
                : "border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/25 hover:text-white"
            }`}
          >
            All Roles ({heroes.length})
          </button>
          {(Object.entries(archetypeMeta) as [
            HeroType,
            (typeof archetypeMeta)[HeroType],
          ][]).map(([type, meta]) => {
            const count = heroes.filter((h) => h.hero_type === type).length;
            const isActive = selectedType === type;

            return (
              <button
                key={type}
                type="button"
                onClick={() => setSelectedType(type)}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? meta.pillClass
                    : "border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/25 hover:text-white"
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
      <div className="flex items-center justify-between text-xs text-gray-400">
        <p role="status" className="inline-flex items-center gap-2">
          <Users size={14} className="text-purple-400" />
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
              className="aspect-[3/4] animate-pulse rounded-2xl border border-white/10 bg-[#141419]"
            />
          ))}
        </div>
      )}

      {/* ERROR STATE */}
      {status === "error" && (
        <div className="rounded-2xl border border-white/10 bg-[#141419] p-10 text-center">
          <p className="text-sm text-gray-300">
            Could not load the Deadlock hero roster.
          </p>
          <button
            type="button"
            onClick={() => {
              setStatus("loading");
              setAttempt((prev) => prev + 1);
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-purple-500"
          >
            <RefreshCw size={14} />
            Try again
          </button>
        </div>
      )}

      {/* EMPTY SEARCH STATE */}
      {status === "ready" && filteredHeroes.length === 0 && (
        <p className="rounded-2xl border border-white/10 bg-[#141419] p-12 text-center text-sm text-gray-400">
          No heroes match your current filters.
        </p>
      )}

      {/* HERO CARDS GRID */}
      {status === "ready" && filteredHeroes.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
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
                className={`group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141419] transition duration-300 hover:-translate-y-1 ${
                  roleMeta?.cardAccent ?? "hover:border-purple-500/60"
                }`}
              >
                <Link
                  href={`/heroes/${hero.id}`}
                  className="relative block aspect-[4/5] overflow-hidden bg-black"
                >
                  {portrait && (
                    <img
                      src={portrait}
                      alt={hero.name}
                      loading="lazy"
                      className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#141419] via-black/20 to-black/30" />

                  {/* TOP BADGES */}
                  <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-2 p-3">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm ${
                        roleMeta?.pillClass ??
                        "border-white/20 bg-black/60 text-gray-200"
                      }`}
                    >
                      {formatHeroType(hero.hero_type)}
                    </span>

                    {hero.complexity != null && (
                      <span
                        title={`Complexity ${hero.complexity}`}
                        className="rounded-full border border-white/15 bg-black/60 px-2.5 py-0.5 text-[11px] font-semibold text-gray-200 backdrop-blur-sm"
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
                        className="shrink-0 text-purple-300 opacity-0 transition group-hover:opacity-100"
                      />
                    </div>

                    {hero.tags && hero.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {hero.tags.slice(0, 2).map((tag) => (
                          <span
                            key={tag}
                            className="rounded-md bg-black/65 px-2 py-0.5 text-[11px] text-gray-300 backdrop-blur-sm"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </Link>

                {/* BASE STATS & QUICK LINKS */}
                <div className="flex items-center justify-between gap-2 border-t border-white/10 px-4 py-3 text-xs text-gray-400">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1">
                      <Heart size={12} className="text-rose-400" />
                      {health ?? "—"}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Footprints size={12} className="text-purple-400" />
                      {speed != null ? `${speed}` : "—"}
                    </span>
                  </div>

                  <Link
                    href={`/builds?hero=${hero.id}`}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-purple-300 transition hover:border-purple-400/50 hover:text-white"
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
