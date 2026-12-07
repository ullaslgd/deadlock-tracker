"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search } from "lucide-react";
import type { Guide, GuideCategory } from "./guidesData";

const categories: ("All" | GuideCategory)[] = [
  "All",
  "Laning",
  "Movement",
  "Combat",
  "Builds",
  "Objectives",
];

const difficultyStyles: Record<Guide["difficulty"], string> = {
  Core: "border-emerald-300/60 bg-emerald-500/90 text-white",
  Intermediate: "border-amber-300/60 bg-[#FFE11D] text-[#111827]",
  Macro: "border-blue-300/60 bg-[#2B66F0] text-white",
};

export default function GuidesClient({ guides }: { guides: Guide[] }) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<
    "All" | GuideCategory
  >("All");

  const needle = query.trim().toLowerCase();

  const filteredGuides = guides.filter((guide) => {
    if (selectedCategory !== "All" && guide.category !== selectedCategory) {
      return false;
    }

    if (!needle) return true;

    return `${guide.title} ${guide.category} ${guide.summary}`
      .toLowerCase()
      .includes(needle);
  });

  return (
    <div className="space-y-6">
      {/* Search & Category Filters */}
      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-sm">
            <Search
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            />
            <input
              type="search"
              aria-label="Search guides"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search guides..."
              className="w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#2B66F0] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  selectedCategory === category
                    ? "bg-[#2B66F0] text-white shadow-sm"
                    : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 hover:text-[#0F172A] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {category === "All" ? `All (${guides.length})` : category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Guide Card Grid */}
      {filteredGuides.length === 0 ? (
        <p className="rounded-3xl border border-[#E2E8F0] bg-white p-10 text-center text-sm text-[#64748B] shadow-sm dark:border-slate-800 dark:bg-[#131A2A] dark:text-slate-400">
          No guides matched &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredGuides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-[#2B66F0]/60 hover:shadow-md dark:border-slate-800 dark:bg-[#131A2A]"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0F131D]">
                <img
                  src={guide.image}
                  alt={guide.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/15" />
                <span
                  className={`absolute left-4 top-4 rounded-full border px-3 py-0.5 text-[11px] font-extrabold shadow-sm ${
                    difficultyStyles[guide.difficulty]
                  }`}
                >
                  {guide.difficulty}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold uppercase tracking-[0.18em] text-[#2B66F0] dark:text-[#60A5FA]">
                      {guide.category}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[#64748B] dark:text-slate-400">
                      <Clock size={12} />
                      {guide.readTime}
                    </span>
                  </div>

                  <h2 className="mt-3 text-xl font-black text-[#0F172A] transition group-hover:text-[#2B66F0] dark:text-white dark:group-hover:text-[#60A5FA]">
                    {guide.title}
                  </h2>

                  <p className="mt-2.5 line-clamp-2 text-sm leading-6 text-[#475569] dark:text-slate-300">
                    {guide.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-2 border-t border-[#E2E8F0] pt-4 text-sm font-bold text-[#2B66F0] transition group-hover:translate-x-0.5 dark:border-slate-800 dark:text-[#60A5FA]">
                  <span>Read guide</span>
                  <ArrowRight
                    size={15}
                    className="transition group-hover:translate-x-1"
                  />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
