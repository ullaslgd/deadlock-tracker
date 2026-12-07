"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BookOpen, RefreshCw, Search } from "lucide-react";

type HeroLoreEntry = {
  id: number;
  name: string;
  class_name: string;
  player_selectable: boolean;
  disabled: boolean;
  hero_type?: string;
  tags?: string[];
  description?: {
    lore?: string;
    role?: string;
    playstyle?: string;
  };
  images?: {
    icon_hero_card_webp?: string;
    icon_hero_card?: string;
  };
};

function sanitizeLoreText(rawLore?: string): string[] {
  if (!rawLore) return [];

  const normalized = rawLore
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");

  return normalized
    .split(/\n+/)
    .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function formatLabel(value?: string) {
  if (!value) return "Operative";
  return value
    .replace(/_/g, " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function HeroLoreArchive() {
  const [heroes, setHeroes] = useState<HeroLoreEntry[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState("all");
  const [expandedIds, setExpandedIds] = useState<Record<number, boolean>>({});

  useEffect(() => {
    const controller = new AbortController();

    async function loadHeroes() {
      try {
        const response = await fetch("/api/heroes", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Failed to fetch heroes");
        }

        const data: HeroLoreEntry[] = await response.json();
        const playable = data
          .filter((hero) => hero.player_selectable && !hero.disabled)
          .sort((a, b) => a.name.localeCompare(b.name));

        setHeroes(playable);
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) {
          setStatus("error");
        }
      }
    }

    void loadHeroes();
    return () => controller.abort();
  }, [attempt]);

  const availableTags = useMemo(() => {
    const counts = new Map<string, number>();

    for (const hero of heroes) {
      for (const tag of hero.tags ?? []) {
        counts.set(tag, (counts.get(tag) ?? 0) + 1);
      }
    }

    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .slice(0, 8)
      .map(([tag]) => tag);
  }, [heroes]);

  const filteredHeroes = useMemo(() => {
    const needle = query.trim().toLowerCase();

    return heroes.filter((hero) => {
      const loreParagraphs = sanitizeLoreText(hero.description?.lore);

      if (selectedTag === "with-lore" && loreParagraphs.length === 0) {
        return false;
      }

      if (
        selectedTag !== "all" &&
        selectedTag !== "with-lore" &&
        !(hero.tags ?? []).includes(selectedTag)
      ) {
        return false;
      }

      if (!needle) return true;

      const haystack = [
        hero.name,
        hero.hero_type ?? "",
        ...(hero.tags ?? []),
        ...loreParagraphs,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(needle);
    });
  }, [heroes, query, selectedTag]);

  function toggleExpanded(heroId: number) {
    setExpandedIds((prev) => ({
      ...prev,
      [heroId]: !prev[heroId],
    }));
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-md">
            <Search
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            />
            <input
              type="search"
              aria-label="Search hero lore"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by hero name, faction clue, or keyword..."
              className="w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#2B66F0] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedTag("all")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                selectedTag === "all"
                  ? "bg-[#2B66F0] text-white shadow-sm"
                  : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 hover:text-[#0F172A] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              All Heroes
            </button>
            <button
              type="button"
              onClick={() => setSelectedTag("with-lore")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                selectedTag === "with-lore"
                  ? "bg-[#2B66F0] text-white shadow-sm"
                  : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 hover:text-[#0F172A] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              Recorded Lore Only
            </button>
            {availableTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  selectedTag === tag
                    ? "bg-[#2B66F0] text-white shadow-sm"
                    : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 hover:text-[#0F172A] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p role="status" className="text-xs font-bold text-[#64748B] dark:text-slate-400">
        {status === "loading" && "Loading character dossiers from Deadlock Codex..."}
        {status === "error" && "Character lore dossiers could not be loaded right now."}
        {status === "ready" &&
          (filteredHeroes.length > 0
            ? `Showing ${filteredHeroes.length} of ${heroes.length} playable heroes`
            : "No hero dossiers match your current filter.")}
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
          Retry loading dossiers
        </button>
      )}

      {status === "loading" && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-52 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]"
            />
          ))}
        </div>
      )}

      {status === "ready" && filteredHeroes.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredHeroes.map((hero) => {
            const paragraphs = sanitizeLoreText(hero.description?.lore);
            const fullText = paragraphs.join(" ");
            const isLong = fullText.length > 260 || paragraphs.length > 1;
            const isExpanded = Boolean(expandedIds[hero.id]);
            const portrait =
              hero.images?.icon_hero_card_webp || hero.images?.icon_hero_card;

            return (
              <article
                key={hero.id}
                className="flex flex-col justify-between rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm transition hover:border-[#2B66F0]/50 dark:border-slate-800 dark:bg-[#131A2A]"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F131D] dark:border-slate-700">
                      {portrait ? (
                        <img
                          src={portrait}
                          alt={hero.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-slate-400">
                          <BookOpen size={20} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#2B66F0] dark:text-[#60A5FA]">
                        {formatLabel(hero.hero_type)}
                      </p>
                      <h3 className="mt-1 text-2xl font-black tracking-tight text-[#0F172A] dark:text-white">
                        {hero.name}
                      </h3>
                      {hero.tags && hero.tags.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {hero.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-[11px] font-bold text-[#2B66F0] dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
                    {paragraphs.length > 0 ? (
                      <div className="space-y-3 text-sm leading-6 text-[#475569] dark:text-slate-300">
                        {isExpanded ? (
                          paragraphs.map((paragraph, index) => (
                            <p key={index}>{paragraph}</p>
                          ))
                        ) : (
                          <p>
                            {fullText.length > 260
                              ? `${fullText.slice(0, 257).trimEnd()}...`
                              : paragraphs[0]}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm italic leading-6 text-[#64748B] dark:text-slate-400">
                        Official dossier still sealed by the Baxter Society. Open
                        the hero page to inspect full attributes and item data.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
                  {isLong ? (
                    <button
                      type="button"
                      onClick={() => toggleExpanded(hero.id)}
                      className="text-xs font-extrabold uppercase tracking-wider text-[#2B66F0] transition hover:underline dark:text-[#60A5FA]"
                    >
                      {isExpanded ? "Collapse dossier" : "Read full dossier"}
                    </button>
                  ) : (
                    <span className="text-xs font-semibold text-[#94A3B8] dark:text-slate-500">
                      Dossier #{hero.id}
                    </span>
                  )}

                  <Link
                    href={`/heroes/${hero.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#2B66F0] transition hover:underline dark:text-[#60A5FA]"
                  >
                    Hero profile
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
