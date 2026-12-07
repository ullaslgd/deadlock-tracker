"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Flame, Handshake, ShieldAlert, Swords } from "lucide-react";
import type { MetaHeroEntry } from "@/app/api/meta/route";

export default function HeroMatchupsSection({
  heroId,
  heroName,
}: {
  heroId: number;
  heroName: string;
}) {
  const [entry, setEntry] = useState<MetaHeroEntry | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const res = await fetch("/api/meta?tier=all", {
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed");
        const json: { heroes: MetaHeroEntry[] } = await res.json();
        const found = json.heroes.find((h) => h.id === heroId) ?? null;
        setEntry(found);
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [heroId]);

  if (status === "error" || (status === "ready" && !entry)) {
    return null;
  }

  return (
    <section id="matchups" className="scroll-mt-24 space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#2B66F0] dark:text-[#60A5FA]">
            Meta Matchups &amp; Draft
          </p>
          <h2 className="mt-1 text-2xl font-black text-[#0F172A] dark:text-white md:text-3xl">
            Counters &amp; Lane Synergies
          </h2>
          <p className="mt-1 text-sm text-[#475569] dark:text-slate-300">
            Live win-rate matchups for {heroName} — click any counter to launch{" "}
            Match Builder.
          </p>
        </div>

        <Link
          href="/meta"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#2B66F0] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1E54D6]"
        >
          Full Meta Tier List
          <ArrowUpRight size={14} />
        </Link>
      </div>

      {status === "loading" ? (
        <div className="grid gap-5 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]"
            />
          ))}
        </div>
      ) : entry ? (
        <div className="grid gap-5 lg:grid-cols-3">
          {/* HARDEST COUNTERS */}
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <div className="mb-3 flex items-center gap-2 text-rose-600 dark:text-rose-400">
              <ShieldAlert size={16} />
              <h3 className="text-sm font-black text-[#0F172A] dark:text-white">
                Hardest Counters
              </h3>
            </div>
            <div className="space-y-2">
              {entry.countersAgainst.map((enemy) => (
                <Link
                  key={enemy.id}
                  href={`/match-builder?hero=${heroId}&enemy=${enemy.id}`}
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
                        {enemy.winRate}% {heroName} WR
                      </p>
                    </div>
                  </div>
                  <Swords size={13} className="shrink-0 text-[#94A3B8]" />
                </Link>
              ))}
            </div>
          </div>

          {/* STRONG AGAINST */}
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <div className="mb-3 flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
              <Flame size={16} />
              <h3 className="text-sm font-black text-[#0F172A] dark:text-white">
                Favored Matchups
              </h3>
            </div>
            <div className="space-y-2">
              {entry.strongAgainst.map((enemy) => (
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
                        {enemy.winRate}% {heroName} WR
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight size={13} className="shrink-0 text-[#94A3B8]" />
                </Link>
              ))}
            </div>
          </div>

          {/* BEST PARTNERS */}
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <div className="mb-3 flex items-center gap-2 text-[#2B66F0] dark:text-[#60A5FA]">
              <Handshake size={16} />
              <h3 className="text-sm font-black text-[#0F172A] dark:text-white">
                Best Lane Partners
              </h3>
            </div>
            <div className="space-y-2">
              {entry.bestPartners.map((ally) => (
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
                        {ally.winRate}% Duo WR
                      </p>
                    </div>
                  </div>
                  <ArrowUpRight size={13} className="shrink-0 text-[#94A3B8]" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
