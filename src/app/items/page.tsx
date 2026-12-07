import type { Metadata } from "next";
import CodexShell from "@/app/components/CodexShell";
import ItemsClient from "./ItemsClient";

export const metadata: Metadata = {
  title: "Items & Upgrade Catalog · Deadlock Codex",
  description:
    "Browse Deadlock shop upgrades by Weapon, Vitality, or Spirit slot, soul cost, and situational buying advice.",
};

export default function ItemsPage() {
  return (
    <CodexShell activeNav="items">
      <ItemsClient />
    </CodexShell>
  );
}
