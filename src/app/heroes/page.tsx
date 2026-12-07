import type { Metadata } from "next";
import { Users } from "lucide-react";
import CodexShell from "../components/CodexShell";
import HeroesRoster from "./HeroesRoster";

export const metadata: Metadata = {
  title: "Heroes · Deadlock Codex",
  description:
    "Explore every playable Deadlock hero by archetype, complexity, base stats, leaderboards, and top community builds.",
};

export default function HeroesPage() {
  return (
    <CodexShell activeNav="heroes">
      <div className="space-y-6">
        {/* HERO BANNER — NATURAL ARTWORK */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0F131D] p-7 text-white shadow-xl md:p-9">
          <div
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-70"
            style={{ backgroundImage: "url('/images/heroes.jpg')" }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0F19]/95 via-[#0B0F19]/75 to-transparent" />

          <div className="relative z-10 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/40 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FFE11D] backdrop-blur-sm">
              <Users size={13} />
              Database / Roster
            </div>

            <h1 className="mt-4 text-3xl font-black tracking-tight md:text-5xl">
              Deadlock Heroes
            </h1>

            <p className="mt-3 text-xs leading-6 text-slate-200 md:text-sm">
              Filter the playable roster by role, complexity, and base
              stats—then dive into full hero dossiers, regional leaderboards,
              and top 6 builds.
            </p>
          </div>
        </section>

        <HeroesRoster />
      </div>
    </CodexShell>
  );
}
