import type { Metadata } from "next";
import CodexShell from "../components/CodexShell";
import MatchBuildGenerator from "../components/MatchBuildGenerator";

export const metadata: Metadata = {
  title: "Real-Time Match Builder · Deadlock Codex",
  description:
    "Enter your hero and 6 enemy heroes to generate a custom 4-phase Deadlock build with live counter-items and threat analysis.",
};

export default function MatchBuilderPage() {
  return (
    <CodexShell activeNav="match-builder">
      <MatchBuildGenerator />
    </CodexShell>
  );
}
