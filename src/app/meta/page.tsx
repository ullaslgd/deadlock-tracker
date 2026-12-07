import type { Metadata } from "next";
import Link from "next/link";
import { BarChart3, Swords } from "lucide-react";
import CodexShell from "@/app/components/CodexShell";
import MetaClient from "./MetaClient";

export const metadata: Metadata = {
  title: "Live Meta Tier List & Matchups · Deadlock Codex",
  description:
    "Explore live Deadlock hero win rates, pick rates, tier rankings by skill bracket, hardest counters, and best duo lane partners.",
};

export default function MetaPage() {
  return (
    <CodexShell activeNav="meta">
      <div className="w-full space-y-6">
        <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0F131D] p-7 text-white shadow-xl lg:p-9">
          <div
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-70"
            style={{ backgroundImage: "url('/images/heroes.jpg')" }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0F19]/95 via-[#0B0F19]/75 to-transparent" />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                <BarChart3 size={13} className="text-[#FFE11D]" />
                <span>Live Analytics</span>
              </div>

              <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                Meta Tier List &amp; Hero Counters
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                Real-time Deadlock hero win rates, pick shares, and matchup
                synergies across every competitive badge bracket.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/match-builder"
                className="inline-flex items-center gap-2 rounded-full bg-[#FFE11D] px-5 py-2.5 text-sm font-extrabold text-[#111827] shadow-md transition hover:brightness-95"
              >
                <Swords size={15} />
                Open Counter Builder
              </Link>
            </div>
          </div>
        </section>

        <MetaClient />
      </div>
    </CodexShell>
  );
}
