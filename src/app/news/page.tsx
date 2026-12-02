import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Newspaper } from "lucide-react";
import NewsFeed from "./NewsFeed";

export const metadata: Metadata = {
  title: "News & Updates · Deadlock Codex",
  description:
    "Read the latest Deadlock patch notes, hero and item balance changes, and official announcements.",
};

export default function NewsPage() {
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
          <Link href="/builds" className="transition hover:text-white">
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
          <Link href="/news" className="font-semibold text-purple-300">
            News
          </Link>
        </nav>
      </header>

      {/* HERO BANNER */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[linear-gradient(90deg,#08080b_15%,#08080be6_55%,#08080b55),url('/images/news-banner.jpg')] bg-cover bg-center px-6 py-20 md:px-16 md:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-3 text-purple-400">
            <Newspaper size={20} />
            <p className="text-xs font-bold uppercase tracking-[0.35em]">
              Stay Informed
            </p>
          </div>

          <h1 className="mt-5 text-4xl font-black uppercase leading-tight md:text-6xl">
            News &amp; <span className="text-purple-400">Updates</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-gray-300 md:text-lg">
            Follow official Deadlock patch notes, hero and item balance
            adjustments, and ranked season announcements directly from Valve and
            the Deadlock forums.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-12 md:py-16">
        <Suspense
          fallback={
            <div className="space-y-4">
              <div className="h-32 animate-pulse rounded-2xl border border-white/10 bg-[#141419]" />
              <div className="h-36 animate-pulse rounded-2xl border border-white/10 bg-[#141419]" />
            </div>
          }
        >
          <NewsFeed />
        </Suspense>
      </section>

      <footer className="border-t border-white/10 px-6 py-9 md:px-16">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <Link href="/" className="text-xl font-black tracking-wider">
              DEADLOCK <span className="text-purple-400">CODEX</span>
            </Link>
            <p className="mt-2 text-xs text-gray-600">
              Deadlock patch notes &amp; updates feed.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-gray-500">
            <Link href="/heroes" className="hover:text-white">
              Heroes
            </Link>
            <Link href="/builds" className="hover:text-white">
              Builds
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
          </div>
        </div>
      </footer>
    </main>
  );
}
