import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Newspaper, Sparkles } from "lucide-react";
import CodexShell from "@/app/components/CodexShell";
import NewsFeed from "./NewsFeed";

export const metadata: Metadata = {
  title: "News & Updates · Deadlock Codex",
  description:
    "Read the latest Deadlock patch notes, hero and item balance changes, and official announcements.",
};

export default function NewsPage() {
  return (
    <CodexShell activeNav="news">
      <div className="w-full space-y-6">
        {/* HERO BANNER */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0F131D] p-7 text-white shadow-xl lg:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-70"
            style={{ backgroundImage: "url('/images/news-banner.jpg')" }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0F19]/95 via-[#0B0F19]/75 to-transparent" />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                <Newspaper size={13} className="text-[#FFE11D]" />
                <span>Stay Informed</span>
              </div>

              <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                News &amp; Patch Notes
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                Follow official Deadlock patch notes, hero and item balance
                adjustments, and ranked season announcements directly from Valve
                and the Deadlock forums.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/ai-coach"
                className="inline-flex items-center gap-2 rounded-full bg-[#FFE11D] px-5 py-2.5 text-sm font-extrabold text-[#111827] shadow-md transition hover:brightness-95"
              >
                <Sparkles size={15} />
                Ask AI Coach About Meta
              </Link>
            </div>
          </div>
        </section>

        <Suspense
          fallback={
            <div className="space-y-5">
              <div className="grid gap-5 md:grid-cols-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-36 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]"
                  />
                ))}
              </div>
              <div className="h-44 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]" />
            </div>
          }
        >
          <NewsFeed />
        </Suspense>
      </div>
    </CodexShell>
  );
}
