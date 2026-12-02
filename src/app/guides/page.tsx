import type { Metadata } from "next";
import Link from "next/link";
import { Compass } from "lucide-react";
import GuidesClient from "./GuidesClient";
import ItemsWhenToUse from "./ItemsWhenToUse";
import { guides } from "./guidesData";

export const metadata: Metadata = {
  title: "Player Guides · Deadlock Codex",
  description:
    "Browse Deadlock gameplay guides covering laning, movement, combat, builds, and objective control.",
};

export default function GuidesPage() {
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
          <Link href="/guides" className="font-semibold text-purple-300">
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
      <section className="relative overflow-hidden border-b border-white/10 bg-[linear-gradient(90deg,#08080b_15%,#08080be6_55%,#08080b55),url('/images/category-guides.webp')] bg-cover bg-center px-6 py-20 md:px-16 md:py-24">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-3 text-purple-400">
            <Compass size={20} />
            <p className="text-xs font-bold uppercase tracking-[0.35em]">
              Tactical Field Manual
            </p>
          </div>

          <h1 className="mt-5 text-4xl font-black uppercase leading-tight md:text-6xl">
            Player <span className="text-purple-400">Guides</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-8 text-gray-300 md:text-lg">
            Pick a guide below to learn laning fundamentals, movement tech,
            parry mindgames, build adaptation, and Mid-Boss control.
          </p>

          <div className="mt-7 flex flex-wrap gap-2.5">
            <a
              href="#gameplay-guides"
              className="rounded-full border border-white/15 bg-black/50 px-4 py-2 text-xs font-semibold text-gray-200 backdrop-blur-sm transition hover:border-purple-400/60 hover:text-purple-200"
            >
              Gameplay Guides (9)
            </a>
            <a
              href="#items-when-to-use"
              className="rounded-full border border-white/15 bg-black/50 px-4 py-2 text-xs font-semibold text-gray-200 backdrop-blur-sm transition hover:border-purple-400/60 hover:text-purple-200"
            >
              Items Guide · When to Use It
            </a>
          </div>
        </div>
      </section>

      <section
        id="gameplay-guides"
        className="mx-auto max-w-6xl scroll-mt-24 space-y-16 px-6 py-12 md:py-16"
      >
        <GuidesClient guides={guides} />
        <ItemsWhenToUse />
      </section>

      <footer className="border-t border-white/10 px-6 py-9 md:px-16">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <Link href="/" className="text-xl font-black tracking-wider">
              DEADLOCK <span className="text-purple-400">CODEX</span>
            </Link>
            <p className="mt-2 text-xs text-gray-600">
              Deadlock tactical guides &amp; field manual.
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
