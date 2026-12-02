"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ChevronDown,
  Clock,
  ExternalLink,
  FileText,
  RefreshCw,
  Scale,
  Search,
} from "lucide-react";
import type { NewsCategory, NewsItem } from "@/app/api/news/route";

type FilterCategory = "all" | NewsCategory;

const categoryMeta: Record<
  NewsCategory,
  {
    label: string;
    description: string;
    badgeClass: string;
    icon: typeof FileText;
  }
> = {
  "patch-notes": {
    label: "Patch Notes",
    description: "Official game updates and patch details.",
    badgeClass: "border-purple-500/30 bg-purple-500/15 text-purple-300",
    icon: FileText,
  },
  "balance-changes": {
    label: "Balance Changes",
    description: "Hero buffs, nerfs and item adjustments.",
    badgeClass: "border-amber-500/30 bg-amber-500/15 text-amber-300",
    icon: Scale,
  },
  "recent-updates": {
    label: "Recent Updates",
    description: "New features and announcements.",
    badgeClass: "border-sky-500/30 bg-sky-500/15 text-sky-300",
    icon: Clock,
  },
};

function isValidCategory(value: string | null): value is FilterCategory {
  return (
    value === "all" ||
    value === "patch-notes" ||
    value === "balance-changes" ||
    value === "recent-updates"
  );
}

function formatDate(isoDate: string): string {
  if (!isoDate) return "Recent";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return "Recent";
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function renderFormattedLine(line: string, index: number) {
  const isSectionHeader = /^\[.+\]$/.test(line);
  if (isSectionHeader) {
    return (
      <li
        key={index}
        className="pt-3 text-xs font-bold uppercase tracking-[0.2em] text-purple-300 first:pt-0"
      >
        {line.replace(/^\[|\]$/g, "").trim()}
      </li>
    );
  }

  const isSubBullet = line.startsWith("--");
  const cleanLine = line.replace(/^--?\s*/, "");
  const colonIndex = cleanLine.indexOf(":");
  const hasSubjectPrefix =
    colonIndex > 0 && colonIndex < 32 && !cleanLine.slice(0, colonIndex).includes("http");

  return (
    <li
      key={index}
      className={`flex gap-2.5 text-sm leading-7 text-gray-300 ${
        isSubBullet ? "pl-5 text-gray-400" : ""
      }`}
    >
      <span
        aria-hidden="true"
        className={`mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full ${
          isSubBullet ? "bg-gray-500" : "bg-purple-400"
        }`}
      />
      <span>
        {hasSubjectPrefix ? (
          <>
            <strong className="font-semibold text-white">
              {cleanLine.slice(0, colonIndex + 1)}
            </strong>
            {cleanLine.slice(colonIndex + 1)}
          </>
        ) : (
          cleanLine
        )}
      </span>
    </li>
  );
}

export default function NewsFeed() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");

  const [items, setItems] = useState<NewsItem[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [categoryOverride, setCategoryOverride] = useState<{
    param: string | null;
    value: FilterCategory;
  } | null>(null);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const selectedCategory: FilterCategory =
    categoryOverride && categoryOverride.param === categoryParam
      ? categoryOverride.value
      : isValidCategory(categoryParam)
        ? categoryParam
        : "all";

  function selectCategory(next: FilterCategory) {
    setCategoryOverride({ param: categoryParam, value: next });
  }

  useEffect(() => {
    const controller = new AbortController();

    async function loadNews() {
      try {
        const response = await fetch("/api/news", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to fetch news");
        }

        const data: NewsItem[] = await response.json();
        setItems(data);
        if (data[0]) {
          setExpandedIds({ [data[0].id]: true });
        }
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      }
    }

    void loadNews();
    return () => controller.abort();
  }, [attempt]);

  const needle = query.trim().toLowerCase();
  const filteredItems = items.filter((item) => {
    if (selectedCategory !== "all" && !item.tags.includes(selectedCategory)) {
      return false;
    }

    if (!needle) return true;

    return `${item.title} ${item.lines.join(" ")}`
      .toLowerCase()
      .includes(needle);
  });

  function toggleExpanded(id: string) {
    setExpandedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  }

  return (
    <div className="space-y-10">
      {/* Category Selector Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {(Object.entries(categoryMeta) as [
          NewsCategory,
          (typeof categoryMeta)[NewsCategory],
        ][]).map(([key, meta]) => {
          const Icon = meta.icon;
          const isActive = selectedCategory === key;
          const count = items.filter((item) => item.tags.includes(key)).length;

          return (
            <button
              key={key}
              type="button"
              onClick={() =>
                selectCategory(isActive ? "all" : key)
              }
              className={`group rounded-2xl border p-6 text-left transition ${
                isActive
                  ? "border-purple-400 bg-purple-950/25"
                  : "border-white/10 bg-[#141419] hover:border-purple-500/45"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400">
                  <Icon size={20} />
                </div>
                {status === "ready" && (
                  <span className="text-xs font-semibold text-gray-500">
                    {count} updates
                  </span>
                )}
              </div>

              <h2 className="mt-4 text-lg font-bold text-white">{meta.label}</h2>
              <p className="mt-1.5 text-sm leading-6 text-gray-400">
                {meta.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Pills */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-md">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            type="search"
            aria-label="Search patch notes and news"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search patch notes, heroes, items..."
            className="w-full rounded-xl border border-white/10 bg-[#131318] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500/60"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => selectCategory("all")}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
              selectedCategory === "all"
                ? "border-purple-400 bg-purple-500/20 text-purple-200"
                : "border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/25 hover:text-white"
            }`}
          >
            All Updates
          </button>
          {(Object.entries(categoryMeta) as [
            NewsCategory,
            (typeof categoryMeta)[NewsCategory],
          ][]).map(([key, meta]) => (
            <button
              key={key}
              type="button"
              onClick={() => selectCategory(key)}
              className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === key
                  ? "border-purple-400 bg-purple-500/20 text-purple-200"
                  : "border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/25 hover:text-white"
              }`}
            >
              {meta.label}
            </button>
          ))}
        </div>
      </div>

      <p role="status" className="text-sm text-gray-400">
        {status === "loading" && "Loading latest Deadlock updates..."}
        {status === "error" && "Unable to load Deadlock news right now."}
        {status === "ready" &&
          (filteredItems.length > 0
            ? `Showing ${filteredItems.length} of ${items.length} updates`
            : "No updates match your search.")}
      </p>

      {status === "error" && (
        <button
          type="button"
          onClick={() => {
            setStatus("loading");
            setAttempt((prev) => prev + 1);
          }}
          className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-500"
        >
          <RefreshCw size={15} />
          Retry loading news
        </button>
      )}

      {status === "loading" && (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-2xl border border-white/10 bg-[#141419]"
            />
          ))}
        </div>
      )}

      {status === "ready" && filteredItems.length > 0 && (
        <div className="space-y-4">
          {filteredItems.map((item) => {
            const meta = categoryMeta[item.category];
            const isExpanded = Boolean(expandedIds[item.id]);

            return (
              <article
                key={item.id}
                className="rounded-2xl border border-white/10 bg-[#141419] p-6 transition hover:border-purple-500/40"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-0.5 text-xs text-gray-400">
                      {item.source === "steam" ? "Steam News" : "Official Forum"}
                    </span>
                  </div>

                  <time
                    dateTime={item.publishedAt}
                    className="text-xs font-medium text-gray-400"
                  >
                    {formatDate(item.publishedAt)}
                  </time>
                </div>

                <h3 className="mt-4 text-xl font-black text-white md:text-2xl">
                  {item.title}
                </h3>

                {!isExpanded && (
                  <p className="mt-3 line-clamp-2 text-sm leading-7 text-gray-300">
                    {item.summary}
                  </p>
                )}

                {isExpanded && item.lines.length > 0 && (
                  <ul className="mt-5 space-y-2 border-t border-white/10 pt-5">
                    {item.lines.map((line, index) =>
                      renderFormattedLine(line, index)
                    )}
                  </ul>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-white/5 pt-4">
                  {item.lines.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => toggleExpanded(item.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-purple-300 transition hover:text-purple-200"
                    >
                      {isExpanded ? "Hide patch notes" : `Read full notes (${item.lines.length})`}
                      <ChevronDown
                        size={15}
                        className={`transition ${isExpanded ? "rotate-180" : ""}`}
                      />
                    </button>
                  ) : (
                    <span className="text-xs text-gray-500">
                      Summary only
                    </span>
                  )}

                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-gray-300 transition hover:text-purple-300"
                  >
                    Official post
                    <ExternalLink size={14} />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
