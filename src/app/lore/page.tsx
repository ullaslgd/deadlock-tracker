import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Compass,
  Flame,
  Hand,
  History,
  ScrollText,
  Sparkles,
} from "lucide-react";
import HeroLoreArchive from "./HeroLoreArchive";
import {
  factions,
  maelstromTimeline,
  patrons,
  worldPillars,
} from "./loreData";

export const metadata: Metadata = {
  title: "Game Lore · Deadlock Codex",
  description:
    "Explore the occult world of Deadlock: the Cursed Apple, the First Maelstrom, the Patrons, major factions, and character lore dossiers.",
};

const sectionLinks = [
  { href: "#cursed-apple", label: "The Cursed Apple" },
  { href: "#maelstrom", label: "Maelstrom Timeline" },
  { href: "#patrons", label: "The Patrons" },
  { href: "#factions", label: "Factions" },
  { href: "#hero-archives", label: "Hero Archives" },
];

export default function LorePage() {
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
          <Link href="/lore" className="font-semibold text-purple-300">
            Lore
          </Link>
        </nav>
      </header>

      {/* HERO BANNER */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[linear-gradient(90deg,#08080b_15%,#08080be6_55%,#08080b66),url('/images/lore-banner.jpg')] bg-cover bg-center px-6 py-20 md:px-16 md:py-28">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center gap-3 text-purple-400">
            <ScrollText size={20} />
            <p className="text-xs font-bold uppercase tracking-[0.35em]">
              The World of Deadlock
            </p>
          </div>

          <h1 className="mt-5 max-w-3xl text-4xl font-black uppercase leading-tight md:text-6xl">
            Every hero has a story.
            <br />
            <span className="text-purple-400">Every story has a secret.</span>
          </h1>

          <p className="mt-6 max-w-2xl text-base leading-8 text-gray-300 md:text-lg">
            Step into the Cursed Apple—an occult-noir New York reshaped by the
            First Maelstrom, contested by corporate empires and secret societies,
            and caught between two cosmic Patrons fighting to cross the Astral
            Gate.
          </p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            {sectionLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="rounded-full border border-white/15 bg-black/50 px-4 py-2 text-xs font-semibold text-gray-200 backdrop-blur-sm transition hover:border-purple-400/60 hover:text-purple-200"
              >
                {item.label}
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-24 px-6 py-16 md:py-20">
        {/* THE CURSED APPLE */}
        <section id="cursed-apple" className="scroll-mt-24">
          <div className="mb-10 max-w-2xl">
            <div className="flex items-center gap-2.5 text-purple-400">
              <Compass size={18} />
              <p className="text-xs font-bold uppercase tracking-[0.3em]">
                Occult Metropolis
              </p>
            </div>
            <h2 className="mt-3 text-3xl font-black md:text-4xl">
              Welcome to the Cursed Apple
            </h2>
            <p className="mt-4 leading-7 text-gray-400">
              Beneath Central Park lies a bridge to another plane. Around it,
              twentieth-century Manhattan grew into a city of Art Deco towers,
              blood wards, and supernatural street traffic where magic is both
              commerce and weapon.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {worldPillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-2xl border border-white/10 bg-[#141419] p-6 transition hover:border-purple-500/40"
              >
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-purple-400">
                  {pillar.eyebrow}
                </p>
                <h3 className="mt-3 text-xl font-bold text-white">
                  {pillar.title}
                </h3>
                <p className="mt-3 text-sm leading-7 text-gray-300">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* MAELSTROM TIMELINE */}
        <section id="maelstrom" className="scroll-mt-24">
          <div className="mb-10 max-w-2xl">
            <div className="flex items-center gap-2.5 text-purple-400">
              <History size={18} />
              <p className="text-xs font-bold uppercase tracking-[0.3em]">
                Chronicle
              </p>
            </div>
            <h2 className="mt-3 text-3xl font-black md:text-4xl">
              From the First Maelstrom to the Ritual
            </h2>
            <p className="mt-4 leading-7 text-gray-400">
              Whenever the Maelstrom returns, the veil between worlds wears thin.
              What began as a hidden underworld became the defining force of
              modern civilization.
            </p>
          </div>

          <ol className="relative space-y-6 border-l border-purple-500/30 pl-6 md:pl-8">
            {maelstromTimeline.map((event) => (
              <li
                key={event.title}
                className="relative rounded-2xl border border-white/10 bg-[#141419] p-6"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[31px] top-7 h-3 w-3 rounded-full border-2 border-purple-400 bg-[#08080b] md:-left-[39px]"
                />
                <p className="text-xs font-bold uppercase tracking-[0.25em] text-purple-400">
                  {event.era}
                </p>
                <h3 className="mt-2 text-xl font-bold text-white">
                  {event.title}
                </h3>
                <p className="mt-2 text-sm font-medium text-gray-200">
                  {event.summary}
                </p>
                <p className="mt-3 text-sm leading-7 text-gray-400">
                  {event.detail}
                </p>
              </li>
            ))}
          </ol>
        </section>

        {/* THE PATRONS */}
        <section id="patrons" className="scroll-mt-24">
          <div className="mb-10 max-w-2xl">
            <div className="flex items-center gap-2.5 text-purple-400">
              <Sparkles size={18} />
              <p className="text-xs font-bold uppercase tracking-[0.3em]">
                The Cosmic Proxy War
              </p>
            </div>
            <h2 className="mt-3 text-3xl font-black md:text-4xl">
              The Two Patrons
            </h2>
            <p className="mt-4 leading-7 text-gray-400">
              Every match is a contested summoning ritual. Two opposing
              interdimensional entities bind teams of six champions to destroy
              their rival&apos;s anchor and claim passage into the mortal world.
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {patrons.map((patron) => {
              const Icon = patron.id === "amber-hand" ? Hand : Flame;

              return (
                <article
                  key={patron.id}
                  className={`rounded-2xl border bg-[#141419] p-7 transition ${patron.borderClass}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${patron.badgeClass}`}
                      >
                        {patron.factionName}
                      </span>
                      <h3 className="mt-4 text-2xl font-black text-white">
                        {patron.entityTitle}
                      </h3>
                      <p className="mt-1 text-xs uppercase tracking-[0.2em] text-gray-400">
                        {patron.alignment}
                      </p>
                    </div>
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-black/50 ${patron.accentClass}`}
                    >
                      <Icon size={22} />
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-7 text-gray-300">
                    {patron.summary}
                  </p>

                  <ul className="mt-5 space-y-2.5 border-t border-white/10 pt-5 text-sm text-gray-300">
                    {patron.motives.map((motive) => (
                      <li key={motive} className="flex gap-2.5">
                        <span
                          aria-hidden="true"
                          className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-current ${patron.accentClass}`}
                        />
                        <span>{motive}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        {/* FACTIONS & POWER BROKERS */}
        <section id="factions" className="scroll-mt-24">
          <div className="mb-10 max-w-2xl">
            <div className="flex items-center gap-2.5 text-purple-400">
              <Building2 size={18} />
              <p className="text-xs font-bold uppercase tracking-[0.3em]">
                Power Brokers
              </p>
            </div>
            <h2 className="mt-3 text-3xl font-black md:text-4xl">
              Factions & Institutions
            </h2>
            <p className="mt-4 leading-7 text-gray-400">
              Beyond the Patrons, earthly empires, regulators, and secret
              orders compete to weaponize or contain the occult tide sweeping
              through New York.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {factions.map((faction) => (
              <article
                key={faction.name}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#141419] p-6 transition hover:border-purple-500/40"
              >
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-400">
                    {faction.subtitle}
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-white">
                    {faction.name}
                  </h3>
                  <p className="mt-1 text-xs text-gray-500">
                    {faction.influence}
                  </p>
                  <p className="mt-4 text-sm leading-7 text-gray-300">
                    {faction.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-white/10 pt-4 text-xs text-gray-400">
                  <span className="font-semibold text-gray-200">
                    Known ties:{" "}
                  </span>
                  {faction.notableTies}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* HERO LORE ARCHIVES */}
        <section id="hero-archives" className="scroll-mt-24">
          <div className="mb-10 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-purple-400">
                Character Dossiers
              </p>
              <h2 className="mt-3 text-3xl font-black md:text-4xl">
                Hero Lore Archives
              </h2>
              <p className="mt-4 leading-7 text-gray-400">
                Browse the playable roster&apos;s recorded backstories pulled
                directly from the Deadlock hero catalog.
              </p>
            </div>

            <Link
              href="/heroes"
              className="inline-flex items-center gap-2 text-sm font-semibold text-purple-300 transition hover:text-white"
            >
              Open full hero roster
              <ArrowRight size={16} />
            </Link>
          </div>

          <HeroLoreArchive />
        </section>
      </div>

      <footer className="border-t border-white/10 px-6 py-9 md:px-16">
        <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <Link href="/" className="text-xl font-black tracking-wider">
              DEADLOCK <span className="text-purple-400">CODEX</span>
            </Link>
            <p className="mt-2 text-xs text-gray-600">
              Community lore archive &amp; companion encyclopedia for Deadlock.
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
          </div>
        </div>
      </footer>
    </main>
  );
}
