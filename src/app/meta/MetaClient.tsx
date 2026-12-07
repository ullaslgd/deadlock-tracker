"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Flame,
  Handshake,
  RefreshCw,
  Search,
  ShieldAlert,
  Sparkles,
  Swords,
} from "lucide-react";
import type { MetaHeroEntry } from "@/app/api/meta/route";

type TierKey = "all" | "low" | "mid" | "high" | "pro";
type SortField = "winRate" | "pickRate" | "avgKills" | "avgDamage";

const BRACKETS: { key: TierKey; label: string }[] = [
  { key: "all", label: "All Ranks" },
  { key: "low", label: "Initiate – Arcanist" },
  { key: "mid", label: "Ritualist – Archon" },
  { key: "high", label: "Oracle – Phantom" },
  { key: "pro", label: "Ascendant – Eternus" },
];

const TIER_BADGES: Record<MetaHeroEntry["tier"], string> = {
  S: "bg-[#FFE11D] text-[#111827] ring-1 ring-amber-400/50",
  A: "bg-emerald-500 text-white",
  B: "bg-[#2B66F0] text-white",
  C: "bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-100",
  D: "bg-rose-500/15 text-rose-600 dark:bg-rose-500/20 dark:text-rose-300",
};

type ApiResponse = {
  bracket: string;
  totalMatches: number;
  heroes: MetaHeroEntry[];
};

export default function MetaClient() {
  const [tier, setTier] = useState<TierKey>("all");
  const [sortBy, setSortBy] = useState<SortField>("winRate");
  const [query, setQuery] = useState("");
  const [data, setData] = useState<ApiResponse | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [retryTick, setRetryTick] = useState(0);
  const [selectedHeroId, setSelectedHeroId] = useState<number | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setStatus("loading");
      try {
        const res = await fetch(`/api/meta?tier=${tier}`, {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed");
        const json: ApiResponse = await res.json();
        setData(json);
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [tier, retryTick]);

  const needle = query.trim().toLowerCase();
  const sortedHeroes = [...(data?.heroes ?? [])]
    .filter((h) => !needle || h.name.toLowerCase().includes(needle))
    .sort((a, b) => b[sortBy] - a[sortBy]);

  const sTierHeroes = (data?.heroes ?? []).filter((h) => h.tier === "S").slice(0, 4);
  const activeHero =
    sortedHeroes.find((h) => h.id === selectedHeroId) ??
    sortedHeroes[0] ??
    null;

  return (
    <div className="w-full space-y-6">
      {/* CONTROLS TOOLBAR */}
      <section className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {BRACKETS.map((b) => (
              <button
                key={b.key}
                type="button"
                onClick={() => setTier(b.key)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  tier === b.key
                    ? "bg-[#2B66F0] text-white shadow-sm"
                    : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 hover:text-[#0F172A] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 sm:w-56 sm:flex-none">
              <Search
                size={15}
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter hero..."
                className="w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-4 text-xs text-[#0F172A] outline-none focus:border-[#2B66F0] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-white"
              />
            </div>

            <div className="flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1 dark:border-slate-800 dark:bg-[#0B0F19]">
              {(
                [
                  { id: "winRate", label: "Win %" },
                  { id: "pickRate", label: "Pick %" },
                  { id: "avgKills", label: "Kills" },
                  { id: "avgDamage", label: "Damage" },
                ] as { id: SortField; label: string }[]
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSortBy(s.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                    sortBy === s.id
                      ? "bg-[#FFE11D] text-[#111827]"
                      : "text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {status === "error" && (
        <div className="rounded-3xl border border-[#E2E8F0] bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
          <p className="text-sm text-[#475569] dark:text-slate-300">
            Could not load live meta analytics right now.
          </p>
          <button
            type="button"
            onClick={() => setRetryTick((t) => t + 1)}
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#2B66F0] px-5 py-2.5 text-xs font-bold text-white"
          >
            <RefreshCw size={14} />
            Retry
          </button>
        </div>
      )}

      {/* TOP S-TIER SPOTLIGHT ROW (4 EVEN CARDS) */}
      {status === "loading" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]"
            />
          ))}
        </div>
      )}

      {status === "ready" && sTierHeroes.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {sTierHeroes.map((hero) => (
            <button
              key={hero.id}
              type="button"
              onClick={() => setSelectedHeroId(hero.id)}
              className="group flex items-center gap-4 rounded-3xl border border-[#E2E8F0] bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#2B66F0]/60 dark:border-slate-800 dark:bg-[#131A2A]"
            >
              <div className="h-16 w-14 shrink-0 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F131D] dark:border-slate-700">
                {hero.image && (
                  <img
                    src={hero.image}
                    alt={hero.name}
                    className="h-full w-full object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#FFE11D] px-2.5 py-0.5 text-[10px] font-black text-[#111827]">
                    S-TIER
                  </span>
                  <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    {hero.winRate}% WR
                  </span>
                </div>
                <p className="mt-1 truncate text-lg font-black text-[#0F172A] dark:text-white">
                  {hero.name}
                </p>
                <p className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                  {hero.pickRate}% pick · {hero.avgKills}/{hero.avgDeaths}/{hero.avgAssists} KDA
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* MAIN 2-COLUMN BENTO: RANKED TIER LIST + SELECTED MATCHUP INSPECTOR */}
      {status === "ready" && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr] xl:items-start">
          {/* LEFT: FULL TIER TABLE */}
          <section className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] px-6 py-4 dark:border-slate-800">
              <div>
                <h2 className="text-lg font-black text-[#0F172A] dark:text-white">
                  {data?.bracket} Tier Standings ({sortedHeroes.length} Heroes)
                </h2>
                <p className="text-xs text-[#64748B] dark:text-slate-400">
                  Click any hero row to inspect counter-picks &amp; duo synergies
                </p>
              </div>
              {data?.totalMatches ? (
                <span className="rounded-full bg-[#F1F5F9] px-3 py-1 text-[11px] font-bold text-[#475569] dark:bg-[#0B0F19] dark:text-slate-300">
                  {data.totalMatches.toLocaleString("en-US")} matches
                </span>
              ) : null}
            </div>

            <div className="max-h-[760px] divide-y divide-[#F1F5F9] overflow-y-auto dark:divide-slate-800/70">
              {sortedHeroes.map((hero, idx) => {
                const isSelected = activeHero?.id === hero.id;
                return (
                  <button
                    key={hero.id}
                    type="button"
                    onClick={() => setSelectedHeroId(hero.id)}
                    className={`flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left transition ${
                      isSelected
                        ? "bg-[#EFF6FF] dark:bg-blue-950/35"
                        : "hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="w-6 shrink-0 text-xs font-black text-[#94A3B8]">
                        #{idx + 1}
                      </span>
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-black ${
                          TIER_BADGES[hero.tier]
                        }`}
                      >
                        {hero.tier}
                      </span>
                      <div className="h-11 w-9 shrink-0 overflow-hidden rounded-xl bg-[#0F131D]">
                        {hero.image && (
                          <img
                            src={hero.image}
                            alt=""
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-black text-[#0F172A] dark:text-white">
                          {hero.name}
                        </p>
                        <p className="truncate text-[11px] text-[#64748B] dark:text-slate-400">
                          {hero.avgKills} / {hero.avgDeaths} / {hero.avgAssists} KDA ·{" "}
                          {hero.avgNetWorth.toLocaleString("en-US")} souls
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-5 text-right">
                      <div>
                        <p
                          className={`text-sm font-black ${
                            hero.winRate >= 51
                              ? "text-emerald-600 dark:text-emerald-400"
                              : hero.winRate <= 48.5
                                ? "text-rose-600 dark:text-rose-400"
                                : "text-[#0F172A] dark:text-white"
                          }`}
                        >
                          {hero.winRate.toFixed(1)}%
                        </p>
                        <p className="text-[10px] font-bold uppercase text-[#94A3B8]">
                          Win Rate
                        </p>
                      </div>
                      <div className="hidden sm:block">
                        <p className="text-sm font-bold text-[#2B66F0] dark:text-[#60A5FA]">
                          {hero.pickRate.toFixed(1)}%
                        </p>
                        <p className="text-[10px] font-bold uppercase text-[#94A3B8]">
                          Pick Rate
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* RIGHT: MATCHUP & SYNERGY INSPECTOR */}
          {activeHero && (
            <aside className="space-y-5 xl:sticky xl:top-24">
              <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F131D] dark:border-slate-700">
                      {activeHero.image && (
                        <img
                          src={activeHero.image}
                          alt={activeHero.name}
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-black ${
                            TIER_BADGES[activeHero.tier]
                          }`}
                        >
                          Tier {activeHero.tier}
                        </span>
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          {activeHero.winRate.toFixed(1)}% Win Rate
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-2xl font-black text-[#0F172A] dark:text-white">
                        {activeHero.name}
                      </h3>
                      <p className="text-xs text-[#64748B] dark:text-slate-400">
                        {activeHero.matches.toLocaleString("en-US")} sampled matches ·{" "}
                        {activeHero.avgDamage.toLocaleString("en-US")} avg dmg
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2">
                  <Link
                    href={`/heroes/${activeHero.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#2B66F0] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1E54D6]"
                  >
                    Hero Profile
                    <ArrowUpRight size={13} />
                  </Link>
                  <Link
                    href={`/builds?hero=${activeHero.id}`}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-bold text-[#334155] hover:border-[#2B66F0] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-200"
                  >
                    Community Builds
                  </Link>
                  <Link
                    href="/simulator"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE11D] px-4 py-2 text-xs font-extrabold text-[#111827]"
                  >
                    <Sparkles size={13} />
                    Simulate DPS
                  </Link>
                </div>
              </div>

              {/* HARDEST COUNTERS */}
              <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
                <div className="mb-3 flex items-center gap-2 text-rose-600 dark:text-rose-400">
                  <ShieldAlert size={16} />
                  <h4 className="text-sm font-black uppercase tracking-wider text-[#0F172A] dark:text-white">
                    Hardest Counters to {activeHero.name}
                  </h4>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {activeHero.countersAgainst.map((enemy) => (
                    <Link
                      key={enemy.id}
                      href={`/match-builder?hero=${activeHero.id}&enemy=${enemy.id}`}
                      className="flex items-center justify-between gap-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 transition hover:border-rose-400/60 dark:border-slate-800 dark:bg-[#0B0F19]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {enemy.image && (
                          <img
                            src={enemy.image}
                            alt=""
                            className="h-9 w-7 shrink-0 rounded-lg bg-[#0F131D] object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#0F172A] dark:text-white">
                            {enemy.name}
                          </p>
                          <p className="text-[10px] font-bold text-rose-600 dark:text-rose-400">
                            {enemy.winRate}% vs
                          </p>
                        </div>
                      </div>
                      <Swords size={13} className="shrink-0 text-[#94A3B8]" />
                    </Link>
                  ))}
                </div>
              </div>

              {/* STRONG AGAINST + BEST LANE PARTNERS */}
              <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
                <div className="mb-3 flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                  <Flame size={16} />
                  <h4 className="text-sm font-black uppercase tracking-wider text-[#0F172A] dark:text-white">
                    Best Matchups For {activeHero.name}
                  </h4>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {activeHero.strongAgainst.map((enemy) => (
                    <Link
                      key={enemy.id}
                      href={`/heroes/${enemy.id}`}
                      className="flex items-center justify-between gap-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 transition hover:border-emerald-400/60 dark:border-slate-800 dark:bg-[#0B0F19]"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {enemy.image && (
                          <img
                            src={enemy.image}
                            alt=""
                            className="h-9 w-7 shrink-0 rounded-lg bg-[#0F131D] object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-[#0F172A] dark:text-white">
                            {enemy.name}
                          </p>
                          <p className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                            {enemy.winRate}% win
                          </p>
                        </div>
                      </div>
                      <ArrowUpRight size={13} className="shrink-0 text-[#94A3B8]" />
                    </Link>
                  ))}
                </div>
              </div>

              {activeHero.bestPartners.length > 0 && (
                <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
                  <div className="mb-3 flex items-center gap-2 text-[#2B66F0] dark:text-[#60A5FA]">
                    <Handshake size={16} />
                    <h4 className="text-sm font-black uppercase tracking-wider text-[#0F172A] dark:text-white">
                      Top Duo Lane Partners
                    </h4>
                  </div>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {activeHero.bestPartners.map((ally) => (
                      <Link
                        key={ally.id}
                        href={`/heroes/${ally.id}`}
                        className="flex items-center justify-between gap-2.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-2.5 transition hover:border-[#2B66F0]/50 dark:border-slate-800 dark:bg-[#0B0F19]"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {ally.image && (
                            <img
                              src={ally.image}
                              alt=""
                              className="h-9 w-7 shrink-0 rounded-lg bg-[#0F131D] object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#0F172A] dark:text-white">
                              {ally.name}
                            </p>
                            <p className="text-[10px] font-bold text-[#2B66F0] dark:text-[#60A5FA]">
                              {ally.winRate}% duo WR
                            </p>
                          </div>
                        </div>
                        <ArrowUpRight size={13} className="shrink-0 text-[#94A3B8]" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          )}
        </div>
      )}
    </div>
  );
}
