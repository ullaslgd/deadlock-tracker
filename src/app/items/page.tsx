"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { itemGuides } from "./guides";

const slots = {
  weapon: { label: "Weapon", color: "text-amber-300" },
  vitality: { label: "Vitality", color: "text-lime-300" },
  spirit: { label: "Spirit", color: "text-purple-300" },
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
  tooltip_sections?: { section_attributes?: {
    loc_string?: string; properties?: string[]; elevated_properties?: string[]; important_properties?: string[];
  }[] }[];
};

function ItemDetails({ item }: { item: Item }) {
  const attributes = item.tooltip_sections?.flatMap(section => section.section_attributes ?? []) ?? [];
  const descriptions = [...new Set([item.description?.desc, ...attributes.map(a => a.loc_string)]
    .filter((s): s is string => Boolean(s))
    .map(s => s.replace(/<br\s*\/?\s*>/gi, " ").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim()))];
  const keys = [...new Set(attributes.flatMap(a =>
    [...a.elevated_properties ?? [], ...a.important_properties ?? [], ...a.properties ?? []]))];
  return <>
    <div className={`border-b border-white/15 pb-2 ${slots[item.item_slot_type].color}`}>
      <strong className="text-xl">{item.name}</strong>
      <p className="text-sm">{item.is_active_item ? "Active" : "Passive"} · {item.cost.toLocaleString("en-US")} souls</p>
    </div>
    {descriptions.map(s => <p key={s} className="mt-3">{s}</p>)}
    <dl className="mt-3 space-y-1 text-sm">
      {keys.map(key => {
        const stat = item.properties?.[key];
        if (!stat?.label || stat.value == null) return null;
        const value = String(stat.value);
        return <div key={key} className="flex justify-between gap-2">
          <dt className="text-gray-300">{stat.label}</dt>
          <dd>{value}{stat.postfix && !value.endsWith(stat.postfix) ? stat.postfix : ""}</dd>
        </div>;
      })}
    </dl>
    <h3 className="mt-4 border-t border-white/15 pt-3 font-bold">When to use it</h3>
    <p className="mt-1 text-sm leading-relaxed text-gray-200">{itemGuides.get(item.name) ??
      "Compare its effect with the problem you faced in your last fight before spending the souls."}</p>
  </>;
}

export default function ItemsPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [status, setStatus] = useState("loading");
  const [attempt, setAttempt] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [card, setCard] = useState<{ id: number; above: boolean; height: number } | null>(null);
  function show(item: Item, anchor: HTMLElement) {
    const rect = anchor.getBoundingClientRect();
    const below = window.innerHeight - rect.bottom;
    const above = below < 340 && rect.top > below;
    setCard({ id: item.id, above, height: Math.max(80, (above ? rect.top : below) - 12) });
  }
  useEffect(() => {
    function outside(event: PointerEvent) {
      if (!(event.target instanceof Element && event.target.closest("[data-item-card]"))) setCard(null);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") setCard(null);
    }
    function close() { setCard(null); }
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
        const upgrades = data.filter(item => item.type === "upgrade" && !item.disabled &&
          item.shopable !== false && item.cost > 0 && Object.hasOwn(slots, item.item_slot_type));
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

  const matches = items.filter(item =>
    (category === "all" || item.item_slot_type === category) &&
    item.name.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <main className="min-h-screen bg-[#08080b] text-white">
      <header className="border-b border-white/10 px-6 py-5 md:px-16">
        <Link href="/" className="text-lg font-black tracking-wider">
          DEADLOCK <span className="text-purple-400">CODEX</span>
        </Link>
      </header>
      <section className="mx-auto max-w-7xl px-6 py-12 md:px-16">
        <h1 className="text-5xl font-black uppercase md:text-6xl">Items</h1>
        <p className="mt-3 text-gray-400">Browse shop upgrades by category and soul cost.</p>
        <div className="my-8 flex flex-wrap items-center gap-3">
          <input type="search" aria-label="Search items" placeholder="Search items..."
            value={query} onChange={event => setQuery(event.target.value)}
            className="min-w-0 grow rounded-xl border border-white/15 bg-[#17171c] px-4 py-3 focus:outline-purple-400" />
          <select value={category} aria-label="Item category" onChange={event => setCategory(event.target.value)}
            className="rounded-xl border border-white/15 bg-[#17171c] px-4 py-3">
            <option value="all">All categories</option>
            {Object.entries(slots).map(([key, slot]) => <option value={key} key={key}>{slot.label}</option>)}
          </select>
        </div>
        <p role="status" className="mb-5 text-sm text-gray-400">
          {status === "loading" && "Loading items…"}
          {status === "error" && "The item catalog could not be loaded."}
          {status === "ready" && (matches.length ? `${matches.length} items` : "No items found.")}
        </p>
        {status === "error" && <button className="rounded-lg bg-purple-700 px-4 py-2"
          onClick={() => { setStatus("loading"); setAttempt(attempt + 1); }}>Try again</button>}
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map(item => {
            const slot = slots[item.item_slot_type];
            const image = item.shop_image_webp || item.image_webp;
            return (
              <li key={item.id} data-item-card className="relative"
                onPointerEnter={e => { if (e.pointerType === "mouse") show(item, e.currentTarget); }}
                onPointerLeave={e => { if (e.pointerType === "mouse") setCard(null); }}
                onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setCard(null); }}>
                <button type="button" aria-expanded={card?.id === item.id}
                  aria-describedby={card?.id === item.id ? `details-${item.id}` : undefined}
                  onFocus={e => show(item, e.currentTarget)} onClick={e => show(item, e.currentTarget)}
                  className="flex w-full items-center gap-4 rounded-xl border border-white/10 bg-[#17171c] p-4 text-left hover:border-white/35 focus-visible:outline-purple-400">
                {image && <img src={image} alt="" loading="lazy" width={64} height={64}
                  className="h-16 w-16 rounded-lg object-contain" />}
                <span>
                  <span className={`block text-sm font-semibold ${slot.color}`}>{slot.label} · Tier {item.item_tier}</span>
                  <strong className="my-1 block text-lg">{item.name}</strong>
                  <span className="text-sm text-gray-300">{item.cost.toLocaleString("en-US")} souls</span>
                </span>
                </button>
                {card?.id === item.id && <div role="tooltip" id={`details-${item.id}`} tabIndex={0}
                  style={{ maxHeight: card.height }}
                  className={`absolute inset-x-0 z-30 overflow-auto overscroll-contain rounded-xl border border-white/25 bg-[#202027] p-4 shadow-2xl shadow-black/80 ${card.above ? "bottom-full" : "top-full"}`}>
                  <ItemDetails item={item} />
                </div>}
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
