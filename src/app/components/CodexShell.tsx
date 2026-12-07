import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  BrainCircuit,
  Calculator,
  Home,
  Map as MapIcon,
  Newspaper,
  Package,
  ScrollText,
  Search,
  Sparkles,
  Swords,
  Trophy,
  User,
  Users,
} from "lucide-react";
import NavAuthButton from "./NavAuthButton";
import ThemeToggle from "./ThemeToggle";

export type CodexNavKey =
  | "home"
  | "dashboard"
  | "players"
  | "match-builder"
  | "ai-coach"
  | "meta"
  | "simulator"
  | "map"
  | "heroes"
  | "builds"
  | "items"
  | "guides"
  | "lore"
  | "news";

const SIDEBAR_MAIN: {
  key: CodexNavKey;
  label: string;
  href: string;
  icon: typeof Home;
}[] = [
  { key: "home", label: "Home", href: "/", icon: Home },
  { key: "dashboard", label: "Profile", href: "/dashboard", icon: User },
  { key: "players", label: "Search Players", href: "/players", icon: Search },
  {
    key: "match-builder",
    label: "Match Builder",
    href: "/match-builder",
    icon: Swords,
  },
  { key: "ai-coach", label: "AI Coach", href: "/ai-coach", icon: BrainCircuit },
  { key: "meta", label: "Meta Tier List", href: "/meta", icon: BarChart3 },
  {
    key: "simulator",
    label: "DPS Simulator",
    href: "/simulator",
    icon: Calculator,
  },
  { key: "map", label: "Cursed Apple Map", href: "/map", icon: MapIcon },
  { key: "heroes", label: "Heroes", href: "/heroes", icon: Users },
  { key: "builds", label: "Top Builds", href: "/builds", icon: Trophy },
  { key: "items", label: "Items", href: "/items", icon: Package },
];

const SIDEBAR_SECONDARY: {
  key: CodexNavKey;
  label: string;
  href: string;
  icon: typeof BookOpen;
}[] = [
  { key: "guides", label: "Guides", href: "/guides", icon: BookOpen },
  { key: "lore", label: "Game Lore", href: "/lore", icon: ScrollText },
  { key: "news", label: "News & Patch", href: "/news", icon: Newspaper },
];

export default function CodexShell({
  activeNav,
  children,
}: {
  activeNav: CodexNavKey;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#EEF3FA] text-[#0F172A] transition-colors dark:bg-[#0B0F19] dark:text-slate-100">
      <div className="flex min-h-screen w-full">
        {/* LEFT SIDEBAR */}
        <aside className="hidden w-60 shrink-0 flex-col justify-between border-r border-[#E2E8F0] bg-white/95 px-4 py-6 dark:border-slate-800/80 dark:bg-[#111726] lg:flex">
          <div className="space-y-6">
            {/* BRAND */}
            <Link href="/" className="flex items-center gap-2.5 px-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B7BFA] to-[#1D4ED8] text-sm font-black text-white shadow-md shadow-blue-500/25">
                DC
              </div>
              <div>
                <p className="text-sm font-black tracking-tight text-[#0F172A] dark:text-white">
                  DEADLOCK
                </p>
                <p className="-mt-1 text-[11px] font-extrabold tracking-widest text-[#2B66F0] dark:text-[#60A5FA]">
                  CODEX
                </p>
              </div>
            </Link>

            {/* MAIN NAV */}
            <nav aria-label="Sidebar navigation" className="space-y-1">
              {SIDEBAR_MAIN.map((item) => {
                const Icon = item.icon;
                const isActive = item.key === activeNav;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition ${
                      isActive
                        ? "bg-gradient-to-r from-[#3B7BFA] to-[#2356D8] text-white shadow-sm shadow-blue-500/25"
                        : "text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white"
                    }`}
                  >
                    <Icon size={16} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
              <nav aria-label="Encyclopedia navigation" className="space-y-1">
                {SIDEBAR_SECONDARY.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.key === activeNav;
                  return (
                    <Link
                      key={item.key}
                      href={item.href}
                      className={`flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                        isActive
                          ? "bg-[#EFF6FF] text-[#2356D8] dark:bg-blue-500/15 dark:text-[#60A5FA]"
                          : "text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-white"
                      }`}
                    >
                      <Icon size={15} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </div>

          {/* BOTTOM PROMO WIDGET */}
          <Link
            href="/match-builder"
            className="group relative mt-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#3B7BFA] to-[#1D4ED8] p-4 text-white shadow-lg shadow-blue-500/20"
          >
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider text-[#FFE11D]">
              <Sparkles size={12} />
              Live Match Tool
            </div>
            <p className="mt-1.5 text-sm font-black leading-snug">
              1v6 Counter Build
            </p>
            <span className="mt-3 inline-flex rounded-full bg-[#FFE11D] px-3 py-1 text-[11px] font-extrabold text-[#111827] transition group-hover:brightness-95">
              Build Now
            </span>
          </Link>
        </aside>

        {/* MAIN COLUMN */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* TOP HEADER BAR */}
          <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/90 px-4 py-3.5 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#111726]/90 md:px-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {/* Mobile Brand + Search */}
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <Link
                  href="/"
                  className="flex shrink-0 items-center gap-2 lg:hidden"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#3B7BFA] to-[#1D4ED8] text-xs font-black text-white">
                    DC
                  </div>
                </Link>

                <form
                  action="/players"
                  method="GET"
                  className="relative w-full max-w-sm"
                >
                  <Search
                    size={15}
                    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
                  />
                  <input
                    type="text"
                    name="q"
                    placeholder="Search Deadlock ID or Steam username..."
                    className="w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] py-2 pl-9 pr-4 text-xs text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#3B7BFA] focus:bg-white dark:border-slate-700/80 dark:bg-[#0B0F19] dark:text-slate-100 dark:focus:border-[#3B7BFA] dark:focus:bg-[#131A2A]"
                  />
                </form>

                <div className="hidden items-center gap-5 pl-3 text-xs font-semibold text-[#64748B] dark:text-slate-400 xl:flex">
                  <Link
                    href="/match-builder"
                    className="transition hover:text-[#2356D8] dark:hover:text-white"
                  >
                    Match Builder
                  </Link>
                  <Link
                    href="/ai-coach"
                    className="transition hover:text-[#2356D8] dark:hover:text-white"
                  >
                    AI Coach
                  </Link>
                  <Link
                    href="/meta"
                    className="transition hover:text-[#2356D8] dark:hover:text-white"
                  >
                    Meta Tiers
                  </Link>
                  <Link
                    href="/simulator"
                    className="transition hover:text-[#2356D8] dark:hover:text-white"
                  >
                    Simulator
                  </Link>
                  <Link
                    href="/map"
                    className="transition hover:text-[#2356D8] dark:hover:text-white"
                  >
                    Map
                  </Link>
                  <Link
                    href="/builds"
                    className="transition hover:text-[#2356D8] dark:hover:text-white"
                  >
                    Top Builds
                  </Link>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <ThemeToggle />
                <NavAuthButton />
              </div>
            </div>

            {/* MOBILE QUICK NAV */}
            <nav
              aria-label="Mobile navigation"
              className="mt-2.5 flex gap-2 overflow-x-auto pb-0.5 lg:hidden"
            >
              {SIDEBAR_MAIN.map((item) => {
                const isActive = item.key === activeNav;
                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    className={`shrink-0 rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      isActive
                        ? "bg-[#2B66F0] text-white"
                        : "bg-[#F1F5F9] text-[#475569] dark:bg-slate-800 dark:text-slate-300"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </header>

          {/* PAGE CONTENT */}
          <main className="flex-1 p-4 md:p-7">{children}</main>
        </div>
      </div>
    </div>
  );
}
