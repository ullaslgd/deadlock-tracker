"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Package, Search, Sparkles, Swords } from "lucide-react";
import { itemGuides } from "./guides";

const slots = {
  weapon: {
    label: "Weapon",
    color: "text-amber-600 dark:text-amber-300",
    pill: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
  },
  vitality: {
    label: "Vitality",
    color: "text-emerald-600 dark:text-emerald-300",
    pill: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  spirit: {
    label: "Spirit",
    color: "text-[#2B66F0] dark:text-[#60A5FA]",
    pill: "border-blue-200 bg-blue-50 text-[#2B66F0] dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
  },
};

type Item = {
  id: number;
  name: string;
  type: string;
  disabled?: boolean;
  shopable?: boolean;
  item_slot_type: keyof typeof slots;
  item_tier: number;
  cost: number;
  shop_image_webp?: string;
  image_webp?: string;
  description?: { desc?: string };
  is_active_item?: boolean;
  properties?: Record<string, { label?: string; value?: string; postfix?: string }>;
  tooltip_sections?: {
    section_attributes?: {
      loc_string?: string;
      properties?: string[];
      elevated_properties?: string[];
      important_properties?: string[];
    }[];
  }[];
};

function ItemDetails({ item }: { item: Item }) {
  const attributes =
    item.tooltip_sections?.flatMap((section) => section.section_attributes ?? []) ?? [];
  const descriptions = [
    ...new Set(
      [item.description?.desc, ...attributes.map((a) => a.loc_string)]
        .filter((s): s is string => Boolean(s))
        .map((s) =>
          s
            .replace(/<br\s*\/?\s*>/gi, " ")
            .replace(/<[^>]*>/g, "")
            .replace(/\s+/g, " ")
            .trim()
        )
    ),
  ];
  const keys = [
    ...new Set(
      attributes.flatMap((a) => [
        ...(a.elevated_properties ?? []),
        ...(a.important_properties ?? []),
        ...(a.properties ?? []),
      ])
    ),
  ];

  return (
    <>
      <div className={`border-b border-[#E2E8F0] pb-2.5 dark:border-slate-700 ${slots[item.item_slot_type].color}`}>
        <strong className="text-lg font-black">{item.name}</strong>
        <p className="text-xs font-semibold">
          {item.is_active_item ? "Active" : "Passive"} ·{" "}
          {item.cost.toLocaleString("en-US")} souls
        </p>
      </div>
      {descriptions.map((s) => (
        <p key={s} className="mt-3 text-xs leading-relaxed text-[#334155] dark:text-slate-200">
          {s}
        </p>
      ))}
      <dl className="mt-3 space-y-1 text-xs">
        {keys.map((key) => {
          const stat = item.properties?.[key];
          if (!stat?.label || stat.value == null) return null;
          const value = String(stat.value);
          return (
            <div key={key} className="flex justify-between gap-2">
              <dt className="text-[#64748B] dark:text-slate-400">{stat.label}</dt>
              <dd className="font-bold text-[#0F172A] dark:text-white">
                {value}
                {stat.postfix && !value.endsWith(stat.postfix) ? stat.postfix : ""}
              </dd>
            </div>
          );
        })}
      </dl>
      <h3 className="mt-4 border-t border-[#E2E8F0] pt-3 text-xs font-extrabold uppercase tracking-wider text-[#2B66F0] dark:border-slate-700 dark:text-[#60A5FA]">
        When to use it
      </h3>
      <p className="mt-1 text-xs leading-relaxed text-[#475569] dark:text-slate-300">
        {itemGuides.get(item.name) ??
          "Compare its effect with the problem you faced in your last fight before spending the souls."}
      </p>
    </>
  );
}

export default function ItemsClient() {
  const [items, setItems] = useState<Item[]>([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [card, setCard] = useState<{ id: number; above: boolean; height: number } | null>(
    null
  );

  function show(item: Item, anchor: HTMLElement) {
    const rect = anchor.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    const above = below < 340 && rect.top > below;
    setCard({ id: item.id, above, height: Math.max(80, (above ? rect.top : below) - 12) });
  }

  useEffect(() => {
    function outside(event: PointerEvent) {
      if (!(event.target instanceof Element && event.target.closest("[data-item-card]"))) {
        setCard(null);
      }
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setCard(null);
    }
    function close() {
      setCard(null);
    }
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", close);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", close);
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/items", { signal: controller.signal });
        if (!response.ok) throw new Error("Catalog unavailable");
        const data: Item[] = await response.json();
        const upgrades = data.filter(
          (item) =>
            item.type === "upgrade" &&
            !item.disabled &&
            item.shopable !== false &&
            item.cost > 0 &&
            Object.hasOwn(slots, item.item_slot_type)
        );
        upgrades.sort((a, b) => a.cost - b.cost || a.name.localeCompare(b.name));
        setItems(upgrades);
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) setStatus("error");
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  const matches = items.filter(
    (item) =>
      (category === "all" || item.item_slot_type === category) &&
      item.name.toLowerCase().includes(query.trim().toLowerCase())
  );

  return (
    <div className="w-full space-y-6">
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-[#0F131D] p-7 text-white shadow-xl lg:p-9">
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-70"
          style={{ backgroundImage: "url('/images/category-builds.webp')" }}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B0F19]/95 via-[#0B0F19]/75 to-transparent" />

        <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold backdrop-blur-sm">
              <Package size={13} className="text-[#FFE11D]" />
              <span>Curiosity Shop</span>
            </div>

            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
              Items &amp; Upgrade Catalog
            </h1>

            <p className="mt-3 text-sm leading-relaxed text-slate-200 sm:text-base">
              Browse every shop upgrade by Weapon, Vitality, or Spirit slot and
              soul cost. Hover or click any item to inspect full stats and
              situational buying advice.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/builds"
              className="inline-flex items-center gap-2 rounded-full bg-[#FFE11D] px-5 py-2.5 text-sm font-extrabold text-[#111827] shadow-md transition hover:brightness-95"
            >
              <Swords size={15} />
              View Hero Builds
            </Link>
            <Link
              href="/match-builder"
              className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-2.5 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/25"
            >
              <Sparkles size={15} />
              Counter Build
            </Link>
          </div>
        </div>
      </section>

      {/* FILTER TOOLBAR */}
      <section className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1 lg:max-w-md">
            <Search
              size={16}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            />
            <input
              type="search"
              aria-label="Search items"
              placeholder="Search items..."
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              className="w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#2B66F0] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-white dark:placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                category === "all"
                  ? "bg-[#2B66F0] text-white shadow-sm"
                  : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 hover:text-[#0F172A] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:text-white"
              }`}
            >
              All Categories
            </button>
            {Object.entries(slots).map(([key, slot]) => (
              <button
                key={key}
                type="button"
                onClick={() => setCategory(key)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  category === key
                    ? "bg-[#2B66F0] text-white shadow-sm"
                    : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 hover:text-[#0F172A] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {slot.label}
              </button>
            ))}
            <span
              role="status"
              className="ml-auto rounded-full bg-[#F1F5F9] px-3 py-1.5 text-xs font-bold text-[#475569] dark:bg-[#0B0F19] dark:text-slate-300"
            >
              {status === "loading" && "Loading items…"}
              {status === "error" && "Catalog unavailable"}
              {status === "ready" &&
                (matches.length ? `${matches.length} items` : "No items found")}
            </span>
          </div>
        </div>

        {status === "error" && (
          <div className="mt-4 flex items-center justify-between rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-200">
            <span>The item catalog could not be loaded.</span>
            <button
              type="button"
              className="rounded-full bg-[#2B66F0] px-4 py-1.5 font-bold text-white"
              onClick={() => {
                setStatus("loading");
                setAttempt(attempt + 1);
              }}
            >
              Try again
            </button>
          </div>
        )}
      </section>

      {/* ITEM GRID */}
      {status === "loading" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <div
              key={i}
              className="h-24 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]"
            />
          ))}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {matches.map((item) => {
            const slot = slots[item.item_slot_type];
            const image = item.shop_image_webp || item.image_webp;
            return (
              <li
                key={item.id}
                data-item-card
                className="relative"
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") show(item, e.currentTarget);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === "mouse") setCard(null);
                }}
                onBlur={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget)) setCard(null);
                }}
              >
                <button
                  type="button"
                  aria-expanded={card?.id === item.id}
                  aria-describedby={card?.id === item.id ? `details-${item.id}` : undefined}
                  onFocus={(e) => show(item, e.currentTarget)}
                  onClick={(e) => show(item, e.currentTarget)}
                  className="flex h-full w-full items-center gap-4 rounded-3xl border border-[#E2E8F0] bg-white p-4 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-[#2B66F0]/60 focus-visible:outline-[#2B66F0] dark:border-slate-800 dark:bg-[#131A2A]"
                >
                  {image && (
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#E2E8F0] bg-[#0F131D] p-1.5 dark:border-slate-700">
                      <img
                        src={image}
                        alt=""
                        loading="lazy"
                        width={64}
                        height={64}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-extrabold ${slot.pill}`}
                    >
                      {slot.label} · Tier {item.item_tier}
                    </span>
                    <strong className="mt-1.5 block truncate text-base font-black text-[#0F172A] dark:text-white">
                      {item.name}
                    </strong>
                    <span className="text-xs font-bold text-[#64748B] dark:text-slate-400">
                      {item.cost.toLocaleString("en-US")} souls
                    </span>
                  </div>
                </button>
                {card?.id === item.id && (
                  <div
                    role="tooltip"
                    id={`details-${item.id}`}
                    tabIndex={0}
                    style={{ maxHeight: card.height }}
                    className={`absolute inset-x-0 z-30 overflow-auto overscroll-contain rounded-3xl border border-[#CBD5E1] bg-white p-5 shadow-2xl dark:border-slate-700 dark:bg-[#131A2A] ${
                      card.above ? "bottom-full mb-2" : "top-full mt-2"
                    }`}
                  >
                    <ItemDetails item={item} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
