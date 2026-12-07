"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Clock,
  RefreshCw,
  Shield,
  Swords,
  Trophy,
  X,
} from "lucide-react";
import type {
  MatchScoreboardPayload,
  ScoreboardTeamSummary,
} from "@/lib/deadlockPlayers";

function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatDateTime(unixSeconds: number): string {
  if (!unixSeconds) return "";
  const date = new Date(unixSeconds * 1000);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatCompact(num: number): string {
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1)}k`;
  }
  return num.toLocaleString("en-US");
}

const SLOT_RING: Record<string, string> = {
  weapon: "border-amber-400",
  vitality: "border-emerald-400",
  spirit: "border-violet-400",
};

function TeamScoreboardTable({
  team,
  highlightAccountId,
  onNavigatePlayer,
}: {
  team: ScoreboardTeamSummary;
  highlightAccountId?: number;
  onNavigatePlayer: () => void;
}) {
  const isAmber = team.team === 0;

  return (
    <div
      className={`overflow-hidden rounded-2xl border ${
        team.won
          ? "border-emerald-200 bg-white dark:border-emerald-500/35 dark:bg-[#131A2A]"
          : "border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]"
      }`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 ${
          team.won
            ? "border-emerald-200 bg-emerald-50/70 dark:border-emerald-500/25 dark:bg-emerald-950/30"
            : "border-[#E2E8F0] bg-[#F8FAFC] dark:border-slate-800 dark:bg-[#0B0F19]"
        }`}
      >
        <div className="flex items-center gap-3">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white ${
              team.won ? "bg-emerald-600" : "bg-rose-600"
            }`}
          >
            {team.won ? "Victory" : "Defeat"}
          </span>

          <h3
            className={`text-base font-black ${
              isAmber
                ? "text-amber-700 dark:text-amber-300"
                : "text-[#2356D8] dark:text-[#60A5FA]"
            }`}
          >
            {team.name}
          </h3>

          {team.badgeLabel && (
            <span className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#0F172A] dark:border-slate-700 dark:bg-[#131A2A] dark:text-white">
              {team.badgeImage && (
                <img
                  src={team.badgeImage}
                  alt={team.badgeLabel}
                  className="h-4 w-4 object-contain"
                />
              )}
              {team.badgeLabel}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs text-[#475569] dark:text-slate-300">
          <span>
            Kills:{" "}
            <strong className="text-[#0F172A] dark:text-white">
              {team.totals.kills}
            </strong>
          </span>
          <span>
            Net Worth:{" "}
            <strong className="text-[#B45309] dark:text-[#FFE11D]">
              {formatCompact(team.totals.netWorth)}
            </strong>
          </span>
          <span>
            Player Dmg:{" "}
            <strong className="text-rose-600 dark:text-rose-400">
              {formatCompact(team.totals.playerDamage)}
            </strong>
          </span>
          <span>
            Obj Dmg:{" "}
            <strong className="text-[#2356D8] dark:text-[#60A5FA]">
              {formatCompact(team.totals.objectiveDamage)}
            </strong>
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[10px] font-extrabold uppercase tracking-wider text-[#64748B] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-400">
            <tr>
              <th className="px-4 py-2.5">Player / Hero</th>
              <th className="px-2 py-2.5 text-center">Lvl</th>
              <th className="px-3 py-2.5 text-center">K / D / A</th>
              <th className="px-3 py-2.5 text-right">Souls</th>
              <th className="px-3 py-2.5 text-right">LH / DN</th>
              <th className="px-3 py-2.5 text-right">Player Dmg</th>
              <th className="px-3 py-2.5 text-right">Obj Dmg</th>
              <th className="px-3 py-2.5 text-right">Healing</th>
              <th className="px-4 py-2.5">Final Items</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#F1F5F9] dark:divide-slate-800/80">
            {team.players.map((player) => {
              const isHighlighted =
                highlightAccountId !== undefined &&
                player.accountId === highlightAccountId;

              return (
                <tr
                  key={`${player.accountId}-${player.heroId}`}
                  className={
                    isHighlighted
                      ? "bg-[#EFF6FF] dark:bg-blue-950/35"
                      : "transition hover:bg-[#F8FAFC] dark:hover:bg-slate-800/40"
                  }
                >
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-8 shrink-0 overflow-hidden rounded-lg border border-[#E2E8F0] bg-[#0F172A] dark:border-slate-700">
                        {player.heroImage && (
                          <img
                            src={player.heroImage}
                            alt={player.heroName}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <Link
                            href={`/players?accountId=${player.accountId}`}
                            onClick={onNavigatePlayer}
                            className="max-w-[140px] truncate font-extrabold text-[#0F172A] hover:text-[#2356D8] hover:underline dark:text-white dark:hover:text-[#60A5FA]"
                          >
                            {player.personaName}
                          </Link>
                          {isHighlighted && (
                            <span className="rounded-full bg-[#2B66F0] px-2 py-0.5 text-[9px] font-black uppercase text-white">
                              You
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                          {player.heroName}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-2 py-2.5 text-center font-bold text-[#475569] dark:text-slate-300">
                    {player.level}
                  </td>

                  <td className="px-3 py-2.5 text-center font-extrabold text-[#0F172A] dark:text-white">
                    {player.kills} / {player.deaths} / {player.assists}
                  </td>

                  <td className="px-3 py-2.5 text-right">
                    <p className="font-extrabold text-[#B45309] dark:text-[#FFE11D]">
                      {player.netWorth.toLocaleString("en-US")}
                    </p>
                    <p className="text-[10px] text-[#64748B] dark:text-slate-400">
                      {player.soulsPerMin}/m
                    </p>
                  </td>

                  <td className="px-3 py-2.5 text-right text-[#475569] dark:text-slate-300">
                    {player.lastHits} / {player.denies}
                  </td>

                  <td className="px-3 py-2.5 text-right font-bold text-rose-600 dark:text-rose-400">
                    {player.playerDamage.toLocaleString("en-US")}
                  </td>

                  <td className="px-3 py-2.5 text-right font-semibold text-[#2356D8] dark:text-[#60A5FA]">
                    {player.objectiveDamage.toLocaleString("en-US")}
                  </td>

                  <td className="px-3 py-2.5 text-right font-semibold text-emerald-600 dark:text-emerald-400">
                    {player.healing.toLocaleString("en-US")}
                  </td>

                  <td className="px-4 py-2.5">
                    <div className="flex flex-wrap gap-1">
                      {player.items.length === 0 ? (
                        <span className="text-[10px] text-[#94A3B8]">—</span>
                      ) : (
                        player.items.map((item) => (
                          <div
                            key={item.id}
                            title={`${item.name}${
                              item.cost ? ` (${item.cost} souls)` : ""
                            }`}
                            className={`h-7 w-7 overflow-hidden rounded-lg border bg-[#0F172A] ${
                              (item.slot && SLOT_RING[item.slot]) ||
                              "border-[#CBD5E1] dark:border-slate-700"
                            }`}
                          >
                            {item.image ? (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="h-full w-full object-contain p-0.5"
                              />
                            ) : (
                              <span className="flex h-full w-full items-center justify-center text-[9px] text-slate-400">
                                ?
                              </span>
                            )}
                          </div>
                        ))
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function MatchScoreboardModal({
  matchId,
  highlightAccountId,
  onClose,
}: {
  matchId: number | null;
  highlightAccountId?: number;
  onClose: () => void;
}) {
  const [fetched, setFetched] = useState<{
    matchId: number;
    data: MatchScoreboardPayload | null;
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (!matchId) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [matchId, onClose]);

  useEffect(() => {
    if (!matchId) return;
    const activeId = matchId;
    const controller = new AbortController();

    async function load() {
      try {
        const res = await fetch(`/api/matches/${activeId}`, {
          signal: controller.signal,
        });
        const payload = await res.json();
        if (!res.ok) {
          throw new Error(payload?.error || "Failed to load scoreboard.");
        }
        setFetched({
          matchId: activeId,
          data: payload as MatchScoreboardPayload,
          error: null,
        });
      } catch (err) {
        if (!controller.signal.aborted) {
          setFetched({
            matchId: activeId,
            data: null,
            error:
              err instanceof Error
                ? err.message
                : "Could not load match scoreboard.",
          });
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [matchId]);

  if (!matchId) return null;

  const current = fetched && fetched.matchId === matchId ? fetched : null;
  const scoreboard = current?.data ?? null;
  const error = current?.error ?? null;
  const loading = !current;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Match ${matchId} scoreboard`}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-950/70 p-4 backdrop-blur-sm md:p-8"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="my-auto w-full max-w-6xl rounded-3xl border border-[#E2E8F0] bg-[#EEF3FA] p-5 shadow-2xl dark:border-slate-800 dark:bg-[#0B0F19] md:p-7">
        {/* MODAL HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-[#3B7BFA] to-[#1D4ED8] p-5 text-white">
          <div>
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#FFE11D]">
              <Swords size={14} />
              Match Scoreboard
            </div>
            <h2 className="mt-1 text-2xl font-black">Match #{matchId}</h2>
            {scoreboard && (
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-blue-100">
                <span className="inline-flex items-center gap-1">
                  <Clock size={12} />
                  {formatDuration(scoreboard.durationSeconds)}
                </span>
                <span>·</span>
                <span>{formatDateTime(scoreboard.startTime)}</span>
                <span>·</span>
                <span className="inline-flex items-center gap-1 font-bold text-[#FFE11D]">
                  <Trophy size={12} />
                  {scoreboard.winningTeam === 0
                    ? "Amber Hand Victory"
                    : "Sapphire Flame Victory"}
                </span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close scoreboard"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE11D] px-4 py-2 text-xs font-extrabold text-[#111827] transition hover:brightness-95"
          >
            <X size={15} />
            Close
          </button>
        </div>

        {/* BODY */}
        <div className="mt-5">
          {loading && (
            <div className="flex items-center justify-center gap-3 rounded-2xl bg-white py-16 text-sm font-bold text-[#2356D8] dark:bg-[#131A2A] dark:text-[#60A5FA]">
              <RefreshCw size={18} className="animate-spin" />
              Loading 12-player match scoreboard...
            </div>
          )}

          {error && (
            <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300">
              <Shield size={18} />
              <span>{error}</span>
            </div>
          )}

          {scoreboard && (
            <div className="space-y-5">
              {scoreboard.teams.map((team) => (
                <TeamScoreboardTable
                  key={team.team}
                  team={team}
                  highlightAccountId={highlightAccountId}
                  onNavigatePlayer={onClose}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
