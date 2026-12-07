"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Clock,
  Search,
  Swords,
  Trophy,
} from "lucide-react";
import type {
  PlayerHeroSummary,
  PlayerMatchSummary,
} from "@/lib/deadlockPlayers";
import MatchScoreboardModal from "./MatchScoreboardModal";

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatDate(unixSeconds: number): string {
  if (!unixSeconds) return "";
  const date = new Date(unixSeconds * 1000);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export default function ProfileMatchesAndHeroes({
  accountId,
  topHeroes,
  recentMatches,
}: {
  accountId: number;
  topHeroes: PlayerHeroSummary[];
  recentMatches: PlayerMatchSummary[];
}) {
  const [heroFilter, setHeroFilter] = useState("");
  const [matchResultFilter, setMatchResultFilter] = useState<
    "all" | "wins" | "losses"
  >("all");
  const [matchHeroFilter, setMatchHeroFilter] = useState("");
  const [selectedMatchId, setSelectedMatchId] = useState<number | null>(null);

  const visibleHeroes = useMemo(() => {
    const needle = heroFilter.trim().toLowerCase();
    if (!needle) return topHeroes;
    return topHeroes.filter((h) => h.heroName.toLowerCase().includes(needle));
  }, [topHeroes, heroFilter]);

  const visibleMatches = useMemo(() => {
    const needle = matchHeroFilter.trim().toLowerCase();
    return recentMatches.filter((m) => {
      if (matchResultFilter === "wins" && !m.won) return false;
      if (matchResultFilter === "losses" && m.won) return false;
      if (needle && !m.heroName.toLowerCase().includes(needle)) return false;
      return true;
    });
  }, [recentMatches, matchResultFilter, matchHeroFilter]);

  return (
    <>
      <div className="grid gap-6 lg:grid-cols-[1fr_1.35fr] lg:items-stretch">
        {/* ALL TOP HEROES */}
        <section className="flex h-full flex-col rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FEF9C3] text-[#CA8A04] dark:bg-amber-500/20 dark:text-[#FFE11D]">
                <Trophy size={16} />
              </div>
              <h2 className="text-lg font-black text-[#0F172A] dark:text-white">
                Top Heroes ({topHeroes.length})
              </h2>
            </div>

            {topHeroes.length > 6 && (
              <div className="relative w-full sm:w-44">
                <Search
                  size={13}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#94A3B8]"
                />
                <input
                  type="search"
                  value={heroFilter}
                  onChange={(e) => setHeroFilter(e.target.value)}
                  placeholder="Filter heroes..."
                  className="w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] py-1.5 pl-8 pr-3 text-xs text-[#0F172A] outline-none placeholder:text-[#94A3B8] focus:border-[#3B7BFA] focus:bg-white dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-100"
                />
              </div>
            )}
          </div>

          {topHeroes.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#64748B] dark:text-slate-400">
              No Deadlock hero statistics recorded yet for this account.
            </p>
          ) : (
            <div className="max-h-[680px] flex-1 space-y-2.5 overflow-y-auto pr-1">
              {visibleHeroes.map((hero) => (
                <Link
                  key={hero.heroId}
                  href={`/heroes/${hero.heroId}`}
                  className="flex items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 transition hover:border-[#3B7BFA]/60 hover:bg-[#EFF6FF]/40 dark:border-slate-800 dark:bg-[#0B0F19] dark:hover:border-[#3B7BFA]"
                >
                  <div className="h-12 w-10 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#0F172A] dark:border-slate-700">
                    {hero.heroImage && (
                      <img
                        src={hero.heroImage}
                        alt={hero.heroName}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-extrabold text-[#0F172A] dark:text-white">
                      {hero.heroName}
                    </p>
                    <p className="mt-0.5 text-xs text-[#64748B] dark:text-slate-400">
                      {hero.matchesPlayed}{" "}
                      {hero.matchesPlayed === 1 ? "match" : "matches"} ·{" "}
                      {hero.netWorthPerMin} souls/m · {hero.damagePerMin} dmg/m
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p
                      className={`text-sm font-black ${
                        hero.winRate >= 50
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-rose-600 dark:text-rose-400"
                      }`}
                    >
                      {hero.winRate.toFixed(1)}%
                    </p>
                    <p className="text-[11px] font-semibold text-[#64748B] dark:text-slate-400">
                      {hero.wins}W – {hero.matchesPlayed - hero.wins}L
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* ALL RECENT MATCHES (CLICKABLE SCOREBOARD) */}
        <section className="flex h-full flex-col rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#EFF6FF] text-[#2356D8] dark:bg-blue-500/20 dark:text-[#60A5FA]">
                  <Swords size={16} />
                </div>
                <h2 className="text-lg font-black text-[#0F172A] dark:text-white">
                  Recent Matches ({recentMatches.length})
                </h2>
              </div>
              <p className="mt-1 text-[11px] text-[#64748B] dark:text-slate-400">
                Click any match to open its full 12-player scoreboard.
              </p>
            </div>

            {recentMatches.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-0.5 text-[11px] dark:border-slate-700 dark:bg-[#0B0F19]">
                  {(["all", "wins", "losses"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setMatchResultFilter(tab)}
                      className={`rounded-full px-3 py-1 font-bold capitalize transition ${
                        matchResultFilter === tab
                          ? "bg-[#2B66F0] text-white"
                          : "text-[#64748B] hover:text-[#0F172A] dark:text-slate-400 dark:hover:text-white"
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>

                <input
                  type="search"
                  value={matchHeroFilter}
                  onChange={(e) => setMatchHeroFilter(e.target.value)}
                  placeholder="Hero..."
                  className="w-28 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs text-[#0F172A] outline-none placeholder:text-[#94A3B8] focus:border-[#3B7BFA] focus:bg-white dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-100"
                />
              </div>
            )}
          </div>

          {recentMatches.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#64748B] dark:text-slate-400">
              No recent Deadlock matches recorded yet for this account.
            </p>
          ) : visibleMatches.length === 0 ? (
            <p className="py-10 text-center text-xs text-[#64748B] dark:text-slate-400">
              No matches match your current filter.
            </p>
          ) : (
            <div className="max-h-[680px] flex-1 space-y-2.5 overflow-y-auto pr-1">
              {visibleMatches.map((match) => (
                <button
                  key={match.matchId}
                  type="button"
                  onClick={() => setSelectedMatchId(match.matchId)}
                  className={`group flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border p-3 text-left transition hover:-translate-y-0.5 ${
                    match.won
                      ? "border-emerald-200 bg-emerald-50/55 hover:border-emerald-400 dark:border-emerald-500/25 dark:bg-emerald-950/20"
                      : "border-rose-200 bg-rose-50/55 hover:border-rose-400 dark:border-rose-500/25 dark:bg-rose-950/20"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="h-12 w-10 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#0F172A] dark:border-slate-700">
                      {match.heroImage && (
                        <img
                          src={match.heroImage}
                          alt={match.heroName}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      )}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-black uppercase ${
                            match.won
                              ? "bg-emerald-600 text-white"
                              : "bg-rose-600 text-white"
                          }`}
                        >
                          {match.won ? "WIN" : "LOSS"}
                        </span>
                        <span className="text-sm font-extrabold text-[#0F172A] dark:text-white">
                          {match.heroName}
                        </span>
                        <span className="font-mono text-[10px] text-[#64748B] dark:text-slate-400">
                          #{match.matchId}
                        </span>
                      </div>

                      <div className="mt-1 flex items-center gap-2 text-[11px] text-[#64748B] dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock size={11} />
                          {formatDuration(match.durationSeconds)}
                        </span>
                        <span>·</span>
                        <span>{formatDate(match.startTime)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-right text-xs">
                    <div>
                      <p className="font-extrabold text-[#0F172A] dark:text-white">
                        {match.kills} / {match.deaths} / {match.assists}
                      </p>
                      <p className="text-[10px] text-[#64748B] dark:text-slate-400">
                        K / D / A
                      </p>
                    </div>

                    <div>
                      <p className="font-extrabold text-[#B45309] dark:text-[#FFE11D]">
                        {match.netWorth.toLocaleString("en-US")}
                      </p>
                      <p className="text-[10px] text-[#64748B] dark:text-slate-400">
                        {match.lastHits} LH · {match.denies} DN
                      </p>
                    </div>

                    <ChevronRight
                      size={16}
                      className="text-[#94A3B8] transition group-hover:translate-x-0.5 group-hover:text-[#2356D8] dark:group-hover:text-[#60A5FA]"
                    />
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      <MatchScoreboardModal
        matchId={selectedMatchId}
        highlightAccountId={accountId}
        onClose={() => setSelectedMatchId(null)}
      />
    </>
  );
}
