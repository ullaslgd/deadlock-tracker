"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

function subscribe(callback: () => void) {
  window.addEventListener("codex-theme-change", callback);
  return () => window.removeEventListener("codex-theme-change", callback);
}

function getSnapshot(): boolean {
  if (typeof document === "undefined") return true;
  return document.documentElement.classList.contains("dark");
}

function getServerSnapshot(): boolean {
  return true;
}

export default function ThemeToggle() {
  const isDark = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  function toggleTheme() {
    const nextDark = !isDark;
    if (nextDark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("codex-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("codex-theme", "light");
    }
    window.dispatchEvent(new Event("codex-theme-change"));
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"}
      title={isDark ? "Switch to light theme" : "Switch to dark theme"}
      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] transition hover:border-[#3B7BFA] hover:text-[#2356D8] dark:border-slate-700/80 dark:bg-[#131A2A] dark:text-slate-300 dark:hover:border-[#3B7BFA] dark:hover:text-[#FFE11D]"
    >
      {isDark ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  );
}
