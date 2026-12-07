"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight, Heart, Trophy, Zap } from "lucide-react";

type HeroSummary = {
  id: number;
  name: string;
  player_selectable: boolean;
  disabled: boolean;
  hero_type?: string;
  starting_stats?: {
    max_health?: { value?: number };
    max_move_speed?: { value?: number };
  };
  images?: {
    icon_hero_card_webp?: string;
    icon_hero_card?: string;
  };
};

export default function HomeTopHeroes() {
  const [heroes, setHeroes] = useState<HeroSummary[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const res = await fetch("/api/heroes", { signal: controller.signal });
        if (!res.ok) return;
        const data: HeroSummary[] = await res.json();
        const playable = data
          .filter((h) => h.player_selectable && !h.disabled)
          .slice(0, 3);
        setHeroes(playable);
      } catch {
        // Ignore transient network errors
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  return (
    <section>
      <div className="mb-3.5 flex items-center justify-between">
        <h2 className="text-lg font-black text-[#0F172A] dark:text-white">
          Top Heroes
        </h2>
        <Link
          href="/heroes"
          className="inline-flex items-center gap-1 text-xs font-bold text-[#64748B] transition hover:text-[#2356D8] dark:text-slate-400 dark:hover:text-[#60A5FA]"
        >
          More Heroes
          <ChevronRight size={14} />
        </Link>
      </div>

      {heroes.length === 0 ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className="h-44 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]"
            />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-3">
          {heroes.map((hero) => {
            const img =
              hero.images?.icon_hero_card_webp || hero.images?.icon_hero_card;
            const hp = Math.round(
              hero.starting_stats?.max_health?.value ?? 600
            );
            const speed = (
              hero.starting_stats?.max_move_speed?.value ?? 7
            ).toFixed(1);

            return (
              <Link
                key={hero.id}
                href={`/heroes/${hero.id}`}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#3B7BFA]/60 hover:shadow-md dark:border-slate-800 dark:bg-[#131A2A]"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FEF9C3] text-[#CA8A04] dark:bg-amber-500/20 dark:text-[#FFE11D]">
                      <Trophy size={15} />
                    </div>

                    <div>
                      <p className="text-sm font-black text-[#0F172A] dark:text-white">
                        {hero.name}
                      </p>
                      <p className="text-[11px] font-semibold capitalize text-[#64748B] dark:text-slate-400">
                        {hero.hero_type || "Hero"}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#3B7BFA] px-2.5 py-0.5 text-[10px] font-bold text-white">
                        <Heart size={10} />
                        {hp} HP
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#FFE11D] px-2.5 py-0.5 text-[10px] font-extrabold text-[#111827]">
                        <Zap size={10} />
                        {speed} m/s
                      </span>
                    </div>
                  </div>

                  <div className="relative h-28 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#EEF3FA] dark:bg-[#0B0F19]">
                    {img && (
                      <img
                        src={img}
                        alt={hero.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}
