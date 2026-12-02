"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Copy,
  Flame,
  Heart,
  RefreshCw,
  Search,
  Trophy,
} from "lucide-react";
import type { FormattedBuild } from "@/app/api/builds/route";

type HeroSummary = {
  id: number;
  name: string;
  player_selectable: boolean;
  disabled: boolean;
  images?: {
    icon_hero_card_webp?: string;
    icon_hero_card?: string;
  };
};

type SortMode = "weekly_favorites" | "favorites";
type LangMode = "0" | "all";

const slotStyles: Record<string, string> = {
  weapon: "border-amber-500/30 bg-amber-500/10 text-amber-200",
  vitality: "border-lime-500/30 bg-lime-500/10 text-lime-200",
  spirit: "border-purple-500/30 bg-purple-500/10 text-purple-200",
};

function formatUpdatedDate(unixSeconds: number | null): string | null {
  if (!unixSeconds) return null;
  const date = new Date(unixSeconds * 1000);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function BuildsBrowser() {
  const searchParams = useSearchParams();
  const heroParam = Number(searchParams.get("hero"));

  const [heroes, setHeroes] = useState<HeroSummary[]>([]);
  const [heroStatus, setHeroStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );
  const [heroSearch, setHeroSearch] = useState("");
  const [selectedHeroOverride, setSelectedHeroOverride] = useState<
    number | null
  >(null);

  const [sortMode, setSortMode] = useState<SortMode>("weekly_favorites");
  const [langMode, setLangMode] = useState<LangMode>("0");

  const [buildsCache, setBuildsCache] = useState<
    Record<string, FormattedBuild[]>
  >({});
  const [buildsStatus, setBuildsStatus] = useState<
    "idle" | "loading" | "ready" | "error"
  >("idle");
  const [retryTick, setRetryTick] = useState(0);
  const [expandedBuilds, setExpandedBuilds] = useState<Record<number, boolean>>(
    {}
  );
  const [copiedId, setCopiedId] = useState<number | null>(null);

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
  }, []);

  const paramHeroMatch =
    Number.isInteger(heroParam) &&
    heroes.some((hero) => hero.id === heroParam)
      ? heroParam
      : null;

  const activeHeroId =
    selectedHeroOverride ?? paramHeroMatch ?? heroes[0]?.id ?? null;

  const activeHero = heroes.find((hero) => hero.id === activeHeroId) ?? null;
  const cacheKey = activeHeroId
    ? `${activeHeroId}:${sortMode}:${langMode}`
    : null;
  const activeBuilds = cacheKey ? buildsCache[cacheKey] : undefined;

  useEffect(() => {
    if (!activeHeroId || !cacheKey) return;

    if (buildsCache[cacheKey] && retryTick === 0) {
      return;
    }

    const resolvedKey = cacheKey;
    const controller = new AbortController();

    async function loadHeroBuilds() {
      setBuildsStatus("loading");
      try {
        const response = await fetch(
          `/api/builds?heroId=${activeHeroId}&sort=${sortMode}&lang=${langMode}`,
          { signal: controller.signal }
        );
        if (!response.ok) {
          throw new Error("Failed to load builds");
        }
        const data: FormattedBuild[] = await response.json();
        setBuildsCache((prev) => ({ ...prev, [resolvedKey]: data }));
        if (data[0]) {
          setExpandedBuilds((prev) => ({
            ...prev,
            [data[0].id]: prev[data[0].id] ?? true,
          }));
        }
        setBuildsStatus("ready");
      } catch {
        if (!controller.signal.aborted) {
          setBuildsStatus("error");
        }
      }
    }

    void loadHeroBuilds();
    return () => controller.abort();
  }, [activeHeroId, buildsCache, cacheKey, langMode, retryTick, sortMode]);

  const heroNeedle = heroSearch.trim().toLowerCase();
  const visibleHeroes = heroes.filter((hero) =>
    hero.name.toLowerCase().includes(heroNeedle)
  );

  function selectHero(heroId: number) {
    setSelectedHeroOverride(heroId);
    setRetryTick(0);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.set("hero", String(heroId));
      window.history.replaceState({}, "", url.toString());
    }
  }

  function toggleBuild(buildId: number) {
    setExpandedBuilds((prev) => ({ ...prev, [buildId]: !prev[buildId] }));
  }

  async function copyBuildId(buildId: number) {
    try {
      await navigator.clipboard.writeText(String(buildId));
      setCopiedId(buildId);
      setTimeout(() => {
        setCopiedId((current) => (current === buildId ? null : current));
      }, 1800);
    } catch {
      // Clipboard may be restricted in non-HTTPS contexts.
    }
  }

  return (
    <div className="space-y-10">
      {/* HERO ROSTER PICKER */}
      <section className="rounded-2xl border border-white/10 bg-[#121218] p-5 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-purple-400">
              Select a Hero
            </p>
            <h2 className="mt-1 text-xl font-bold text-white">
              {heroStatus === "ready"
                ? `Top 6 Builds for Each Hero (${heroes.length} Heroes)`
                : "Loading Deadlock Heroes..."}
            </h2>
          </div>

          <div className="relative w-full md:max-w-xs">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500"
            />
            <input
              type="search"
              aria-label="Filter heroes"
              value={heroSearch}
              onChange={(event) => setHeroSearch(event.target.value)}
              placeholder="Find a hero..."
              className="w-full rounded-xl border border-white/10 bg-[#0b0b10] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500/60"
            />
          </div>
        </div>

        {heroStatus === "error" && (
          <p className="mt-4 text-sm text-red-400">
            Unable to load hero roster right now.
          </p>
        )}

        {heroStatus === "loading" && (
          <div className="mt-5 grid grid-cols-4 gap-2 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-11">
            {Array.from({ length: 11 }).map((_, index) => (
              <div
                key={index}
                className="h-16 animate-pulse rounded-xl border border-white/10 bg-white/5"
              />
            ))}
          </div>
        )}

        {heroStatus === "ready" && (
          <div className="mt-5 grid max-h-64 grid-cols-3 gap-2 overflow-y-auto pr-1 sm:grid-cols-5 md:grid-cols-7 lg:grid-cols-9">
            {visibleHeroes.map((hero) => {
              const portrait =
                hero.images?.icon_hero_card_webp ||
                hero.images?.icon_hero_card;
              const isSelected = hero.id === activeHeroId;

              return (
                <button
                  key={hero.id}
                  type="button"
                  onClick={() => selectHero(hero.id)}
                  className={`group flex items-center gap-2 rounded-xl border p-1.5 text-left transition ${
                    isSelected
                      ? "border-purple-400 bg-purple-500/20 text-white ring-1 ring-purple-400/50"
                      : "border-white/10 bg-[#181820] text-gray-300 hover:border-white/30 hover:text-white"
                  }`}
                >
                  <div className="h-10 w-8 shrink-0 overflow-hidden rounded-lg bg-black">
                    {portrait && (
                      <img
                        src={portrait}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <span className="truncate text-xs font-semibold">
                    {hero.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* ACTIVE HERO HEADER + CONTROLS */}
      {activeHero && (
        <section className="space-y-6">
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-white/10 bg-[#14141b] p-6 md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-black">
                {(activeHero.images?.icon_hero_card_webp ||
                  activeHero.images?.icon_hero_card) && (
                  <img
                    src={
                      activeHero.images?.icon_hero_card_webp ||
                      activeHero.images?.icon_hero_card
                    }
                    alt={activeHero.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-purple-400">
                  Top 6 Builds
                </p>
                <h3 className="mt-1 text-3xl font-black text-white">
                  {activeHero.name}
                </h3>
                <Link
                  href={`/heroes/${activeHero.id}`}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-purple-300 transition hover:text-white"
                >
                  View hero stats &amp; popular items
                  <ArrowUpRight size={13} />
                </Link>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setRetryTick(0);
                  setSortMode("weekly_favorites");
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                  sortMode === "weekly_favorites"
                    ? "border-purple-400 bg-purple-500/20 text-purple-200"
                    : "border-white/10 bg-white/[0.03] text-gray-400 hover:text-white"
                }`}
              >
                <Flame size={13} />
                Weekly Top 6
              </button>
              <button
                type="button"
                onClick={() => {
                  setRetryTick(0);
                  setSortMode("favorites");
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition ${
                  sortMode === "favorites"
                    ? "border-purple-400 bg-purple-500/20 text-purple-200"
                    : "border-white/10 bg-white/[0.03] text-gray-400 hover:text-white"
                }`}
              >
                <Heart size={13} />
                All-Time Top 6
              </button>
              <button
                type="button"
                onClick={() => {
                  setRetryTick(0);
                  setLangMode((prev) => (prev === "0" ? "all" : "0"));
                }}
                className="rounded-full border border-white/15 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-gray-300 transition hover:border-purple-400/50 hover:text-white"
              >
                {langMode === "0" ? "Language: English First" : "Language: All"}
              </button>
            </div>
          </div>

          {/* LOADING STATE */}
          {!activeBuilds && buildsStatus === "loading" && (
            <div className="space-y-4">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-32 animate-pulse rounded-2xl border border-white/10 bg-[#141419]"
                />
              ))}
            </div>
          )}

          {/* ERROR STATE */}
          {!activeBuilds && buildsStatus === "error" && (
            <div className="rounded-2xl border border-white/10 bg-[#141419] p-8 text-center">
              <p className="text-sm text-gray-300">
                Could not load builds for {activeHero.name}.
              </p>
              <button
                type="button"
                onClick={() => setRetryTick((prev) => prev + 1)}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-purple-500"
              >
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          )}

          {/* EMPTY STATE */}
          {activeBuilds && activeBuilds.length === 0 && (
            <p className="rounded-2xl border border-white/10 bg-[#141419] p-8 text-center text-sm text-gray-400">
              No published builds found for {activeHero.name} yet.
            </p>
          )}

          {/* TOP 6 BUILDS LIST */}
          {activeBuilds && activeBuilds.length > 0 && (
            <div className="space-y-4">
              {activeBuilds.map((build, index) => {
                const isOpen = Boolean(expandedBuilds[build.id]);
                const updatedLabel = formatUpdatedDate(build.updatedAt);
                const previewItems = build.groups
                  .flatMap((group) => group.items)
                  .slice(0, 8);
                const favCount =
                  sortMode === "favorites" && build.totalFavorites > 0
                    ? build.totalFavorites
                    : build.weeklyFavorites;

                return (
                  <article
                    key={build.id}
                    className="rounded-2xl border border-white/10 bg-[#141419] p-6 transition hover:border-purple-500/40"
                  >
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                      <div className="min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full border px-2.5 py-0.5 text-xs font-black ${
                              index === 0
                                ? "border-amber-400/40 bg-amber-500/15 text-amber-300"
                                : "border-purple-400/30 bg-purple-500/10 text-purple-300"
                            }`}
                          >
                            #{index + 1}
                          </span>
                          {build.rankLabel && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-xs font-semibold text-gray-200">
                              <Trophy size={11} className="text-purple-400" />
                              {build.rankLabel}
                            </span>
                          )}
                          {updatedLabel && (
                            <span className="text-xs text-gray-500">
                              Updated {updatedLabel}
                            </span>
                          )}
                        </div>

                        <h4 className="break-words text-xl font-black text-white">
                          {build.name}
                        </h4>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-300">
                          <span className="inline-flex items-center gap-2">
                            {build.authorAvatar && (
                              <img
                                src={build.authorAvatar}
                                alt=""
                                className="h-5 w-5 rounded-full"
                              />
                            )}
                            <span>{build.authorName}</span>
                          </span>
                          <span className="text-gray-600">·</span>
                          <span className="font-semibold text-purple-300">
                            {favCount.toLocaleString("en-US")}{" "}
                            {sortMode === "favorites" &&
                            build.totalFavorites > 0
                              ? "total favorites"
                              : "weekly favorites"}
                          </span>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => void copyBuildId(build.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/40 px-3 py-2 text-xs font-semibold text-gray-200 transition hover:border-purple-400/60 hover:text-white"
                        >
                          {copiedId === build.id ? (
                            <>
                              <Check size={13} className="text-emerald-400" />
                              Copied {build.id}
                            </>
                          ) : (
                            <>
                              <Copy size={13} />
                              ID: {build.id}
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => toggleBuild(build.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-purple-600/20 px-3.5 py-2 text-xs font-semibold text-purple-200 transition hover:bg-purple-600/35"
                        >
                          {isOpen ? "Hide items" : "View build"}
                          <ChevronDown
                            size={14}
                            className={`transition ${isOpen ? "rotate-180" : ""}`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* COMPACT ITEM STRIP WHEN COLLAPSED */}
                    {!isOpen && previewItems.length > 0 && (
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/5 pt-4">
                        {previewItems.map((item, itemIdx) => (
                          <span
                            key={`${item.id}-${itemIdx}`}
                            title={item.name}
                            className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs ${
                              (item.slot && slotStyles[item.slot]) ||
                              "border-white/10 bg-white/5 text-gray-300"
                            }`}
                          >
                            {item.image && (
                              <img
                                src={item.image}
                                alt=""
                                loading="lazy"
                                className="h-4 w-4 rounded object-contain"
                              />
                            )}
                            <span className="max-w-[130px] truncate">
                              {item.name}
                            </span>
                          </span>
                        ))}
                      </div>
                    )}

                    {/* FULL EXPANDED BUILD DETAILS */}
                    {isOpen && (
                      <div className="mt-5 space-y-5 border-t border-white/10 pt-5">
                        {build.description && (
                          <p className="break-words text-sm leading-6 text-gray-300">
                            {build.description}
                          </p>
                        )}

                        {build.groups.length === 0 ? (
                          <p className="text-sm text-gray-500">
                            No item groups published for this build.
                          </p>
                        ) : (
                          <div className="space-y-5">
                            {build.groups.map((group, groupIndex) => (
                              <div key={`${group.name}-${groupIndex}`}>
                                <div className="mb-2.5 flex flex-wrap items-baseline gap-2">
                                  <h5 className="text-sm font-bold uppercase tracking-wider text-white">
                                    {group.name}
                                  </h5>
                                  {group.optional && (
                                    <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase text-gray-300">
                                      Optional
                                    </span>
                                  )}
                                  {group.description && (
                                    <span className="text-xs text-gray-400">
                                      — {group.description}
                                    </span>
                                  )}
                                </div>

                                <div className="flex flex-wrap gap-2">
                                  {group.items.map((item, itemIndex) => (
                                    <div
                                      key={`${item.id}-${itemIndex}`}
                                      title={item.annotation || item.name}
                                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                                        (item.slot && slotStyles[item.slot]) ||
                                        "border-white/15 bg-white/5 text-gray-200"
                                      }`}
                                    >
                                      {item.image && (
                                        <img
                                          src={item.image}
                                          alt=""
                                          loading="lazy"
                                          className="h-6 w-6 shrink-0 rounded object-contain"
                                        />
                                      )}
                                      <div>
                                        <p className="font-semibold">
                                          {item.name}
                                        </p>
                                        {item.cost != null && (
                                          <p className="text-[10px] opacity-75">
                                            {item.cost.toLocaleString("en-US")}{" "}
                                            souls
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
