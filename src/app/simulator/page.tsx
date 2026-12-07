import type { Metadata } from "next";
import Link from "next/link";
import { Calculator, Trophy } from "lucide-react";
import CodexShell from "@/app/components/CodexShell";
import SimulatorClient from "./SimulatorClient";

export const metadata: Metadata = {
  title: "Build DPS & Tankiness Simulator · Deadlock Codex",
  description:
    "Test Deadlock hero builds, calculate weapon burst DPS, sustained reload DPS, Bullet and Spirit Effective HP, and compare two loadouts side-by-side.",
};

export default function SimulatorPage() {
  return (
    <CodexShell activeNav="simulator">
      <div className="w-full space-y-6">
        <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0F131D] p-7 text-white shadow-xl lg:p-9">
          <div
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-70"
            style={{ backgroundImage: "url('/images/category-items.webp')" }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0F19]/95 via-[#0B0F19]/75 to-transparent" />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                <Calculator size={13} className="text-[#FFE11D]" />
                <span>Loadout Sandbox</span>
              </div>

              <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                DPS &amp; Tankiness Simulator
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                Pick any hero, tune boon level, slot up to 12 items, and compare
                Burst DPS, Sustained DPS, Effective HP, and soul efficiency side by
                side.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/builds"
                className="inline-flex items-center gap-2 rounded-full bg-[#FFE11D] px-5 py-2.5 text-sm font-extrabold text-[#111827] shadow-md transition hover:brightness-95"
              >
                <Trophy size={15} />
                Browse Community Builds
              </Link>
            </div>
          </div>
        </section>

        <SimulatorClient />
      </div>
    </CodexShell>
  );
}
