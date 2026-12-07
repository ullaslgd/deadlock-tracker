import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Clock,
  Lightbulb,
} from "lucide-react";
import CodexShell from "@/app/components/CodexShell";
import { getGuideBySlug, guides } from "../guidesData";

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);

  if (!guide) {
    return { title: "Guide Not Found · Deadlock Codex" };
  }

  return {
    title: `${guide.title} · Deadlock Codex`,
    description: guide.summary,
  };
}

export default async function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = guides.findIndex((entry) => entry.slug === slug);

  if (index === -1) {
    notFound();
  }

  const guide = guides[index];
  const previousGuide = index > 0 ? guides[index - 1] : null;
  const nextGuide = index < guides.length - 1 ? guides[index + 1] : null;

  return (
    <CodexShell activeNav="guides">
      <div className="w-full space-y-6">
        {/* TOP HERO BANNER */}
        <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0F131D] p-7 text-white shadow-xl lg:p-9">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-70"
            style={{ backgroundImage: `url('${guide.image}')` }}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0F19]/95 via-[#0B0F19]/75 to-transparent" />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-full bg-[#2B66F0] px-3 py-1 text-white">
                  {guide.category}
                </span>
                <span className="rounded-full bg-[#FFE11D] px-3 py-1 font-extrabold text-[#111827]">
                  {guide.difficulty}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-slate-200 backdrop-blur-sm">
                  <Clock size={13} />
                  {guide.readTime} read
                </span>
              </div>

              <h1 className="mt-4 text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">
                {guide.title}
              </h1>

              <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
                {guide.summary}
              </p>
            </div>

            <Link
              href="/guides"
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-white/15 px-5 py-2.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/25 lg:self-end"
            >
              <ArrowLeft size={15} />
              All Guides
            </Link>
          </div>
        </section>

        {/* BALANCED 2-COLUMN BENTO BODY */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.55fr_1fr] xl:items-start">
          {/* LEFT: INTRO + STEP-BY-STEP + PREV/NEXT */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
              <p className="text-base leading-8 text-[#334155] dark:text-slate-200">
                {guide.intro}
              </p>
            </div>

            <section className="space-y-4">
              <h2 className="text-xl font-black text-[#0F172A] dark:text-white">
                Step-by-Step Breakdown
              </h2>

              <ol className="space-y-4">
                {guide.steps.map((step, stepIndex) => (
                  <li
                    key={step.heading}
                    className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]"
                  >
                    <div className="flex items-start gap-4">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2B66F0] text-sm font-black text-white shadow-sm">
                        {stepIndex + 1}
                      </span>
                      <div>
                        <h3 className="text-lg font-black text-[#0F172A] dark:text-white">
                          {step.heading}
                        </h3>
                        <p className="mt-2 text-sm leading-7 text-[#475569] dark:text-slate-300 md:text-base">
                          {step.detail}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {/* PREVIOUS / NEXT GUIDE NAVIGATION */}
            <nav
              aria-label="Guide navigation"
              className="grid gap-4 sm:grid-cols-2"
            >
              {previousGuide ? (
                <Link
                  href={`/guides/${previousGuide.slug}`}
                  className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm transition hover:border-[#2B66F0]/60 dark:border-slate-800 dark:bg-[#131A2A]"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#64748B] dark:text-slate-400">
                    <ArrowLeft size={13} />
                    Previous guide
                  </span>
                  <p className="mt-1.5 font-black text-[#0F172A] dark:text-white">
                    {previousGuide.title}
                  </p>
                </Link>
              ) : (
                <div className="hidden sm:block" />
              )}

              {nextGuide && (
                <Link
                  href={`/guides/${nextGuide.slug}`}
                  className="rounded-3xl border border-[#E2E8F0] bg-white p-5 text-right shadow-sm transition hover:border-[#2B66F0]/60 dark:border-slate-800 dark:bg-[#131A2A]"
                >
                  <span className="inline-flex items-center justify-end gap-1.5 text-xs font-bold text-[#64748B] dark:text-slate-400">
                    Next guide
                    <ArrowRight size={13} />
                  </span>
                  <p className="mt-1.5 font-black text-[#0F172A] dark:text-white">
                    {nextGuide.title}
                  </p>
                </Link>
              )}
            </nav>
          </div>

          {/* RIGHT SIDEBAR: KEY TAKEAWAY + MISTAKES + LINKS */}
          <aside className="space-y-6">
            <div className="overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
              <img
                src={guide.image}
                alt={guide.imageAlt}
                className="h-52 w-full object-cover"
              />
            </div>

            <section className="flex gap-4 rounded-3xl border border-blue-200 bg-[#EFF4FF] p-6 shadow-sm dark:border-blue-900/60 dark:bg-blue-950/30">
              <Lightbulb
                size={22}
                className="mt-0.5 shrink-0 text-[#2B66F0] dark:text-[#60A5FA]"
              />
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-[#2B66F0] dark:text-[#60A5FA]">
                  Key Takeaway
                </p>
                <p className="mt-2 text-sm font-medium leading-7 text-[#0F172A] dark:text-slate-100">
                  {guide.keyTakeaway}
                </p>
              </div>
            </section>

            <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
              <div className="flex items-center gap-2.5 text-amber-600 dark:text-amber-300">
                <AlertTriangle size={18} />
                <h2 className="text-lg font-black text-[#0F172A] dark:text-white">
                  Common Mistakes to Avoid
                </h2>
              </div>

              <ul className="mt-4 space-y-2.5">
                {guide.mistakes.map((mistake) => (
                  <li
                    key={mistake}
                    className="flex gap-2.5 text-sm leading-6 text-[#475569] dark:text-slate-300"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500 dark:bg-amber-300"
                    />
                    <span>{mistake}</span>
                  </li>
                ))}
              </ul>
            </section>

            {guide.links && guide.links.length > 0 && (
              <div className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
                <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.18em] text-[#64748B] dark:text-slate-400">
                  Related Tools &amp; Pages
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {guide.links.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="inline-flex items-center gap-2 rounded-full bg-[#2B66F0] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1E54D6]"
                    >
                      {link.label}
                      <ArrowRight size={14} />
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </div>
    </CodexShell>
  );
}
