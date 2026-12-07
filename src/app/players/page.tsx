import { Suspense } from "react";
import type { Metadata } from "next";
import CodexShell from "../components/CodexShell";
import PlayerSearchClient from "./PlayerSearchClient";

export const metadata: Metadata = {
  title: "Player Tracker · Deadlock Codex",
  description:
    "Search any Deadlock player by Deadlock ID, SteamID64, Steam username, or profile URL to view rank, hero stats, and match history.",
};

export default function PlayersPage() {
  return (
    <CodexShell activeNav="players">
      <Suspense
        fallback={
          <div className="h-48 animate-pulse rounded-3xl bg-white dark:bg-[#131A2A]" />
        }
      >
        <PlayerSearchClient />
      </Suspense>
    </CodexShell>
  );
}
