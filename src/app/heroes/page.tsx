import type { Metadata } from "next";
import Link from "next/link";
import { Users } from "lucide-react";
import HeroesRoster from "./HeroesRoster";

export const metadata: Metadata = {
  title: "Heroes · Deadlock Codex",
  description:
    "Explore every playable Deadlock hero by archetype, complexity, base stats, leaderboards, and top community builds.",
};

export default function HeroesPage() {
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
          <Link href="/heroes" className="font-semibold text-purple-300">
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
          <Link href="/news" className="transition hover:text-white">
            News
          </Link>
        </nav>
      </header>

      {/* HERO BANNER */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[linear-gradient(90deg,#08080b_15%,#08080be6_55%,#08080b55),url('/images/heroes.jpg')] bg-cover bg-center px-6 py-20 md:px-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-3 text-purple-400">
            <Users size={20} />
            <p className="text-xs font-bold uppercase tracking-[0.35em]">
              Database / Roster
            </p>
          </div>

          <h1 className="mt-5 text-4xl font-black uppercase leading-tight md:text-6xl">
            Deadlock <span className="text-purple-400">Heroes</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-gray-300 md:text-lg">
            Filter the playable roster by role, complexity, and base stats—then
            dive into full hero dossiers, regional leaderboards, and top 6
            builds.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-10 md:py-14">
        <HeroesRoster />
      </section>

      <footer className="border-t border-white/10 px-6 py-9 md:px-16">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <Link href="/" className="text-xl font-black tracking-wider">
              DEADLOCK <span className="text-purple-400">CODEX</span>
            </Link>
            <p className="mt-2 text-xs text-gray-600">
              Deadlock hero roster &amp; attributes database.
            </p>
          </div>

          <div className="flex flex-wrap gap-6 text-sm text-gray-500">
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
            <Link href="/news" className="hover:text-white">
              News
            </Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
