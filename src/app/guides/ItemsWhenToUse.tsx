"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, ShieldAlert } from "lucide-react";
import { itemGuides } from "@/app/items/guides";

type SlotType = "weapon" | "vitality" | "spirit";

type ApiItem = {
  id: number;
  name: string;
  type?: string;
  disabled?: boolean;
  shopable?: boolean;
  cost: number;
  item_tier?: number;
  item_slot_type?: SlotType;
  shop_image_webp?: string;
  image_webp?: string;
};

const slotMeta: Record<
  SlotType,
  { label: string; badgeClass: string }
> = {
  weapon: {
    label: "Weapon",
    badgeClass:
      "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-500/30 dark:bg-amber-500/15 dark:text-amber-300",
  },
  vitality: {
    label: "Vitality",
    badgeClass:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300",
  },
  spirit: {
    label: "Spirit",
    badgeClass:
      "border-blue-200 bg-blue-50 text-[#2B66F0] dark:border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300",
  },
};

const groupedTips = (() => {
  const groups = new Map<string, string[]>();
  for (const [itemName, tip] of itemGuides.entries()) {
    const existing = groups.get(tip);
    if (existing) {
      existing.push(itemName);
    } else {
      groups.set(tip, [itemName]);
    }
  }
  return [...groups.entries()].map(([tip, names]) => ({ tip, names }));
})();

export default function ItemsWhenToUse() {
  const [query, setQuery] = useState("");
  const [slotFilter, setSlotFilter] = useState<"all" | SlotType>("all");
  const [catalog, setCatalog] = useState<Record<string, ApiItem>>({});

  useEffect(() => {
    const controller = new AbortController();

    async function loadItems() {
      try {
        const response = await fetch("/api/items", {
          signal: controller.signal,
        });
        if (!response.ok) return;
        const data: ApiItem[] = await response.json();
        const byName: Record<string, ApiItem> = {};
        for (const item of data) {
          if (item.name && !item.disabled && !byName[item.name]) {
            byName[item.name] = item;
          }
        }
        setCatalog(byName);
      } catch {
        // Tips still render cleanly if item icons fail to load.
      }
    }

    void loadItems();
    return () => controller.abort();
  }, []);

  const needle = query.trim().toLowerCase();

  const filteredTips = groupedTips.filter(({ tip, names }) => {
    if (slotFilter !== "all") {
      const matchesSlot = names.some(
        (name) => catalog[name]?.item_slot_type === slotFilter
      );
      if (!matchesSlot) return false;
    }

    if (!needle) return true;

    return `${names.join(" ")} ${tip}`.toLowerCase().includes(needle);
  });

  return (
    <section
      id="items-when-to-use"
      className="scroll-mt-24 space-y-6 rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A] md:p-8"
    >
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2 text-[#2B66F0] dark:text-[#60A5FA]">
            <ShieldAlert size={18} />
            <p className="text-xs font-extrabold uppercase tracking-[0.25em]">
              Items Guide
            </p>
          </div>
          <h2 className="mt-2 text-2xl font-black text-[#0F172A] dark:text-white md:text-3xl">
            When to Use Each Item
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-[#475569] dark:text-slate-300">
            Practical buying triggers for shop upgrades—match the problem you
            faced in your last fight to the right item.
          </p>
        </div>

        <Link
          href="/items"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#2B66F0] px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-[#1E54D6]"
        >
          Open full item shop
          <ArrowRight size={14} />
        </Link>
      </div>

      {/* Search & Slot Filter */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search
            size={16}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[#94A3B8]"
          />
          <input
            type="search"
            aria-label="Search item usage guides"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search item or problem (e.g. healing, parry, stun)..."
            className="w-full rounded-full border border-[#E2E8F0] bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-[#0F172A] outline-none transition placeholder:text-[#94A3B8] focus:border-[#2B66F0] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-white dark:placeholder:text-slate-500"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSlotFilter("all")}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              slotFilter === "all"
                ? "bg-[#2B66F0] text-white shadow-sm"
                : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 hover:text-[#0F172A] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:text-white"
            }`}
          >
            All Items ({groupedTips.length})
          </button>
          {(Object.entries(slotMeta) as [SlotType, (typeof slotMeta)[SlotType]][]).map(
            ([slot, meta]) => (
              <button
                key={slot}
                type="button"
                onClick={() => setSlotFilter(slot)}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  slotFilter === slot
                    ? "bg-[#2B66F0] text-white shadow-sm"
                    : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#2B66F0]/40 hover:text-[#0F172A] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-300 dark:hover:text-white"
                }`}
              >
                {meta.label}
              </button>
            )
          )}
        </div>
      </div>

      {filteredTips.length === 0 ? (
        <p className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-10 text-center text-sm text-[#64748B] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-400">
          No item guides matched your filter.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filteredTips.map(({ tip, names }) => (
            <article
              key={tip}
              className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 transition hover:border-[#2B66F0]/50 dark:border-slate-800 dark:bg-[#0B0F19]"
            >
              <div>
                <div className="flex flex-wrap gap-2">
                  {names.map((name) => {
                    const item = catalog[name];
                    const icon = item?.shop_image_webp || item?.image_webp;
                    const badgeClass =
                      (item?.item_slot_type &&
                        slotMeta[item.item_slot_type].badgeClass) ||
                      "border-[#E2E8F0] bg-white text-[#334155] dark:border-slate-700 dark:bg-[#131A2A] dark:text-slate-200";

                    return (
                      <span
                        key={name}
                        className={`inline-flex items-center gap-2 rounded-xl border px-2.5 py-1.5 text-xs font-bold ${badgeClass}`}
                      >
                        {icon && (
                          <img
                            src={icon}
                            alt=""
                            loading="lazy"
                            width={20}
                            height={20}
                            className="h-5 w-5 rounded bg-[#0F131D] object-contain"
                          />
                        )}
                        <span>{name}</span>
                      </span>
                    );
                  })}
                </div>

                <p className="mt-4 text-sm leading-6 text-[#334155] dark:text-slate-300">
                  {tip}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
