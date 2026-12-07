import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  BrainCircuit,
  ExternalLink,
  LogOut,
  ShieldCheck,
  Swords,
  Trophy,
  User as UserIcon,
  Users,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import {
  loadFullProfile,
  steamId64ToAccountId,
} from "@/lib/deadlockPlayers";
import CodexShell from "../components/CodexShell";
import CopySteamIdButton from "../components/CopySteamIdButton";
import ProfileMatchesAndHeroes from "../components/ProfileMatchesAndHeroes";

export const metadata: Metadata = {
  title: "Steam Profile · Deadlock Codex",
  description:
    "Your connected Steam profile, Deadlock rank, top heroes, and full match history with scoreboards.",
};

async function DashboardContent() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/");
  }

  const accountId = steamId64ToAccountId(user.steamId64);
  const profile = accountId ? await loadFullProfile(accountId) : null;
  const memberSince = user.createdAt.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const displayName = profile?.personaName || user.personaName;
  const displayAvatar = profile?.avatarUrl || user.avatarUrl;
  const displayProfileUrl = profile?.profileUrl || user.profileUrl;

  return (
    <div className="space-y-6">
      {/* PROFILE HERO CARD */}
      <section className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
        <div className="bg-gradient-to-r from-[#3B7BFA] via-[#2B66F0] to-[#1D4ED8] p-6 text-white md:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-center gap-5">
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-4 border-white/30 bg-[#0F172A] shadow-lg">
                {displayAvatar ? (
                  <img
                    src={displayAvatar}
                    alt={displayName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserIcon size={38} className="text-blue-200" />
                )}
              </div>

              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#FFE11D]">
                  <ShieldCheck size={12} />
                  Steam Connected
                </div>

                <h1 className="mt-2 text-3xl font-black md:text-4xl">
                  {displayName}
                </h1>

                <p className="mt-1 text-xs text-blue-100">
                  Member since {memberSince}
                  {profile?.countryCode ? ` · ${profile.countryCode}` : ""}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/ai-coach"
                className="inline-flex items-center gap-2 rounded-full bg-[#FFE11D] px-5 py-2.5 text-xs font-extrabold text-[#111827] shadow-md transition hover:brightness-95"
              >
                <BrainCircuit size={14} />
                Ask AI Coach
              </Link>

              {displayProfileUrl && (
                <a
                  href={displayProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2.5 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
                >
                  Steam Profile
                  <ExternalLink size={13} />
                </a>
              )}

              <form action="/api/auth/logout" method="POST">
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/85 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-rose-600"
                >
                  <LogOut size={13} />
                  Log Out
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* METRIC TILES */}
        <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-6">
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-[#0B0F19] lg:col-span-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                SteamID64
              </span>
              <CopySteamIdButton value={user.steamId64} />
            </div>
            <p className="mt-2 truncate font-mono text-sm font-bold text-[#0F172A] dark:text-white">
              {user.steamId64}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-[#0B0F19]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Deadlock ID
              </span>
              {accountId && <CopySteamIdButton value={String(accountId)} />}
            </div>
            <p className="mt-2 font-mono text-sm font-bold text-[#2356D8] dark:text-[#60A5FA]">
              {accountId ?? "—"}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-[#0B0F19]">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              Rank
            </span>
            <div className="mt-2 flex items-center gap-2">
              {profile?.rankImage && (
                <img
                  src={profile.rankImage}
                  alt={profile.rankLabel ?? "Rank"}
                  className="h-6 w-6 object-contain"
                />
              )}
              <p className="truncate text-sm font-extrabold text-[#0F172A] dark:text-white">
                {profile?.rankLabel ?? "Unranked"}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-[#0B0F19]">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              Matches · Win Rate
            </span>
            <p className="mt-2 text-sm font-extrabold text-[#0F172A] dark:text-white">
              {profile ? (
                <>
                  {profile.summary.totalMatches}{" "}
                  <span
                    className={
                      profile.summary.winRate >= 50
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-amber-600 dark:text-amber-400"
                    }
                  >
                    ({profile.summary.winRate.toFixed(1)}%)
                  </span>
                </>
              ) : (
                "—"
              )}
            </p>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 dark:border-slate-800 dark:bg-[#0B0F19]">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
              Total K / D / A
            </span>
            <p className="mt-2 text-sm font-extrabold text-[#0F172A] dark:text-white">
              {profile
                ? `${profile.summary.totalKills} / ${profile.summary.totalDeaths} / ${profile.summary.totalAssists}`
                : "—"}
            </p>
          </div>
        </div>
      </section>

      {/* ALL TOP HEROES & RECENT MATCHES */}
      {accountId && (
        <ProfileMatchesAndHeroes
          accountId={accountId}
          topHeroes={profile?.topHeroes ?? []}
          recentMatches={profile?.recentMatches ?? []}
        />
      )}

      {/* QUICK ACTIONS */}
      <section className="grid gap-4 md:grid-cols-3">
        <Link
          href="/match-builder"
          className="group rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#3B7BFA] dark:border-slate-800 dark:bg-[#131A2A]"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EFF6FF] text-[#2356D8] dark:bg-blue-500/20 dark:text-[#60A5FA]">
            <Swords size={20} />
          </div>
          <h2 className="mt-4 text-base font-black text-[#0F172A] dark:text-white">
            Real-Time Match Builder
          </h2>
          <p className="mt-1.5 text-xs leading-6 text-[#64748B] dark:text-slate-400">
            Pick your hero and 6 enemy heroes for a custom counter-build.
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2356D8] dark:text-[#60A5FA]">
            Open Builder <ArrowRight size={14} />
          </div>
        </Link>

        <Link
          href="/builds"
          className="group rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#3B7BFA] dark:border-slate-800 dark:bg-[#131A2A]"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FEF9C3] text-[#CA8A04] dark:bg-amber-500/20 dark:text-[#FFE11D]">
            <Trophy size={20} />
          </div>
          <h2 className="mt-4 text-base font-black text-[#0F172A] dark:text-white">
            Top Hero Builds
          </h2>
          <p className="mt-1.5 text-xs leading-6 text-[#64748B] dark:text-slate-400">
            Browse the top favorited community builds with Build IDs.
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2356D8] dark:text-[#60A5FA]">
            Browse Builds <ArrowRight size={14} />
          </div>
        </Link>

        <Link
          href="/heroes"
          className="group rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-[#3B7BFA] dark:border-slate-800 dark:bg-[#131A2A]"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400">
            <Users size={20} />
          </div>
          <h2 className="mt-4 text-base font-black text-[#0F172A] dark:text-white">
            Hero Encyclopedia
          </h2>
          <p className="mt-1.5 text-xs leading-6 text-[#64748B] dark:text-slate-400">
            Explore abilities, weapon stats, base stats, and leaderboards.
          </p>
          <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-extrabold text-[#2356D8] dark:text-[#60A5FA]">
            View Heroes <ArrowRight size={14} />
          </div>
        </Link>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <CodexShell activeNav="dashboard">
      <Suspense
        fallback={
          <div className="space-y-6">
            <div className="h-56 animate-pulse rounded-3xl bg-white dark:bg-[#131A2A]" />
            <div className="grid gap-6 md:grid-cols-2">
              <div className="h-72 animate-pulse rounded-3xl bg-white dark:bg-[#131A2A]" />
              <div className="h-72 animate-pulse rounded-3xl bg-white dark:bg-[#131A2A]" />
            </div>
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </CodexShell>
  );
}
