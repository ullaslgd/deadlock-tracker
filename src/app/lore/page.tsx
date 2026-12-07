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
import CodexShell from "@/app/components/CodexShell";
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
    <CodexShell activeNav="lore">
      <div className="w-full space-y-8">
        {/* HERO BANNER */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0F131D] p-7 text-white shadow-xl lg:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-70"
            style={{ backgroundImage: "url('/images/lore-banner.jpg')" }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0F19]/95 via-[#0B0F19]/75 to-transparent" />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                <ScrollText size={13} className="text-[#FFE11D]" />
                <span>The World of Deadlock</span>
              </div>

              <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                Every hero has a story.{" "}
                <span className="text-[#FFE11D]">Every story has a secret.</span>
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                Step into the Cursed Apple—an occult-noir New York reshaped by the
                First Maelstrom, contested by corporate empires and secret societies,
                and caught between two cosmic Patrons fighting to cross the Astral
                Gate.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {sectionLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-full bg-white/15 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-[#FFE11D] hover:text-[#111827]"
                >
                  {item.label}
                </a>
              ))}
            </div>
          </div>
        </section>

        {/* THE CURSED APPLE */}
        <section id="cursed-apple" className="scroll-mt-24 space-y-5">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-2 text-[#2B66F0] dark:text-[#60A5FA]">
                <Compass size={17} />
                <p className="text-xs font-extrabold uppercase tracking-[0.22em]">
                  Occult Metropolis
                </p>
              </div>
              <h2 className="mt-1 text-2xl font-black text-[#0F172A] dark:text-white md:text-3xl">
                Welcome to the Cursed Apple
              </h2>
            </div>
            <p className="max-w-xl text-sm text-[#475569] dark:text-slate-300">
              Beneath Central Park lies a bridge to another plane where Art Deco
              skylines, blood wards, and street pacts intertwine.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {worldPillars.map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition hover:border-[#2B66F0]/50 dark:border-slate-800 dark:bg-[#131A2A]"
              >
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2B66F0] dark:text-[#60A5FA]">
                  {pillar.eyebrow}
                </p>
                <h3 className="mt-2.5 text-xl font-black text-[#0F172A] dark:text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 text-sm leading-6 text-[#475569] dark:text-slate-300">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* MAELSTROM TIMELINE */}
        <section id="maelstrom" className="scroll-mt-24 space-y-5">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-2 text-[#2B66F0] dark:text-[#60A5FA]">
                <History size={17} />
                <p className="text-xs font-extrabold uppercase tracking-[0.22em]">
                  Chronicle
                </p>
              </div>
              <h2 className="mt-1 text-2xl font-black text-[#0F172A] dark:text-white md:text-3xl">
                From the First Maelstrom to the Ritual
              </h2>
            </div>
            <p className="max-w-xl text-sm text-[#475569] dark:text-slate-300">
              Whenever the Maelstrom returns, the veil between worlds wears thin.
            </p>
          </div>

          <ol className="grid gap-5 md:grid-cols-2">
            {maelstromTimeline.map((event, idx) => (
              <li
                key={event.title}
                className="flex flex-col justify-between rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#EFF4FF] px-3 py-1 text-xs font-extrabold text-[#2B66F0] dark:bg-blue-950/60 dark:text-blue-300">
                      {event.era}
                    </span>
                    <span className="text-xs font-black text-[#94A3B8] dark:text-slate-500">
                      0{idx + 1}
                    </span>
                  </div>
                  <h3 className="mt-3 text-xl font-black text-[#0F172A] dark:text-white">
                    {event.title}
                  </h3>
                  <p className="mt-2 text-sm font-bold text-[#334155] dark:text-slate-200">
                    {event.summary}
                  </p>
                  <p className="mt-2.5 text-sm leading-6 text-[#475569] dark:text-slate-300">
                    {event.detail}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* THE PATRONS */}
        <section id="patrons" className="scroll-mt-24 space-y-5">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-2 text-[#2B66F0] dark:text-[#60A5FA]">
                <Sparkles size={17} />
                <p className="text-xs font-extrabold uppercase tracking-[0.22em]">
                  The Cosmic Proxy War
                </p>
              </div>
              <h2 className="mt-1 text-2xl font-black text-[#0F172A] dark:text-white md:text-3xl">
                The Two Patrons
              </h2>
            </div>
            <p className="max-w-xl text-sm text-[#475569] dark:text-slate-300">
              Every match is a contested summoning ritual to claim passage into the
              mortal world.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {patrons.map((patron) => {
              const Icon = patron.id === "amber-hand" ? Hand : Flame;

              return (
                <article
                  key={patron.id}
                  className={`rounded-3xl border bg-white p-7 shadow-sm transition dark:bg-[#131A2A] ${patron.borderClass}`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${patron.badgeClass}`}
                      >
                        {patron.factionName}
                      </span>
                      <h3 className="mt-3 text-2xl font-black text-[#0F172A] dark:text-white">
                        {patron.entityTitle}
                      </h3>
                      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-[#64748B] dark:text-slate-400">
                        {patron.alignment}
                      </p>
                    </div>
                    <div
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] dark:border-slate-700 dark:bg-[#0B0F19] ${patron.accentClass}`}
                    >
                      <Icon size={22} />
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-6 text-[#475569] dark:text-slate-300">
                    {patron.summary}
                  </p>

                  <ul className="mt-5 space-y-2 border-t border-[#E2E8F0] pt-4 text-sm text-[#334155] dark:border-slate-800 dark:text-slate-300">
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
        <section id="factions" className="scroll-mt-24 space-y-5">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
            <div>
              <div className="flex items-center gap-2 text-[#2B66F0] dark:text-[#60A5FA]">
                <Building2 size={17} />
                <p className="text-xs font-extrabold uppercase tracking-[0.22em]">
                  Power Brokers
                </p>
              </div>
              <h2 className="mt-1 text-2xl font-black text-[#0F172A] dark:text-white md:text-3xl">
                Factions &amp; Institutions
              </h2>
            </div>
            <p className="max-w-xl text-sm text-[#475569] dark:text-slate-300">
              Earthly empires, regulators, and secret orders competing over the
              occult tide in New York.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {factions.map((faction) => (
              <article
                key={faction.name}
                className="flex flex-col justify-between rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition hover:border-[#2B66F0]/50 dark:border-slate-800 dark:bg-[#131A2A]"
              >
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#2B66F0] dark:text-[#60A5FA]">
                    {faction.subtitle}
                  </p>
                  <h3 className="mt-2 text-2xl font-black text-[#0F172A] dark:text-white">
                    {faction.name}
                  </h3>
                  <p className="mt-1 text-xs font-semibold text-[#64748B] dark:text-slate-400">
                    {faction.influence}
                  </p>
                  <p className="mt-4 text-sm leading-6 text-[#475569] dark:text-slate-300">
                    {faction.description}
                  </p>
                </div>

                <div className="mt-5 border-t border-[#E2E8F0] pt-4 text-xs text-[#475569] dark:border-slate-800 dark:text-slate-400">
                  <span className="font-bold text-[#0F172A] dark:text-white">
                    Known ties:{" "}
                  </span>
                  {faction.notableTies}
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* HERO LORE ARCHIVES */}
        <section id="hero-archives" className="scroll-mt-24 space-y-5">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#2B66F0] dark:text-[#60A5FA]">
                Character Dossiers
              </p>
              <h2 className="mt-1 text-2xl font-black text-[#0F172A] dark:text-white md:text-3xl">
                Hero Lore Archives
              </h2>
              <p className="mt-1 text-sm text-[#475569] dark:text-slate-300">
                Browse the playable roster&apos;s recorded backstories pulled
                directly from the Deadlock hero catalog.
              </p>
            </div>

            <Link
              href="/heroes"
              className="inline-flex items-center gap-2 rounded-full bg-[#2B66F0] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1E54D6]"
            >
              Open full hero roster
              <ArrowRight size={15} />
            </Link>
          </div>

          <HeroLoreArchive />
        </section>
      </div>
    </CodexShell>
  );
}
