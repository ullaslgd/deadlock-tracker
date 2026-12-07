"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  Check,
  Copy,
  ExternalLink,
  Search,
  Shield,
  User as UserIcon,
} from "lucide-react";
import type {
  PlayerCandidate,
  PlayerProfilePayload,
} from "@/app/api/players/search/route";
import ProfileMatchesAndHeroes from "@/app/components/ProfileMatchesAndHeroes";

type SearchApiResponse =
  | { mode: "profile"; profile: PlayerProfilePayload }
  | { mode: "candidates"; query: string; candidates: PlayerCandidate[] }
  | { error: string };

function CopyTextButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard restrictions
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#475569] transition hover:border-[#3B7BFA] hover:text-[#2356D8] dark:border-slate-700 dark:bg-[#131A2A] dark:text-slate-300 dark:hover:text-white"
    >
      {copied ? (
        <>
          <Check size={11} className="text-emerald-500" />
          Copied
        </>
      ) : (
        <>
          <Copy size={11} />
          Copy
        </>
      )}
    </button>
  );
}

export default function PlayerSearchClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const paramQuery =
    searchParams.get("q") || searchParams.get("steamId") || "";
  const paramAccountId = searchParams.get("accountId") || "";
  const searchKey = paramAccountId
    ? `accountId=${encodeURIComponent(paramAccountId)}`
    : paramQuery
      ? `q=${encodeURIComponent(paramQuery)}`
      : "";

  const [draftInput, setDraftInput] = useState<string | null>(null);
  const inputValue = draftInput ?? (paramQuery || paramAccountId);

  const [fetched, setFetched] = useState<{
    key: string;
    candidates: PlayerCandidate[] | null;
    profile: PlayerProfilePayload | null;
    error: string | null;
  } | null>(null);

  useEffect(() => {
    if (!searchKey) {
      return;
    }

    const controller = new AbortController();

    async function runSearch() {
      try {
        const response = await fetch(`/api/players/search?${searchKey}`, {
          signal: controller.signal,
        });
        const data = (await response.json()) as SearchApiResponse;

        if (!response.ok || "error" in data) {
          throw new Error(
            "error" in data ? data.error : "Player search failed."
          );
        }

        if (data.mode === "candidates") {
          setFetched({
            key: searchKey,
            candidates: data.candidates,
            profile: null,
            error: null,
          });
        } else {
          setFetched({
            key: searchKey,
            candidates: null,
            profile: data.profile,
            error: null,
          });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setFetched({
            key: searchKey,
            candidates: null,
            profile: null,
            error:
              err instanceof Error ? err.message : "Unable to find player.",
          });
        }
      }
    }

    void runSearch();
    return () => controller.abort();
  }, [searchKey]);

  const activeResult = fetched && fetched.key === searchKey ? fetched : null;
  const status: "idle" | "loading" | "ready" | "error" = !searchKey
    ? "idle"
    : !activeResult
      ? "loading"
      : activeResult.error
        ? "error"
        : "ready";
  const errorMessage = activeResult?.error ?? null;
  const candidates = activeResult?.candidates ?? null;
  const profile = activeResult?.profile ?? null;

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setDraftInput(null);
    router.push(`/players?q=${encodeURIComponent(trimmed)}`);
  }

  function openCandidate(accountId: number) {
    const nextParams = new URLSearchParams();
    nextParams.set("accountId", String(accountId));
    if (paramQuery) nextParams.set("q", paramQuery);
    setDraftInput(null);
    router.push(`/players?${nextParams.toString()}`);
  }

  return (
    <div className="space-y-6">
      {/* ROYAL BLUE SEARCH HEADER */}
      <section className="rounded-3xl bg-gradient-to-r from-[#3B7BFA] via-[#2B66F0] to-[#1D4ED8] p-6 text-white shadow-xl shadow-blue-500/20 md:p-8">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#FFE11D]">
          Player Tracker
        </p>
        <h1 className="mt-2 text-3xl font-black md:text-4xl">
          Search Deadlock Players
        </h1>
        <p className="mt-2 max-w-2xl text-xs leading-6 text-blue-100 md:text-sm">
          Enter a <strong className="text-white">Deadlock Account ID</strong>,{" "}
          <strong className="text-white">SteamID64</strong>,{" "}
          <strong className="text-white">Steam username</strong>, or{" "}
          <strong className="text-white">Steam profile URL</strong> to inspect
          their rank, top heroes, and clickable match scoreboards.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-5 flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search
              size={17}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            />
            <input
              type="text"
              value={inputValue}
              onChange={(event) => setDraftInput(event.target.value)}
              placeholder="e.g. 1CE, 1738165162, 76561199698430890, or Steam URL..."
              required
              className="w-full rounded-full bg-white py-3.5 pl-11 pr-4 text-sm text-[#0F172A] outline-none placeholder:text-[#94A3B8] dark:bg-[#0B0F19] dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FFE11D] px-7 py-3.5 text-sm font-extrabold text-[#111827] shadow-md transition hover:brightness-95"
          >
            Search Player
            <ArrowRight size={16} />
          </button>
        </form>
      </section>

      {/* LOADING STATE */}
      {status === "loading" && (
        <div className="space-y-4">
          <div className="h-44 animate-pulse rounded-3xl bg-white dark:bg-[#131A2A]" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-56 animate-pulse rounded-3xl bg-white dark:bg-[#131A2A]" />
            <div className="h-56 animate-pulse rounded-3xl bg-white dark:bg-[#131A2A]" />
          </div>
        </div>
      )}

      {/* ERROR STATE */}
      {status === "error" && (
        <div className="rounded-3xl border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300">
          {errorMessage || "Player could not be found."}
        </div>
      )}

      {/* MULTIPLE USERNAME CANDIDATES */}
      {status === "ready" && candidates && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-black text-[#0F172A] dark:text-white">
                Matching Players for &ldquo;{paramQuery}&rdquo;
              </h2>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Select a player below to open their full Deadlock profile.
              </p>
            </div>
            <span className="rounded-full bg-[#EFF6FF] px-3 py-1 text-xs font-extrabold text-[#2356D8] dark:bg-blue-500/20 dark:text-[#60A5FA]">
              {candidates.length} matches
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {candidates.map((candidate) => (
              <button
                key={candidate.accountId}
                type="button"
                onClick={() => openCandidate(candidate.accountId)}
                className="group flex items-center gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#3B7BFA] dark:border-slate-800 dark:bg-[#131A2A]"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F172A] dark:border-slate-700">
                  {candidate.avatarUrl ? (
                    <img
                      src={candidate.avatarUrl}
                      alt={candidate.personaName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserIcon size={22} className="text-blue-200" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="truncate text-base font-extrabold text-[#0F172A] dark:text-white">
                      {candidate.personaName}
                    </p>
                    {candidate.fromLocalDb && (
                      <span className="shrink-0 rounded-full bg-[#2B66F0] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                        Codex
                      </span>
                    )}
                  </div>

                  <p className="mt-0.5 font-mono text-xs text-[#64748B] dark:text-slate-400">
                    ID: {candidate.accountId}
                  </p>

                  <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-[#64748B] dark:text-slate-400">
                    {candidate.badgeLabel && (
                      <span className="inline-flex items-center gap-1 font-bold text-[#B45309] dark:text-[#FFE11D]">
                        {candidate.badgeImage && (
                          <img
                            src={candidate.badgeImage}
                            alt=""
                            className="h-4 w-4 object-contain"
                          />
                        )}
                        {candidate.badgeLabel}
                      </span>
                    )}
                    {candidate.matchesLast30d !== null && (
                      <span>{candidate.matchesLast30d} matches (30d)</span>
                    )}
                    {candidate.countryCode && (
                      <span className="uppercase">{candidate.countryCode}</span>
                    )}
                  </div>
                </div>

                <ArrowRight
                  size={16}
                  className="shrink-0 text-[#94A3B8] transition group-hover:translate-x-0.5 group-hover:text-[#2356D8] dark:group-hover:text-[#60A5FA]"
                />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* FULL PLAYER PROFILE */}
      {status === "ready" && profile && (
        <div className="space-y-6">
          {paramQuery && paramAccountId && (
            <button
              type="button"
              onClick={() =>
                router.push(`/players?q=${encodeURIComponent(paramQuery)}`)
              }
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#2356D8] hover:underline dark:text-[#60A5FA]"
            >
              <ArrowLeft size={14} />
              Back to &ldquo;{paramQuery}&rdquo; search results
            </button>
          )}

          {/* PLAYER HEADER CARD */}
          <section className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <div className="bg-gradient-to-r from-[#3B7BFA] to-[#1D4ED8] p-6 text-white md:p-8">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
                <div className="flex items-center gap-5">
                  <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-4 border-white/30 bg-[#0F172A] shadow-lg">
                    {profile.avatarUrl ? (
                      <img
                        src={profile.avatarUrl}
                        alt={profile.personaName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserIcon size={36} className="text-blue-200" />
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-3xl font-black">
                        {profile.personaName}
                      </h2>
                      {profile.countryCode && (
                        <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-xs font-bold uppercase">
                          {profile.countryCode}
                        </span>
                      )}
                    </div>

                    <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                      <Link
                        href={`/ai-coach?accountId=${profile.accountId}`}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FFE11D] px-4 py-1.5 text-xs font-extrabold text-[#111827] transition hover:brightness-95"
                      >
                        <BrainCircuit size={13} />
                        Coach This Player
                      </Link>

                      {profile.profileUrl && (
                        <a
                          href={profile.profileUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-1.5 text-xs font-bold text-white hover:bg-white/25"
                        >
                          Open Steam Profile
                          <ExternalLink size={12} />
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* RANK + SUMMARY STATS */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-100">
                      Rank
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      {profile.rankImage && (
                        <img
                          src={profile.rankImage}
                          alt={profile.rankLabel ?? "Rank"}
                          className="h-6 w-6 object-contain"
                        />
                      )}
                      <span className="text-sm font-black">
                        {profile.rankLabel ?? "Unranked"}
                      </span>
                    </div>
                  </div>

                  <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-100">
                      Matches
                    </p>
                    <p className="mt-1.5 text-lg font-black">
                      {profile.summary.totalMatches}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-100">
                      Win Rate
                    </p>
                    <p className="mt-1.5 text-lg font-black text-[#FFE11D]">
                      {profile.summary.winRate.toFixed(1)}%
                    </p>
                  </div>

                  <div className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur-sm">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-100">
                      Total K/D/A
                    </p>
                    <p className="mt-1.5 text-sm font-black">
                      {profile.summary.totalKills} /{" "}
                      {profile.summary.totalDeaths} /{" "}
                      {profile.summary.totalAssists}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 bg-[#F8FAFC] px-6 py-4 text-xs text-[#64748B] dark:bg-[#0B0F19] dark:text-slate-400">
              <span className="flex items-center gap-2">
                Deadlock ID:{" "}
                <strong className="font-mono text-[#2356D8] dark:text-[#60A5FA]">
                  {profile.accountId}
                </strong>
                <CopyTextButton value={String(profile.accountId)} />
              </span>

              <span className="flex items-center gap-2">
                SteamID64:{" "}
                <strong className="font-mono text-[#0F172A] dark:text-white">
                  {profile.steamId64}
                </strong>
                <CopyTextButton value={profile.steamId64} />
              </span>
            </div>
          </section>

          <ProfileMatchesAndHeroes
            accountId={profile.accountId}
            topHeroes={profile.topHeroes}
            recentMatches={profile.recentMatches}
          />
        </div>
      )}

      {/* EMPTY IDLE CALLOUT */}
      {status === "idle" && (
        <div className="rounded-3xl border border-dashed border-[#CBD5E1] bg-white p-12 text-center shadow-sm dark:border-slate-700 dark:bg-[#131A2A]">
          <Shield size={30} className="mx-auto text-[#2B66F0] dark:text-[#60A5FA]" />
          <p className="mt-3 text-base font-black text-[#0F172A] dark:text-white">
            Enter a Deadlock ID or Steam username above
          </p>
          <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
            Supports 32-bit Deadlock Account IDs, 17-digit SteamID64s, Steam
            usernames, and Steam profile URLs.
          </p>
        </div>
      )}
    </div>
  );
}
