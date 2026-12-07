"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

export default function CopySteamIdButton({
  value,
  label = "Copy",
}: {
  value: string;
  label?: string;
}) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard may be blocked in restricted contexts.
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 rounded-full border border-[#E2E8F0] bg-white px-2.5 py-0.5 text-[11px] font-bold text-[#475569] transition hover:border-[#3B7BFA] hover:text-[#2356D8] dark:border-slate-700 dark:bg-[#131A2A] dark:text-slate-300 dark:hover:border-[#3B7BFA] dark:hover:text-white"
    >
      {copied ? (
        <>
          <Check size={11} className="text-emerald-600" />
          Copied
        </>
      ) : (
        <>
          <Copy size={11} />
          {label}
        </>
      )}
    </button>
  );
}
