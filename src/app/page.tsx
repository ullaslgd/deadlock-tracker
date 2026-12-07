import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  BrainCircuit,
  Calculator,
  ChevronRight,
  Clock,
  FileText,
  Map as MapIcon,
  Scale,
  ScrollText,
  Search,
  Sparkles,
  Swords,
} from "lucide-react";
import CodexShell from "./components/CodexShell";
import HomeTopHeroes from "./components/HomeTopHeroes";

const categories = [
  {
    title: "Heroes",
    subtitle: "Roster & Abilities",
    image: "/images/category-heroes.webp",
    href: "/heroes",
    stat: "44+",
    label: "Heroes",
  },
  {
    title: "Builds",
    subtitle: "Top Meta Loadouts",
    image: "/images/category-builds.webp",
    href: "/builds",
    stat: "Top 24",
    label: "Per Hero",
  },
  {
    title: "Items",
    subtitle: "Weapon & Spirit",
    image: "/images/category-items.webp",
    href: "/items",
    stat: "Shop",
    label: "Upgrades",
  },
  {
    title: "Guides",
    subtitle: "Laning & Macro",
    image: "/images/category-guides.webp",
    href: "/guides",
    stat: "Pro",
    label: "Tactics",
  },
];

const newsCategories = [
  {
    title: "Patch Notes",
    subtitle: "Official game updates & changes",
    href: "/news?category=patch-notes",
    icon: FileText,
    active: true,
  },
  {
    title: "Balance Changes",
    subtitle: "Hero buffs, nerfs & item tweaks",
    href: "/news?category=balance-changes",
    icon: Scale,
    active: false,
  },
  {
    title: "Recent Updates",
    subtitle: "New features & announcements",
    href: "/news?category=recent-updates",
    icon: Clock,
    active: false,
  },
  {
    title: "Game Lore",
    subtitle: "Characters, factions & secrets",
    href: "/lore",
    icon: ScrollText,
    active: false,
  },
];

export default function Home() {
  return (
    <CodexShell activeNav="home">
      <div className="grid gap-6 xl:grid-cols-[1fr_340px] xl:items-stretch">
        {/* MAIN CENTER BENTO COLUMN */}
        <div className="flex flex-col gap-6">
          {/* HERO FEATURE BANNER — NATURAL DEADLOCK ARTWORK (NO BLUE TINT) */}
          <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0F131D] p-7 text-white shadow-xl md:p-9">
            <div
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-85"
              style={{ backgroundImage: "url('/images/deadlock-bg.jpg')" }}
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0F19]/95 via-[#0B0F19]/75 to-transparent" />

            <div className="relative z-10 max-w-xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3.5 py-1 text-[11px] font-bold backdrop-blur-sm">
                <Sparkles size={13} className="text-[#FFE11D]" />
                The Ultimate Deadlock Companion
              </div>

              <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight md:text-5xl">
                Master The Streets.
                <br />
                Master Deadlock.
              </h1>

              <p className="mt-3 max-w-md text-sm leading-6 text-slate-200">
                Build real-time 1v6 match counter loadouts, scout players by
                Deadlock ID or Steam username, and get AI coaching from your
                live stats.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  href="/match-builder"
                  className="inline-flex items-center gap-2 rounded-full bg-[#FFE11D] px-6 py-3 text-xs font-extrabold text-[#111827] shadow-md transition hover:brightness-95"
                >
                  <Swords size={15} />
                  Build For Your Match
                </Link>

                <Link
                  href="/ai-coach"
                  className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/40 px-5 py-3 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/15"
                >
                  <BrainCircuit size={15} />
                  Explore AI Coach
                </Link>
              </div>
            </div>
          </section>

          {/* TOP HEROES ROW (3 CARDS) */}
          <HomeTopHeroes />

          {/* CODEX AI COACH SPOTLIGHT CARD */}
          <section className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-[#131A2A] md:p-5">
            <div className="relative overflow-hidden rounded-2xl bg-[#0B0F19]">
              <div
                className="absolute inset-0 bg-cover bg-center opacity-55"
                style={{ backgroundImage: "url('/images/ai-coach.jpg')" }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B0F19]/95 via-[#0B0F19]/75 to-transparent" />

              <div className="relative z-10 flex flex-col justify-between gap-6 p-6 md:flex-row md:items-center md:p-8">
                <div className="max-w-lg text-white">
                  <div className="inline-flex items-center gap-2 rounded-full bg-[#3B7BFA] px-3 py-1 text-[11px] font-bold">
                    <BrainCircuit size={13} />
                    CODEX AI COACH
                  </div>

                  <h2 className="mt-4 text-2xl font-black md:text-3xl">
                    Play smarter. Not just harder.
                  </h2>

                  <p className="mt-2 text-xs leading-6 text-slate-300 md:text-sm">
                    Chat with an AI coach powered by your real Deadlock matches
                    to boost souls/min, cut deaths, and find heroes that fit
                    your playstyle.
                  </p>
                </div>

                <div className="flex flex-col items-start gap-3 md:items-end">
                  <div className="flex gap-2">
                    <div className="rounded-xl border border-white/10 bg-black/45 px-3 py-2 text-center text-white backdrop-blur-sm">
                      <p className="text-sm font-black text-[#FFE11D]">Souls</p>
                      <p className="text-[10px] text-slate-300">Economy</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-black/45 px-3 py-2 text-center text-white backdrop-blur-sm">
                      <p className="text-sm font-black text-[#60A5FA]">Fit %</p>
                      <p className="text-[10px] text-slate-300">Heroes</p>
                    </div>
                    <div className="rounded-xl border border-white/10 bg-black/45 px-3 py-2 text-center text-white backdrop-blur-sm">
                      <p className="text-sm font-black text-emerald-300">KDA</p>
                      <p className="text-[10px] text-slate-300">Analysis</p>
                    </div>
                  </div>

                  <Link
                    href="/ai-coach"
                    className="inline-flex items-center gap-2 rounded-full bg-[#FFE11D] px-6 py-3 text-xs font-extrabold text-[#111827] shadow-md transition hover:brightness-95"
                  >
                    Open AI Coach
                    <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>
          </section>

          {/* 4-CARD ENCYCLOPEDIA STRIP */}
          <section className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category) => (
              <Link
                key={category.title}
                href={category.href}
                className="group flex items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-3.5 shadow-sm transition hover:-translate-y-0.5 hover:border-[#3B7BFA]/50 hover:shadow-md dark:border-slate-800 dark:bg-[#131A2A]"
              >
                <div
                  className="h-14 w-14 shrink-0 rounded-xl bg-cover bg-center"
                  style={{ backgroundImage: `url('${category.image}')` }}
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-black text-[#0F172A] dark:text-white">
                    {category.title}
                  </p>
                  <p className="truncate text-[11px] text-[#64748B] dark:text-slate-400">
                    {category.subtitle}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-[11px] font-bold">
                    <span className="text-[#2356D8] dark:text-[#60A5FA]">
                      {category.stat}
                    </span>
                    <span className="text-[#94A3B8]">{category.label}</span>
                  </div>
                </div>
              </Link>
            ))}
          </section>

          {/* BOTTOM PROMO BANNER */}
          <section className="relative mt-auto overflow-hidden rounded-3xl border border-[#2B66F0]/30 bg-gradient-to-r from-[#2B66F0] to-[#1E40AF] p-7 text-white shadow-lg shadow-blue-500/20 dark:border-slate-800 dark:from-[#162038] dark:to-[#111726]">
            <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
              <div>
                <h2 className="text-2xl font-black md:text-3xl">
                  Get Custom Builds{" "}
                  <span className="inline-block rounded-lg bg-[#FFE11D] px-2.5 py-0.5 text-[#111827]">
                    In Real Time
                  </span>
                </h2>
                <p className="mt-2 max-w-lg text-xs leading-6 text-blue-100 dark:text-slate-300 md:text-sm">
                  Enter your hero and the 6 enemy heroes in your lobby for a
                  4-phase counter build tailored to enemy threats.
                </p>
              </div>

              <Link
                href="/match-builder"
                className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#FFE11D] px-6 py-3.5 text-xs font-extrabold text-[#111827] shadow-md transition hover:brightness-95"
              >
                Open Match Builder
                <ArrowRight size={15} />
              </Link>
            </div>
          </section>
        </div>

        {/* RIGHT RAIL */}
        <aside className="flex flex-col gap-5">
          {/* MATCH BUILDER WIDGET */}
          <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-base font-black text-[#0F172A] dark:text-white">
                  Match Builder
                </p>
                <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                  1 Your Hero vs 6 Enemies
                </p>
              </div>
              <span className="rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[10px] font-extrabold text-[#2356D8] dark:bg-blue-500/20 dark:text-[#60A5FA]">
                LIVE
              </span>
            </div>

            <div className="mt-4 flex items-center gap-1.5">
              <div className="flex h-9 w-11 items-center justify-center rounded-xl bg-[#2B66F0] text-[10px] font-black text-white">
                YOU
              </div>
              <span className="text-[10px] font-bold text-[#94A3B8]">vs</span>
              <div className="grid flex-1 grid-cols-6 gap-1">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <div
                    key={n}
                    className="flex h-9 items-center justify-center rounded-lg bg-[#FEF2F2] text-[10px] font-bold text-[#E11D48] dark:bg-rose-500/20 dark:text-rose-300"
                  >
                    E{n}
                  </div>
                ))}
              </div>
            </div>

            <Link
              href="/match-builder"
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FFE11D] py-2.5 text-xs font-extrabold text-[#111827] transition hover:brightness-95"
            >
              Go Builder
              <ArrowRight size={14} />
            </Link>
          </div>

          {/* PLAYER TRACKER WIDGET */}
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <p className="text-base font-black text-[#0F172A] dark:text-white">
              Player Tracker
            </p>
            <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
              Enter Deadlock ID or Steam username
            </p>

            <form action="/players" method="GET" className="mt-4 space-y-3">
              <div className="relative">
                <Search
                  size={15}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
                />
                <input
                  type="text"
                  name="q"
                  required
                  placeholder="ID, username, or Steam URL..."
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-9 pr-3 text-xs text-[#0F172A] outline-none placeholder:text-[#94A3B8] focus:border-[#3B7BFA] focus:bg-white dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-100 dark:focus:border-[#3B7BFA]"
                />
              </div>

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FFE11D] py-2.5 text-xs font-extrabold text-[#111827] transition hover:brightness-95"
              >
                Search Player
                <ArrowRight size={14} />
              </button>
            </form>
          </div>

          {/* GAME LORE MINI CARD */}
          <Link
            href="/lore"
            className="group flex items-center justify-between gap-3 overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm transition hover:border-[#3B7BFA]/50 dark:border-slate-800 dark:bg-[#131A2A]"
          >
            <div>
              <p className="text-base font-black text-[#0F172A] dark:text-white">
                Game Lore
              </p>
              <p className="mt-1 text-xs text-[#64748B] dark:text-slate-400">
                Every hero has a secret
              </p>
              <span className="mt-3 inline-flex rounded-full bg-[#FFE11D] px-4 py-1.5 text-[11px] font-extrabold text-[#111827]">
                Explore Lore
              </span>
            </div>

            <div
              className="h-20 w-24 shrink-0 rounded-2xl bg-cover bg-center transition duration-300 group-hover:scale-105"
              style={{ backgroundImage: "url('/images/lore.jpg')" }}
            />
          </Link>

          {/* TACTICAL LAB & META TOOLS */}
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-base font-black text-[#0F172A] dark:text-white">
                  Meta, Map &amp; Lab
                </p>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                  Live win rates, DPS &amp; jungle routes
                </p>
              </div>
              <span className="rounded-full bg-[#FFE11D] px-2.5 py-0.5 text-[10px] font-extrabold text-[#111827]">
                NEW
              </span>
            </div>

            <div className="space-y-2">
              <Link
                href="/meta"
                className="flex items-center justify-between gap-3 rounded-2xl bg-[#F8FAFC] p-3 text-[#0F172A] transition hover:bg-[#EFF6FF] dark:bg-[#0B0F19] dark:text-slate-100 dark:hover:bg-slate-800/80"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#2356D8] shadow-xs dark:bg-[#131A2A] dark:text-[#60A5FA]">
                    <BarChart3 size={15} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">Meta Tier List</p>
                    <p className="truncate text-[10px] text-[#64748B] dark:text-slate-400">
                      Win rates &amp; rank matchups
                    </p>
                  </div>
                </div>
                <ChevronRight size={14} className="shrink-0 text-[#94A3B8]" />
              </Link>

              <Link
                href="/simulator"
                className="flex items-center justify-between gap-3 rounded-2xl bg-[#F8FAFC] p-3 text-[#0F172A] transition hover:bg-[#EFF6FF] dark:bg-[#0B0F19] dark:text-slate-100 dark:hover:bg-slate-800/80"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#2356D8] shadow-xs dark:bg-[#131A2A] dark:text-[#60A5FA]">
                    <Calculator size={15} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">DPS Simulator</p>
                    <p className="truncate text-[10px] text-[#64748B] dark:text-slate-400">
                      Compare weapon DPS &amp; EHP
                    </p>
                  </div>
                </div>
                <ChevronRight size={14} className="shrink-0 text-[#94A3B8]" />
              </Link>

              <Link
                href="/map"
                className="flex items-center justify-between gap-3 rounded-2xl bg-[#F8FAFC] p-3 text-[#0F172A] transition hover:bg-[#EFF6FF] dark:bg-[#0B0F19] dark:text-slate-100 dark:hover:bg-slate-800/80"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-[#2356D8] shadow-xs dark:bg-[#131A2A] dark:text-[#60A5FA]">
                    <MapIcon size={15} />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold">
                      Cursed Apple Map
                    </p>
                    <p className="truncate text-[10px] text-[#64748B] dark:text-slate-400">
                      Urn, Sinners, teleporters &amp; timers
                    </p>
                  </div>
                </div>
                <ChevronRight size={14} className="shrink-0 text-[#94A3B8]" />
              </Link>
            </div>
          </div>

          {/* NEWS & UPDATES LIST CARD */}
          <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-base font-black text-[#0F172A] dark:text-white">
                  News &amp; Updates
                </p>
                <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                  Latest Deadlock feeds
                </p>
              </div>
              <Link
                href="/news"
                className="text-xs font-bold text-[#2356D8] hover:underline dark:text-[#60A5FA]"
              >
                All News
              </Link>
            </div>

            <div className="space-y-2">
              {newsCategories.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.title}
                    href={item.href}
                    className={`flex items-center justify-between gap-3 rounded-2xl p-3 transition ${
                      item.active
                        ? "bg-gradient-to-r from-[#3B7BFA] to-[#2356D8] text-white shadow-md shadow-blue-500/20"
                        : "bg-[#F8FAFC] text-[#0F172A] hover:bg-[#EFF6FF] dark:bg-[#0B0F19] dark:text-slate-100 dark:hover:bg-slate-800/80"
                    }`}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                          item.active
                            ? "bg-white/20 text-white"
                            : "bg-white text-[#2356D8] shadow-xs dark:bg-[#131A2A] dark:text-[#60A5FA]"
                        }`}
                      >
                        <Icon size={16} />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-bold">
                          {item.title}
                        </p>
                        <p
                          className={`truncate text-[10px] ${
                            item.active
                              ? "text-blue-100"
                              : "text-[#64748B] dark:text-slate-400"
                          }`}
                        >
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    <ChevronRight
                      size={14}
                      className={
                        item.active ? "text-white" : "text-[#94A3B8]"
                      }
                    />
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </CodexShell>
  );
}
