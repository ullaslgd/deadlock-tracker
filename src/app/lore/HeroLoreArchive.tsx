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
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-md">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            type="search"
            aria-label="Search hero lore"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by hero name, faction clue, or keyword..."
            className="w-full rounded-xl border border-white/10 bg-[#131318] py-3.5 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500/60"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedTag("all")}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedTag === "all"
                ? "border-purple-400 bg-purple-500/20 text-purple-200"
                : "border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/25 hover:text-white"
            }`}
          >
            All Heroes
          </button>
          <button
            type="button"
            onClick={() => setSelectedTag("with-lore")}
            className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
              selectedTag === "with-lore"
                ? "border-purple-400 bg-purple-500/20 text-purple-200"
                : "border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/25 hover:text-white"
            }`}
          >
            Recorded Lore Only
          </button>
          {availableTags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setSelectedTag(tag)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedTag === tag
                  ? "border-purple-400 bg-purple-500/20 text-purple-200"
                  : "border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/25 hover:text-white"
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <p role="status" className="text-sm text-gray-400">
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
          className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-purple-500"
        >
          <RefreshCw size={15} />
          Retry loading dossiers
        </button>
      )}

      {status === "loading" && (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-52 animate-pulse rounded-2xl border border-white/10 bg-[#141419]"
            />
          ))}
        </div>
      )}

      {status === "ready" && filteredHeroes.length > 0 && (
        <div className="grid gap-5 md:grid-cols-2">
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
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#141419] p-6 transition hover:border-purple-500/40"
              >
                <div>
                  <div className="flex items-start gap-4">
                    <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-black">
                      {portrait ? (
                        <img
                          src={portrait}
                          alt={hero.name}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-gray-600">
                          <BookOpen size={20} />
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-purple-400">
                        {formatLabel(hero.hero_type)}
                      </p>
                      <h3 className="mt-1 text-2xl font-black tracking-tight text-white">
                        {hero.name}
                      </h3>
                      {hero.tags && hero.tags.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1.5">
                          {hero.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-purple-500/20 bg-purple-500/10 px-2.5 py-0.5 text-[11px] text-purple-300"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-white/10 pt-4">
                    {paragraphs.length > 0 ? (
                      <div className="space-y-3 text-sm leading-7 text-gray-300">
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
                      <p className="text-sm italic leading-7 text-gray-500">
                        Official dossier still sealed by the Baxter Society. Open
                        the hero page to inspect full attributes and item data.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-4">
                  {isLong ? (
                    <button
                      type="button"
                      onClick={() => toggleExpanded(hero.id)}
                      className="text-xs font-semibold uppercase tracking-wider text-purple-300 transition hover:text-purple-200"
                    >
                      {isExpanded ? "Collapse dossier" : "Read full dossier"}
                    </button>
                  ) : (
                    <span className="text-xs text-gray-600">
                      Dossier #{hero.id}
                    </span>
                  )}

                  <Link
                    href={`/heroes/${hero.id}`}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-300 transition hover:text-white"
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
