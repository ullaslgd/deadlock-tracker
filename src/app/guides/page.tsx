import type { Metadata } from "next";
import { Compass } from "lucide-react";
import CodexShell from "@/app/components/CodexShell";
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
    <CodexShell activeNav="guides">
      <div className="w-full space-y-6">
        <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0F131D] p-7 text-white shadow-xl lg:p-9">
          <div
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-70"
            style={{ backgroundImage: "url('/images/category-guides.webp')" }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0F19]/95 via-[#0B0F19]/75 to-transparent" />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
                <Compass size={13} className="text-[#FFE11D]" />
                <span>Tactical Field Manual</span>
              </div>

              <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                Player Guides &amp; Playbook
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                Pick a guide below to learn laning fundamentals, movement tech,
                parry mindgames, build adaptation, and Mid-Boss control.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <a
                href="#gameplay-guides"
                className="rounded-full bg-[#FFE11D] px-5 py-2.5 text-sm font-extrabold text-[#111827] shadow-md transition hover:brightness-95"
              >
                Gameplay Guides ({guides.length})
              </a>
              <a
                href="#items-when-to-use"
                className="rounded-full bg-white/15 px-5 py-2.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
              >
                Items Guide · When to Use It
              </a>
            </div>
          </div>
        </section>

        <div id="gameplay-guides" className="scroll-mt-24 space-y-10">
          <GuidesClient guides={guides} />
          <ItemsWhenToUse />
        </div>
      </div>
    </CodexShell>
  );
}
