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
    badgeClass:
      "border-blue-200 bg-blue-50 text-[#2B66F0] dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
    icon: FileText,
  },
  "balance-changes": {
    label: "Balance Changes",
    description: "Hero buffs, nerfs and item adjustments.",
    badgeClass:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
    icon: Scale,
  },
  "recent-updates": {
    label: "Recent Updates",
    description: "New features and announcements.",
    badgeClass:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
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
        className="pt-3 text-xs font-extrabold uppercase tracking-[0.18em] text-[#2B66F0] first:pt-0 dark:text-[#60A5FA]"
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
      className={`flex gap-2.5 text-sm leading-6 ${
        isSubBullet
          ? "pl-5 text-[#64748B] dark:text-slate-400"
          : "text-[#334155] dark:text-slate-300"
      }`}
    >
      <span
        aria-hidden="true"
        className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${
          isSubBullet
            ? "bg-[#94A3B8] dark:bg-slate-500"
            : "bg-[#2B66F0] dark:bg-[#60A5FA]"
        }`}
      />
      <span>
        {hasSubjectPrefix ? (
          <>
            <strong className="font-bold text-[#0F172A] dark:text-white">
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
    <div className="space-y-6">
      {/* Category Selector Cards */}
      <div className="grid gap-5 md:grid-cols-3">
        {(
          Object.entries(categoryMeta) as [
            NewsCategory,
            (typeof categoryMeta)[NewsCategory],
          ][]
        ).map(([key, meta]) => {
          const Icon = meta.icon;
          const isActive = selectedCategory === key;
          const count = items.filter((item) => item.tags.includes(key)).length;

          return (
            <button
              key={key}
              type="button"
              onClick={() => selectCategory(isActive ? "all" : key)}
              className={`group rounded-3xl border p-6 text-left shadow-sm transition ${
                isActive
                  ? "border-[#2B66F0] bg-[#2B66F0] text-white"
                  : "border-[#E2E8F0] bg-white hover:border-[#2B66F0]/50 dark:border-slate-800 dark:bg-[#131A2A]"
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-2xl ${
                    isActive
                      ? "bg-white/20 text-[#FFE11D]"
                      : "bg-[#EFF4FF] text-[#2B66F0] dark:bg-blue-950/60 dark:text-[#60A5FA]"
                  }`}
                >
                  <Icon size={20} />
                </div>
                {status === "ready" && (
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[#F1F5F9] text-[#475569] dark:bg-[#0B0F19] dark:text-slate-300"
                    }`}
                  >
                    {count} updates
                  </span>
                )}
              </div>

              <h2
                className={`mt-4 text-lg font-black ${
                  isActive ? "text-white" : "text-[#0F172A] dark:text-white"
                }`}
              >
                {meta.label}
              </h2>
              <p
                className={`mt-1 text-sm leading-6 ${
                  isActive
                    ? "text-blue-100"
                    : "text-[#64748B] dark:text-slate-400"
                }`}
              >
                {meta.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Pills */}
      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full md:max-w-md">
            <Search
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            />
            <input
              type="search"
              aria-label="Search patch notes and news"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search patch notes, heroes, items..."
              className="w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#2B66F0] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => selectCategory("all")}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                selectedCategory === "all"
                  ? "bg-[#2B66F0] text-white shadow-sm"
                  : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 hover:text-[#0F172A] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              All Updates
            </button>
            {(
              Object.entries(categoryMeta) as [
                NewsCategory,
                (typeof categoryMeta)[NewsCategory],
              ][]
            ).map(([key, meta]) => (
              <button
                key={key}
                type="button"
                onClick={() => selectCategory(key)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  selectedCategory === key
                    ? "bg-[#2B66F0] text-white shadow-sm"
                    : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 hover:text-[#0F172A] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {meta.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p role="status" className="text-xs font-bold text-[#64748B] dark:text-slate-400">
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
          className="inline-flex items-center gap-2 rounded-full bg-[#2B66F0] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#1E54D6]"
        >
          <RefreshCw size={14} />
          Retry loading news
        </button>
      )}

      {status === "loading" && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-40 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]"
            />
          ))}
        </div>
      )}

      {status === "ready" && filteredItems.length > 0 && (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2 xl:items-start">
          {filteredItems.map((item) => {
            const meta = categoryMeta[item.category];
            const isExpanded = Boolean(expandedIds[item.id]);

            return (
              <article
                key={item.id}
                className={`rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition hover:border-[#2B66F0]/50 dark:border-slate-800 dark:bg-[#131A2A] ${
                  isExpanded ? "xl:col-span-2" : ""
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full border px-3 py-0.5 text-xs font-bold ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    <span className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-0.5 text-xs font-semibold text-[#475569] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-300">
                      {item.source === "steam" ? "Steam News" : "Official Forum"}
                    </span>
                  </div>

                  <time
                    dateTime={item.publishedAt}
                    className="text-xs font-bold text-[#64748B] dark:text-slate-400"
                  >
                    {formatDate(item.publishedAt)}
                  </time>
                </div>

                <h3 className="mt-4 text-xl font-black text-[#0F172A] dark:text-white md:text-2xl">
                  {item.title}
                </h3>

                {!isExpanded && (
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#475569] dark:text-slate-300">
                    {item.summary}
                  </p>
                )}

                {isExpanded && item.lines.length > 0 && (
                  <ul className="mt-5 space-y-2 border-t border-[#E2E8F0] pt-5 dark:border-slate-800">
                    {item.lines.map((line, index) =>
                      renderFormattedLine(line, index)
                    )}
                  </ul>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
                  {item.lines.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => toggleExpanded(item.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#2B66F0] transition hover:underline dark:text-[#60A5FA]"
                    >
                      {isExpanded
                        ? "Hide patch notes"
                        : `Read full notes (${item.lines.length})`}
                      <ChevronDown
                        size={15}
                        className={`transition ${isExpanded ? "rotate-180" : ""}`}
                      />
                    </button>
                  ) : (
                    <span className="text-xs text-[#64748B] dark:text-slate-400">
                      Summary only
                    </span>
                  )}

                  <a
                    href={item.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-1.5 text-xs font-bold text-[#334155] transition hover:border-[#2B66F0] hover:text-[#2B66F0] dark:border-slate-700 dark:bg-[#0B0F19] dark:text-slate-200"
                  >
                    Official post
                    <ExternalLink size={13} />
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
