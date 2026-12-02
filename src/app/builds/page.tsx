import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Swords } from "lucide-react";
import BuildsBrowser from "./BuildsBrowser";

export const metadata: Metadata = {
  title: "Top Hero Builds · Deadlock Codex",
  description:
    "Explore the top 6 community builds for every Deadlock hero with item icons, soul costs, author ranks, and copyable Build IDs.",
};

export default function BuildsPage() {
  return (
    <main className="min-h-screen bg-[#08080b] text-white">
      <header className="sticky top-0 z-40 flex h-20 items-center justify-between border-b border-white/10 bg-[#08080b]/90 px-6 backdrop-blur-xl md:px-16">
        <Link href="/" className="text-lg font-black tracking-wider">
          DEADLOCK <span className="text-purple-400">CODEX</span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 text-sm text-gray-400 md:flex"
        >
          <Link href="/heroes" className="transition hover:text-white">
            Heroes
          </Link>
          <Link href="/builds" className="font-semibold text-purple-300">
            Builds
          </Link>
          <Link href="/items" className="transition hover:text-white">
            Items
          </Link>
          <Link href="/guides" className="transition hover:text-white">
            Guides
          </Link>
          <Link href="/lore" className="transition hover:text-white">
            Lore
          </Link>
          <Link href="/news" className="transition hover:text-white">
            News
          </Link>
        </nav>
      </header>

      <section className="relative overflow-hidden border-b border-white/10 bg-[linear-gradient(90deg,#08080b_15%,#08080be6_55%,#08080b55),url('/images/category-builds.webp')] bg-cover bg-center px-6 py-20 md:px-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-3 text-purple-400">
            <Swords size={20} />
            <p className="text-xs font-bold uppercase tracking-[0.35em]">
              Hero Loadouts
            </p>
          </div>

          <h1 className="mt-5 text-4xl font-black uppercase leading-tight md:text-6xl">
            Top 6 Builds <span className="text-purple-400">Per Hero</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-gray-300 md:text-lg">
            Pick any hero from the roster to inspect their 6 highest-favorited
            builds—complete with item icons, soul costs, author ranks, and
            one-click Build ID copying.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-10 md:py-14">
        <Suspense
          fallback={
            <div className="space-y-6">
              <div className="h-44 animate-pulse rounded-2xl border border-white/10 bg-[#141419]" />
              <div className="h-32 animate-pulse rounded-2xl border border-white/10 bg-[#141419]" />
            </div>
          }
        >
          <BuildsBrowser />
        </Suspense>
      </section>

      <footer className="border-t border-white/10 px-6 py-9 md:px-16">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <Link href="/" className="text-xl font-black tracking-wider">
              DEADLOCK <span className="text-purple-400">CODEX</span>
            </Link>
            <p className="mt-2 text-xs text-gray-600">
              Deadlock hero build database &amp; item loadouts.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-gray-500">
            <Link href="/heroes" className="hover:text-white">
              Heroes
            </Link>
            <Link href="/items" className="hover:text-white">
              Items
            </Link>
            <Link href="/guides" className="hover:text-white">
              Guides
            </Link>
            <Link href="/lore" className="hover:text-white">
              Lore
            </Link>
            <Link href="/news" className="hover:text-white">
              News
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
