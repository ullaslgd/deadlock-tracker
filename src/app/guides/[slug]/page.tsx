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
    <main className="min-h-screen bg-[#08080b] text-white">
      <header className="sticky top-0 z-40 flex h-20 items-center justify-between border-b border-white/10 bg-[#08080b]/90 px-6 backdrop-blur-xl md:px-16">
        <Link href="/" className="text-lg font-black tracking-wider">
          DEADLOCK <span className="text-purple-400">CODEX</span>
        </Link>

        <Link
          href="/guides"
          className="inline-flex items-center gap-2 text-sm text-gray-300 transition hover:text-white"
        >
          <ArrowLeft size={16} />
          All Guides
        </Link>
      </header>

      {/* GUIDE HERO */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{ backgroundImage: `url('${guide.image}')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#08080b] via-[#08080b]/85 to-[#08080b]/40" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#08080b] via-transparent to-black/30" />

        <div className="relative z-10 mx-auto max-w-4xl px-6 py-16 md:py-24">
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 font-bold uppercase tracking-[0.2em] text-purple-300">
              {guide.category}
            </span>
            <span className="rounded-full border border-white/15 bg-black/50 px-3 py-1 font-semibold text-gray-200">
              {guide.difficulty}
            </span>
            <span className="inline-flex items-center gap-1.5 text-gray-300">
              <Clock size={13} />
              {guide.readTime} read
            </span>
          </div>

          <h1 className="mt-5 text-3xl font-black leading-tight md:text-5xl">
            {guide.title}
          </h1>

          <p className="mt-4 max-w-2xl text-base leading-8 text-gray-200 md:text-lg">
            {guide.summary}
          </p>
        </div>
      </section>

      {/* GUIDE BODY */}
      <article className="mx-auto max-w-4xl space-y-12 px-6 py-12 md:py-16">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#141419]">
          <img
            src={guide.image}
            alt={guide.imageAlt}
            className="h-64 w-full object-cover md:h-80"
          />
          <p className="border-t border-white/10 p-6 text-base leading-8 text-gray-200">
            {guide.intro}
          </p>
        </div>

        {/* STEP BY STEP */}
        <section className="space-y-5">
          <h2 className="text-2xl font-black text-white">
            Step-by-Step Breakdown
          </h2>

          <ol className="space-y-4">
            {guide.steps.map((step, stepIndex) => (
              <li
                key={step.heading}
                className="rounded-2xl border border-white/10 bg-[#141419] p-6"
              >
                <div className="flex items-start gap-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-purple-400/30 bg-purple-500/15 text-sm font-bold text-purple-300">
                    {stepIndex + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-white">
                      {step.heading}
                    </h3>
                    <p className="mt-2 text-sm leading-7 text-gray-300 md:text-base">
                      {step.detail}
                    </p>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        {/* KEY TAKEAWAY */}
        <section className="flex gap-4 rounded-2xl border border-purple-500/30 bg-purple-950/20 p-6">
          <Lightbulb size={22} className="mt-0.5 shrink-0 text-purple-300" />
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-purple-300">
              Key Takeaway
            </p>
            <p className="mt-2 text-base leading-7 text-purple-100">
              {guide.keyTakeaway}
            </p>
          </div>
        </section>

        {/* COMMON MISTAKES */}
        <section className="rounded-2xl border border-white/10 bg-[#141419] p-6">
          <div className="flex items-center gap-2.5 text-amber-300">
            <AlertTriangle size={18} />
            <h2 className="text-lg font-bold text-white">
              Common Mistakes to Avoid
            </h2>
          </div>

          <ul className="mt-4 space-y-2.5">
            {guide.mistakes.map((mistake) => (
              <li
                key={mistake}
                className="flex gap-2.5 text-sm leading-7 text-gray-300"
              >
                <span
                  aria-hidden="true"
                  className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-300"
                />
                <span>{mistake}</span>
              </li>
            ))}
          </ul>
        </section>

        {guide.links && guide.links.length > 0 && (
          <div className="flex flex-wrap gap-3">
            {guide.links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="inline-flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 px-5 py-3 text-sm font-semibold text-purple-200 transition hover:bg-purple-500/20 hover:text-white"
              >
                {link.label}
                <ArrowRight size={15} />
              </Link>
            ))}
          </div>
        )}

        {/* PREVIOUS / NEXT GUIDE NAVIGATION */}
        <nav
          aria-label="Guide navigation"
          className="grid gap-4 border-t border-white/10 pt-8 sm:grid-cols-2"
        >
          {previousGuide ? (
            <Link
              href={`/guides/${previousGuide.slug}`}
              className="rounded-2xl border border-white/10 bg-[#141419] p-5 transition hover:border-purple-500/50"
            >
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-400">
                <ArrowLeft size={13} />
                Previous guide
              </span>
              <p className="mt-1.5 font-bold text-white">
                {previousGuide.title}
              </p>
            </Link>
          ) : (
            <div />
          )}

          {nextGuide && (
            <Link
              href={`/guides/${nextGuide.slug}`}
              className="rounded-2xl border border-white/10 bg-[#141419] p-5 text-right transition hover:border-purple-500/50"
            >
              <span className="inline-flex items-center justify-end gap-1.5 text-xs font-semibold text-gray-400">
                Next guide
                <ArrowRight size={13} />
              </span>
              <p className="mt-1.5 font-bold text-white">{nextGuide.title}</p>
            </Link>
          )}
        </nav>
      </article>
    </main>
  );
}
