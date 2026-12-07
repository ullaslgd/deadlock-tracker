import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles, Swords } from "lucide-react";
import CodexShell from "@/app/components/CodexShell";
import BuildsBrowser from "./BuildsBrowser";

export const metadata: Metadata = {
  title: "Community Hero Builds · Deadlock Codex",
  description:
    "Explore up to 24 top community builds for every Deadlock hero with item icons, soul costs, author ranks, and copyable Build IDs.",
};

export default function BuildsPage() {
  return (
    <CodexShell activeNav="builds">
      <div className="w-full space-y-6">
        <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0F131D] p-7 text-white shadow-xl lg:p-9">
          <div
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-70"
            style={{ backgroundImage: "url('/images/category-builds.webp')" }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0F19]/95 via-[#0B0F19]/75 to-transparent" />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                <Swords size={13} className="text-[#FFE11D]" />
                <span>Hero Loadouts</span>
              </div>

              <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                Community Builds Per Hero
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                Pick any hero from the roster to browse their top 24 highest-favorited
                community builds—complete with item icons, soul costs, author ranks,
                and one-click Build ID copying.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/match-builder"
                className="inline-flex items-center gap-2 rounded-full bg-[#FFE11D] px-5 py-2.5 text-sm font-extrabold text-[#111827] shadow-md transition hover:brightness-95"
              >
                <Sparkles size={15} />
                Open Match Builder
              </Link>
            </div>
          </div>
        </section>

        <Suspense
          fallback={
            <div className="space-y-6">
              <div className="h-44 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]" />
              <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                {Array.from({ length: 4 }).map((_, index) => (
                  <div
                    key={index}
                    className="h-36 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]"
                  />
                ))}
              </div>
            </div>
          }
        >
          <BuildsBrowser />
        </Suspense>
      </div>
    </CodexShell>
  );
}
