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
  weapon:
    "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200",
  vitality:
    "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200",
  spirit:
    "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-200",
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
    <div className="space-y-6">
      {/* HERO ROSTER PICKER */}
      <section className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A] md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2B66F0] dark:text-[#60A5FA]">
              Select a Hero
            </p>
            <h2 className="mt-1 text-xl font-black text-[#0F172A] dark:text-white">
              {heroStatus === "ready"
                ? `Community Builds for Each Hero (${heroes.length} Heroes)`
                : "Loading Deadlock Heroes..."}
            </h2>
          </div>

          <div className="relative w-full md:max-w-xs">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            />
            <input
              type="search"
              aria-label="Filter heroes"
              value={heroSearch}
              onChange={(event) => setHeroSearch(event.target.value)}
              placeholder="Find a hero..."
              className="w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#2B66F0] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-white dark:placeholder:text-slate-500"
            />
          </div>
        </div>

        {heroStatus === "error" && (
          <p className="mt-4 text-sm font-medium text-rose-600 dark:text-rose-400">
            Unable to load hero roster right now.
          </p>
        )}

        {heroStatus === "loading" && (
          <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-5 md:grid-cols-7 xl:grid-cols-10">
            {Array.from({ length: 10 }).map((_, index) => (
              <div
                key={index}
                className="h-14 animate-pulse rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] dark:border-slate-800 dark:bg-[#0B0F19]"
              />
            ))}
          </div>
        )}

        {heroStatus === "ready" && (
          <div className="mt-5 grid max-h-64 grid-cols-2 gap-2 overflow-y-auto pr-1 sm:grid-cols-4 md:grid-cols-6 xl:grid-cols-8">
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
                  className={`group flex items-center gap-2 rounded-2xl border p-1.5 text-left transition ${
                    isSelected
                      ? "border-[#2B66F0] bg-[#2B66F0] text-white shadow-sm"
                      : "border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] hover:border-[#2B66F0]/50 hover:bg-white dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-200 dark:hover:bg-[#192236]"
                  }`}
                >
                  <div className="h-10 w-8 shrink-0 overflow-hidden rounded-xl bg-[#0F131D]">
                    {portrait && (
                      <img
                        src={portrait}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>
                  <span className="truncate text-xs font-bold">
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
        <section className="space-y-5">
          <div className="flex flex-col justify-between gap-5 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A] md:flex-row md:items-center">
            <div className="flex items-center gap-4">
              <div className="h-20 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F131D] dark:border-slate-700">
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
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2B66F0] dark:text-[#60A5FA]">
                  {activeBuilds
                    ? `${activeBuilds.length} Community Builds`
                    : "Community Builds"}
                </p>
                <h3 className="mt-1 text-3xl font-black text-[#0F172A] dark:text-white">
                  {activeHero.name}
                </h3>
                <Link
                  href={`/heroes/${activeHero.id}`}
                  className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#2B66F0] transition hover:underline dark:text-[#60A5FA]"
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
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition ${
                  sortMode === "weekly_favorites"
                    ? "border-[#2B66F0] bg-[#2B66F0] text-white shadow-sm"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 hover:text-[#0F172A] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                <Flame size={13} />
                Weekly Top
              </button>
              <button
                type="button"
                onClick={() => {
                  setRetryTick(0);
                  setSortMode("favorites");
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition ${
                  sortMode === "favorites"
                    ? "border-[#2B66F0] bg-[#2B66F0] text-white shadow-sm"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 hover:text-[#0F172A] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                <Heart size={13} />
                All-Time Top
              </button>
              <button
                type="button"
                onClick={() => {
                  setRetryTick(0);
                  setLangMode((prev) => (prev === "0" ? "all" : "0"));
                }}
                className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-[#475569] transition hover:border-[#2B66F0]/40 hover:text-[#0F172A] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:text-white"
              >
                {langMode === "0" ? "Language: English First" : "Language: All"}
              </button>
            </div>
          </div>

          {/* LOADING STATE */}
          {!activeBuilds && buildsStatus === "loading" && (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-36 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]"
                />
              ))}
            </div>
          )}

          {/* ERROR STATE */}
          {!activeBuilds && buildsStatus === "error" && (
            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
              <p className="text-sm text-[#475569] dark:text-slate-300">
                Could not load builds for {activeHero.name}.
              </p>
              <button
                type="button"
                onClick={() => setRetryTick((prev) => prev + 1)}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#2B66F0] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1E54D6]"
              >
                <RefreshCw size={14} />
                Retry
              </button>
            </div>
          )}

          {/* EMPTY STATE */}
          {activeBuilds && activeBuilds.length === 0 && (
            <p className="rounded-3xl border border-[#E2E8F0] bg-white p-8 text-center text-sm text-[#64748B] shadow-sm dark:border-slate-800 dark:bg-[#131A2A] dark:text-slate-400">
              No published builds found for {activeHero.name} yet.
            </p>
          )}

          {/* TOP BUILDS GRID */}
          {activeBuilds && activeBuilds.length > 0 && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3 xl:items-start">
              {activeBuilds.map((build, index) => {
                const isOpen = Boolean(expandedBuilds[build.id]);
                const updatedLabel = formatUpdatedDate(build.updatedAt);
                const previewItems = build.groups
                  .flatMap((group) => group.items)
                  .slice(0, 6);
                const favCount =
                  sortMode === "favorites" && build.totalFavorites > 0
                    ? build.totalFavorites
                    : build.weeklyFavorites;

                return (
                  <article
                    key={build.id}
                    className={`rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition hover:border-[#2B66F0]/40 dark:border-slate-800 dark:bg-[#131A2A] ${
                      isOpen ? "md:col-span-2 xl:col-span-3" : ""
                    }`}
                  >
                    <div className="flex flex-col justify-between gap-4 md:flex-row md:items-start">
                      <div className="min-w-0 space-y-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded-full px-3 py-0.5 text-xs font-black ${
                              index === 0
                                ? "bg-[#FFE11D] text-[#111827]"
                                : "bg-[#EFF4FF] text-[#2B66F0] dark:bg-blue-950/60 dark:text-blue-300"
                            }`}
                          >
                            #{index + 1}
                          </span>
                          {build.rankLabel && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-semibold text-[#334155] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-200">
                              <Trophy size={11} className="text-[#2B66F0] dark:text-[#60A5FA]" />
                              {build.rankLabel}
                            </span>
                          )}
                          {updatedLabel && (
                            <span className="text-xs text-[#64748B] dark:text-slate-400">
                              Updated {updatedLabel}
                            </span>
                          )}
                        </div>

                        <h4 className="break-words text-xl font-black text-[#0F172A] dark:text-white">
                          {build.name}
                        </h4>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-[#475569] dark:text-slate-300">
                          <span className="inline-flex items-center gap-2">
                            {build.authorAvatar && (
                              <img
                                src={build.authorAvatar}
                                alt=""
                                className="h-5 w-5 rounded-full"
                              />
                            )}
                            <span className="font-semibold">{build.authorName}</span>
                          </span>
                          <span className="text-[#CBD5E1] dark:text-slate-600">·</span>
                          <span className="font-bold text-[#2B66F0] dark:text-[#60A5FA]">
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
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-bold text-[#334155] transition hover:border-[#2B66F0] hover:text-[#2B66F0] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-200"
                        >
                          {copiedId === build.id ? (
                            <>
                              <Check size={13} className="text-emerald-500" />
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
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#2B66F0] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1E54D6]"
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
                      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
                        {previewItems.map((item, itemIdx) => (
                          <span
                            key={`${item.id}-${itemIdx}`}
                            title={item.name}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1 text-xs font-semibold ${
                              (item.slot && slotStyles[item.slot]) ||
                              "border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-200"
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
                      <div className="mt-5 space-y-5 border-t border-[#E2E8F0] pt-5 dark:border-slate-800">
                        {build.description && (
                          <p className="break-words text-sm leading-6 text-[#475569] dark:text-slate-300">
                            {build.description}
                          </p>
                        )}

                        {build.groups.length === 0 ? (
                          <p className="text-sm text-[#64748B] dark:text-slate-400">
                            No item groups published for this build.
                          </p>
                        ) : (
                          <div className="space-y-5">
                            {build.groups.map((group, groupIndex) => (
                              <div key={`${group.name}-${groupIndex}`}>
                                <div className="mb-2.5 flex flex-wrap items-baseline gap-2">
                                  <h5 className="text-sm font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-white">
                                    {group.name}
                                  </h5>
                                  {group.optional && (
                                    <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-bold uppercase text-[#475569] dark:bg-slate-800 dark:text-slate-300">
                                      Optional
                                    </span>
                                  )}
                                  {group.description && (
                                    <span className="text-xs text-[#64748B] dark:text-slate-400">
                                      — {group.description}
                                    </span>
                                  )}
                                </div>

                                <div className="flex flex-wrap gap-2">
                                  {group.items.map((item, itemIndex) => (
                                    <div
                                      key={`${item.id}-${itemIndex}`}
                                      title={item.annotation || item.name}
                                      className={`flex items-center gap-2 rounded-2xl border px-3 py-2 text-xs ${
                                        (item.slot && slotStyles[item.slot]) ||
                                        "border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-200"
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
                                        <p className="font-bold">
                                          {item.name}
                                        </p>
                                        {item.cost != null && (
                                          <p className="text-[10px] opacity-80">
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
