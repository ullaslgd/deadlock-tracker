import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Map as MapIcon } from "lucide-react";
import CodexShell from "@/app/components/CodexShell";
import MapClient from "./MapClient";

export const metadata: Metadata = {
  title: "Cursed Apple Map & Camp Timers · Deadlock Codex",
  description:
    "Interactive Deadlock tactical map showing Soul Urn routes, Sinner's Sacrifice spawns, Neutral Camps, Subway Teleporters, Bridge Buffs, and Mid-Boss timers.",
};

export default function MapPage() {
  return (
    <CodexShell activeNav="map">
      <div className="w-full space-y-6">
        <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0F131D] p-7 text-white shadow-xl lg:p-9">
          <div
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-70"
            style={{ backgroundImage: "url('/images/guide-objectives.jpg')" }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0F19]/95 via-[#0B0F19]/75 to-transparent" />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                <MapIcon size={13} className="text-[#FFE11D]" />
                <span>Macro &amp; Jungle Reference</span>
              </div>

              <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                Cursed Apple Map &amp; Timers
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                Click any camp, teleporter, Soul Urn, Sinner&apos;s Sacrifice, or
                Bridge Buff to inspect spawn intervals, rewards, and pro macro
                rotations.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/guides"
                className="inline-flex items-center gap-2 rounded-full bg-[#FFE11D] px-5 py-2.5 text-sm font-extrabold text-[#111827] shadow-md transition hover:brightness-95"
              >
                <BookOpen size={15} />
                Read Macro Guides
              </Link>
            </div>
          </div>
        </section>

        <MapClient />
      </div>
    </CodexShell>
  );
}
