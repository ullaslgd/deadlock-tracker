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
  Core: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  Intermediate: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  Macro: "border-purple-500/30 bg-purple-500/10 text-purple-300",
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
    <div className="space-y-8">
      {/* Search & Category Filters */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            type="search"
            aria-label="Search guides"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search guides..."
            className="w-full rounded-xl border border-white/10 bg-[#14141a] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500/60"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === category
                  ? "border-purple-400 bg-purple-500/20 text-purple-200"
                  : "border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/25 hover:text-white"
              }`}
            >
              {category === "All" ? `All (${guides.length})` : category}
            </button>
          ))}
        </div>
      </div>

      {/* Guide Card Grid */}
      {filteredGuides.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-[#141419] p-10 text-center text-gray-400">
          No guides matched &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredGuides.map((guide) => (
            <Link
              key={guide.slug}
              href={`/guides/${guide.slug}`}
              className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141419] transition duration-300 hover:-translate-y-1 hover:border-purple-500/60"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                <img
                  src={guide.image}
                  alt={guide.imageAlt}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141419] via-transparent to-black/20" />
                <span
                  className={`absolute left-4 top-4 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-sm ${
                    difficultyStyles[guide.difficulty]
                  }`}
                >
                  {guide.difficulty}
                </span>
              </div>

              <div className="flex flex-1 flex-col justify-between p-6">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold uppercase tracking-[0.2em] text-purple-400">
                      {guide.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-gray-500">
                      <Clock size={12} />
                      {guide.readTime}
                    </span>
                  </div>

                  <h2 className="mt-3 text-xl font-bold text-white transition group-hover:text-purple-200">
                    {guide.title}
                  </h2>

                  <p className="mt-2.5 line-clamp-2 text-sm leading-6 text-gray-400">
                    {guide.summary}
                  </p>
                </div>

                <div className="mt-6 flex items-center gap-2 border-t border-white/5 pt-4 text-sm font-semibold text-purple-300 transition group-hover:text-white">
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
