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
    badgeClass: "border-amber-500/30 bg-amber-500/10 text-amber-300",
  },
  vitality: {
    label: "Vitality",
    badgeClass: "border-lime-500/30 bg-lime-500/10 text-lime-300",
  },
  spirit: {
    label: "Spirit",
    badgeClass: "border-purple-500/30 bg-purple-500/10 text-purple-300",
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
      className="scroll-mt-24 space-y-8 border-t border-white/10 pt-14"
    >
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="flex items-center gap-2 text-purple-400">
            <ShieldAlert size={18} />
            <p className="text-xs font-bold uppercase tracking-[0.3em]">
              Items Guide
            </p>
          </div>
          <h2 className="mt-2 text-3xl font-black text-white md:text-4xl">
            When to Use Each Item
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-7 text-gray-400">
            Practical buying triggers for shop upgrades—match the problem you
            faced in your last fight to the right item.
          </p>
        </div>

        <Link
          href="/items"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-purple-300 transition hover:text-white"
        >
          Open full item shop
          <ArrowRight size={15} />
        </Link>
      </div>

      {/* Search & Slot Filter */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="relative w-full md:max-w-sm">
          <Search
            size={18}
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
          />
          <input
            type="search"
            aria-label="Search item usage guides"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search item or problem (e.g. healing, parry, stun)..."
            className="w-full rounded-xl border border-white/10 bg-[#14141a] py-3 pl-11 pr-4 text-sm text-white outline-none transition placeholder:text-gray-500 focus:border-purple-500/60"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSlotFilter("all")}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
              slotFilter === "all"
                ? "border-purple-400 bg-purple-500/20 text-purple-200"
                : "border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/25 hover:text-white"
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
                className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
                  slotFilter === slot
                    ? "border-purple-400 bg-purple-500/20 text-purple-200"
                    : "border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/25 hover:text-white"
                }`}
              >
                {meta.label}
              </button>
            )
          )}
        </div>
      </div>

      {filteredTips.length === 0 ? (
        <p className="rounded-2xl border border-white/10 bg-[#141419] p-10 text-center text-gray-400">
          No item guides matched your filter.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredTips.map(({ tip, names }) => (
            <article
              key={tip}
              className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#141419] p-6 transition hover:border-purple-500/40"
            >
              <div>
                <div className="flex flex-wrap gap-2">
                  {names.map((name) => {
                    const item = catalog[name];
                    const icon = item?.shop_image_webp || item?.image_webp;
                    const badgeClass =
                      (item?.item_slot_type &&
                        slotMeta[item.item_slot_type].badgeClass) ||
                      "border-white/15 bg-white/5 text-gray-200";

                    return (
                      <span
                        key={name}
                        className={`inline-flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs font-semibold ${badgeClass}`}
                      >
                        {icon && (
                          <img
                            src={icon}
                            alt=""
                            loading="lazy"
                            width={20}
                            height={20}
                            className="h-5 w-5 rounded object-contain"
                          />
                        )}
                        <span>{name}</span>
                      </span>
                    );
                  })}
                </div>

                <p className="mt-4 text-sm leading-7 text-gray-300">{tip}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
