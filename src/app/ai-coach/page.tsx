import { Suspense } from "react";
import type { Metadata } from "next";
import CodexShell from "../components/CodexShell";
import AiCoachClient from "./AiCoachClient";

export const metadata: Metadata = {
  title: "Codex AI Coach · Deadlock Codex",
  description:
    "Personalized Deadlock AI Coach chatbot that analyzes your souls/min, deaths, objective damage, and hero win rates.",
};

export default function AiCoachPage() {
  return (
    <CodexShell activeNav="ai-coach">
      <Suspense
        fallback={
          <div className="h-[520px] animate-pulse rounded-3xl bg-white dark:bg-[#131A2A]" />
        }
      >
        <AiCoachClient />
      </Suspense>
    </CodexShell>
  );
}
