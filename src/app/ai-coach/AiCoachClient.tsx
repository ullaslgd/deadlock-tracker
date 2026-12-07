"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  TrendingUp,
  User as UserIcon,
} from "lucide-react";
import type { CoachScoutingReport } from "@/lib/aiCoachEngine";
import type { PlayerCandidate } from "@/lib/deadlockPlayers";

type ChatMessage = {
  id: string;
  role: "coach" | "user";
  content: string;
};

function renderFormattedLine(line: string, keyPrefix: string) {
  const parts = line.split(/(\*\*[^*]+\*\*)/g);
  return (
    <span key={keyPrefix}>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return (
            <strong
              key={`${keyPrefix}-${index}`}
              className="font-extrabold text-[#0F172A] dark:text-white"
            >
              {part.slice(2, -2)}
            </strong>
          );
        }
        return <span key={`${keyPrefix}-${index}`}>{part}</span>;
      })}
    </span>
  );
}

function FormattedMessage({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-1.5 text-sm leading-6 text-[#334155] dark:text-slate-300">
      {lines.map((line, index) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={index} className="h-1" />;
        }
        if (trimmed.startsWith("- ")) {
          return (
            <div key={index} className="flex items-start gap-2 pl-1">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#2B66F0] dark:bg-[#60A5FA]" />
              <div>{renderFormattedLine(trimmed.slice(2), `l-${index}`)}</div>
            </div>
          );
        }
        return <p key={index}>{renderFormattedLine(trimmed, `l-${index}`)}</p>;
      })}
    </div>
  );
}

const PRIORITY_BADGE: Record<
  "high" | "medium" | "strength",
  { label: string; style: string }
> = {
  high: {
    label: "Priority Fix",
    style:
      "bg-rose-100 text-rose-700 dark:bg-rose-500/20 dark:text-rose-300",
  },
  medium: {
    label: "Improve",
    style:
      "bg-[#FEF9C3] text-[#A16207] dark:bg-amber-500/20 dark:text-[#FFE11D]",
  },
  strength: {
    label: "Strength",
    style:
      "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300",
  },
};

export default function AiCoachClient() {
  const searchParams = useSearchParams();
  const paramAccountId = searchParams.get("accountId");

  const [report, setReport] = useState<CoachScoutingReport | null>(null);
  const [status, setStatus] = useState<
    "loading" | "needs_player" | "ready" | "error"
  >("loading");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [playerQuery, setPlayerQuery] = useState("");
  const [candidates, setCandidates] = useState<PlayerCandidate[] | null>(null);
  const [searchingPlayer, setSearchingPlayer] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [sending, setSending] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  async function loadCoachForAccount(accountId: number | null) {
    setStatus("loading");
    setErrorMsg(null);
    setCandidates(null);

    try {
      const qs = accountId ? `?accountId=${accountId}` : "";
      const res = await fetch(`/api/ai-coach${qs}`);
      const payload = await res.json();

      if (!res.ok) {
        throw new Error(payload?.error || "Unable to load AI Coach data.");
      }

      if (!payload.authenticated && !payload.report) {
        setReport(null);
        setStatus("needs_player");
        return;
      }

      const loadedReport = payload.report as CoachScoutingReport;
      setReport(loadedReport);
      setMessages([
        {
          id: `coach-init-${loadedReport.accountId}`,
          role: "coach",
          content: loadedReport.openingMessage,
        },
      ]);
      setStatus("ready");
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Failed to initialize AI Coach."
      );
      setStatus("error");
    }
  }

  useEffect(() => {
    const controller = new AbortController();
    const initialId =
      paramAccountId && Number.isInteger(Number(paramAccountId))
        ? Number(paramAccountId)
        : null;

    async function init() {
      try {
        const qs = initialId ? `?accountId=${initialId}` : "";
        const res = await fetch(`/api/ai-coach${qs}`, {
          signal: controller.signal,
        });
        const payload = await res.json();

        if (!res.ok) {
          throw new Error(payload?.error || "Unable to load AI Coach.");
        }

        if (!payload.authenticated && !payload.report) {
          setReport(null);
          setStatus("needs_player");
          return;
        }

        const loadedReport = payload.report as CoachScoutingReport;
        setReport(loadedReport);
        setMessages([
          {
            id: `coach-init-${loadedReport.accountId}`,
            role: "coach",
            content: loadedReport.openingMessage,
          },
        ]);
        setStatus("ready");
      } catch (err) {
        if (!controller.signal.aborted) {
          setErrorMsg(
            err instanceof Error ? err.message : "Unable to load AI Coach."
          );
          setStatus("error");
        }
      }
    }

    void init();
    return () => controller.abort();
  }, [paramAccountId]);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, sending]);

  async function handleLookupPlayer(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = playerQuery.trim();
    if (!trimmed) return;

    setSearchingPlayer(true);
    setErrorMsg(null);
    setCandidates(null);

    try {
      const res = await fetch(
        `/api/players/search?q=${encodeURIComponent(trimmed)}`
      );
      const data = await res.json();

      if (!res.ok || data.error) {
        throw new Error(data?.error || "Player not found.");
      }

      if (data.mode === "candidates") {
        setCandidates(data.candidates as PlayerCandidate[]);
      } else if (data.mode === "profile" && data.profile?.accountId) {
        await loadCoachForAccount(data.profile.accountId);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not find that player."
      );
    } finally {
      setSearchingPlayer(false);
    }
  }

  async function sendQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || !report || sending) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: trimmed,
    };

    setMessages((prev) => [...prev, userMessage]);
    setChatInput("");
    setSending(true);

    try {
      const res = await fetch("/api/ai-coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accountId: report.accountId,
          message: trimmed,
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.reply) {
        throw new Error(data?.error || "Coach could not answer right now.");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `coach-${Date.now()}`,
          role: "coach",
          content: data.reply as string,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `coach-err-${Date.now()}`,
          role: "coach",
          content:
            err instanceof Error
              ? err.message
              : "Sorry, I could not analyze that right now.",
        },
      ]);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* ROYAL BLUE TOP BANNER */}
      <section className="flex flex-col justify-between gap-6 rounded-3xl bg-gradient-to-r from-[#3B7BFA] via-[#2B66F0] to-[#1D4ED8] p-6 text-white shadow-xl shadow-blue-500/20 lg:flex-row lg:items-center lg:p-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FFE11D]">
            <BrainCircuit size={14} />
            Codex AI Coach
          </div>

          <h1 className="mt-3 text-3xl font-black md:text-4xl">
            Personal Deadlock Coach
          </h1>
          <p className="mt-1.5 max-w-xl text-xs leading-6 text-blue-100 md:text-sm">
            Analyzes your real soul economy, deaths, objective pressure, and
            hero win rates to coach what to improve and which heroes fit your
            playstyle.
          </p>
        </div>

        <form
          onSubmit={handleLookupPlayer}
          className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto lg:min-w-[410px]"
        >
          <div className="relative flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#94A3B8]"
            />
            <input
              type="text"
              value={playerQuery}
              onChange={(e) => setPlayerQuery(e.target.value)}
              placeholder="Load any Deadlock ID or Steam username..."
              className="w-full rounded-full bg-white py-2.5 pl-9 pr-4 text-xs text-[#0F172A] outline-none placeholder:text-[#94A3B8] dark:bg-[#0B0F19] dark:text-white"
            />
          </div>

          <button
            type="submit"
            disabled={searchingPlayer}
            className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FFE11D] px-5 py-2.5 text-xs font-extrabold text-[#111827] shadow-md transition hover:brightness-95 disabled:opacity-50"
          >
            {searchingPlayer ? (
              <RefreshCw size={14} className="animate-spin" />
            ) : (
              <Sparkles size={14} />
            )}
            Analyze Player
          </button>
        </form>
      </section>

      {/* ERROR CALLOUT */}
      {errorMsg && (
        <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700 dark:border-rose-500/30 dark:bg-rose-950/30 dark:text-rose-300">
          <AlertTriangle size={18} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* MULTI-CANDIDATE PICKER */}
      {candidates && candidates.length > 0 && (
        <section className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
          <p className="text-sm font-extrabold text-[#0F172A] dark:text-white">
            Multiple Steam players matched — select your profile to coach:
          </p>
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {candidates.map((c) => (
              <button
                key={c.accountId}
                type="button"
                onClick={() => void loadCoachForAccount(c.accountId)}
                className="flex items-center gap-3 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 text-left transition hover:border-[#3B7BFA] dark:border-slate-800 dark:bg-[#0B0F19]"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#0F172A]">
                  {c.avatarUrl ? (
                    <img
                      src={c.avatarUrl}
                      alt={c.personaName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <UserIcon size={18} className="text-blue-200" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-extrabold text-[#0F172A] dark:text-white">
                    {c.personaName}
                  </p>
                  <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                    ID {c.accountId}
                    {c.badgeLabel ? ` · ${c.badgeLabel}` : ""}
                  </p>
                </div>
                <ArrowRight size={15} className="text-[#2356D8] dark:text-[#60A5FA]" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* LOADING */}
      {status === "loading" && (
        <div className="grid gap-6 lg:grid-cols-[410px_1fr]">
          <div className="h-[520px] animate-pulse rounded-3xl bg-white dark:bg-[#131A2A]" />
          <div className="h-[520px] animate-pulse rounded-3xl bg-white dark:bg-[#131A2A]" />
        </div>
      )}

      {/* NEEDS PLAYER / SIGN IN PROMPT */}
      {status === "needs_player" && !candidates && (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#CBD5E1] bg-white px-6 py-16 text-center shadow-sm dark:border-slate-700 dark:bg-[#131A2A]">
          <BrainCircuit size={36} className="text-[#2B66F0] dark:text-[#60A5FA]" />
          <h2 className="mt-4 text-2xl font-black text-[#0F172A] dark:text-white">
            Connect Steam or Search a Player to Start Coaching
          </h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-[#64748B] dark:text-slate-400">
            Sign in with Steam to automatically coach your own account, or enter
            any Deadlock Account ID / Steam username in the search bar above.
          </p>
          <a
            href="/api/auth/steam"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#2B66F0] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#1D4ED8]"
          >
            Sign in with Steam
            <ArrowRight size={16} />
          </a>
        </div>
      )}

      {/* MAIN COACHING WORKSPACE */}
      {status === "ready" && report && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-[410px_1fr] lg:items-stretch">
            {/* LEFT: DATA SCOUTING REPORT */}
            <aside className="flex flex-col gap-6 lg:min-h-[680px]">
              {/* PLAYER + ARCHETYPE CARD */}
              <div className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
                <div className="flex items-center gap-4">
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#0F172A] dark:border-slate-700">
                    {report.avatarUrl ? (
                      <img
                        src={report.avatarUrl}
                        alt={report.personaName}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserIcon size={26} className="text-blue-200" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xl font-black text-[#0F172A] dark:text-white">
                      {report.personaName}
                    </p>
                    <p className="text-xs font-semibold text-[#64748B] dark:text-slate-400">
                      {report.rankLabel || "Unranked"} ·{" "}
                      {report.metrics.totalMatches} matches (
                      {report.metrics.winRate.toFixed(1)}% WR)
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-2xl bg-gradient-to-r from-[#3B7BFA] to-[#2356D8] p-4 text-white">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#FFE11D]">
                    Playstyle Profile
                  </p>
                  <p className="mt-1 text-base font-black">
                    {report.playstyleArchetype}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-blue-100">
                    {report.playstyleSummary}
                  </p>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-slate-800 dark:bg-[#0B0F19]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Souls / Min
                    </p>
                    <p className="mt-1 text-base font-black text-[#B45309] dark:text-[#FFE11D]">
                      {report.metrics.avgSoulsPerMin.toLocaleString("en-US")}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-slate-800 dark:bg-[#0B0F19]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Deaths / Game
                    </p>
                    <p className="mt-1 text-base font-black text-rose-600 dark:text-rose-400">
                      {report.metrics.avgDeathsPerGame}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-slate-800 dark:bg-[#0B0F19]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Obj Dmg / Min
                    </p>
                    <p className="mt-1 text-base font-black text-[#2356D8] dark:text-[#60A5FA]">
                      {report.metrics.avgObjDamagePerMin}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3 dark:border-slate-800 dark:bg-[#0B0F19]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                      Accuracy
                    </p>
                    <p className="mt-1 text-base font-black text-emerald-600 dark:text-emerald-400">
                      {report.metrics.avgAccuracy}%
                    </p>
                  </div>
                </div>
              </div>

              {/* WHAT TO IMPROVE */}
              <div className="flex flex-1 flex-col rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
                <div className="mb-3 flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-white">
                  <TrendingUp size={15} className="text-[#2B66F0] dark:text-[#60A5FA]" />
                  Areas To Improve
                </div>

                <div className="flex-1 space-y-2.5">
                  {report.improvements.map((item) => {
                    const badge = PRIORITY_BADGE[item.priority];
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => void sendQuestion(item.title)}
                        className="w-full rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-left transition hover:border-[#3B7BFA] hover:bg-[#EFF6FF]/40 dark:border-slate-800 dark:bg-[#0B0F19] dark:hover:border-[#3B7BFA]"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-extrabold text-[#0F172A] dark:text-white">
                            {item.title}
                          </span>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${badge.style}`}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] font-bold text-[#2356D8] dark:text-[#60A5FA]">
                          {item.metricLabel}
                        </p>
                        <p className="mt-1.5 text-xs leading-5 text-[#475569] dark:text-slate-300">
                          {item.summary}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </aside>

            {/* RIGHT: INTERACTIVE AI COACH CHATBOT */}
            <section className="flex h-[680px] flex-col overflow-hidden rounded-3xl border border-[#E2E8F0] bg-white shadow-sm dark:border-slate-800 dark:bg-[#131A2A] lg:h-0 lg:min-h-full">
              {/* CHAT HEADER */}
              <div className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#F8FAFC] px-5 py-4 dark:border-slate-800 dark:bg-[#0B0F19]">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#2B66F0] text-white">
                    <BrainCircuit size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-black text-[#0F172A] dark:text-white">
                      Codex AI Coach Chat
                    </p>
                    <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                      Grounded in {report.personaName}&apos;s live Deadlock
                      stats
                    </p>
                  </div>
                </div>

                <Link
                  href={`/players?accountId=${report.accountId}`}
                  className="text-xs font-extrabold text-[#2356D8] hover:underline dark:text-[#60A5FA]"
                >
                  View Match History →
                </Link>
              </div>

              {/* MESSAGES LIST */}
              <div className="flex-1 space-y-4 overflow-y-auto p-5">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3.5 ${
                        msg.role === "user"
                          ? "bg-gradient-to-r from-[#3B7BFA] to-[#2356D8] text-white shadow-sm"
                          : "border border-[#E2E8F0] bg-[#F8FAFC] text-[#334155] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-slate-200"
                      }`}
                    >
                      {msg.role === "coach" ? (
                        <FormattedMessage content={msg.content} />
                      ) : (
                        <p className="text-sm font-semibold">{msg.content}</p>
                      )}
                    </div>
                  </div>
                ))}

                {sending && (
                  <div className="flex justify-start">
                    <div className="inline-flex items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-3 text-xs font-bold text-[#2356D8] dark:border-slate-800 dark:bg-[#0B0F19] dark:text-[#60A5FA]">
                      <RefreshCw size={14} className="animate-spin" />
                      Analyzing your match data...
                    </div>
                  </div>
                )}

                <div ref={chatBottomRef} />
              </div>

              {/* QUICK SUGGESTED QUESTIONS */}
              <div className="border-t border-[#E2E8F0] bg-[#F8FAFC] px-5 py-3.5 dark:border-slate-800 dark:bg-[#0B0F19]">
                <div className="flex flex-wrap gap-1.5">
                  {report.suggestedPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={sending}
                      onClick={() => void sendQuestion(prompt)}
                      className="rounded-full border border-[#E2E8F0] bg-white px-3 py-1 text-[11px] font-bold text-[#2356D8] transition hover:border-[#3B7BFA] hover:bg-[#EFF6FF] disabled:opacity-50 dark:border-slate-700 dark:bg-[#131A2A] dark:text-[#60A5FA] dark:hover:bg-slate-800"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                {/* INPUT BAR */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void sendQuestion(chatInput);
                  }}
                  className="mt-3 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Ask your AI Coach (e.g. 'How can I collect more souls?', 'Which hero fits me?')..."
                    className="flex-1 rounded-full border border-[#E2E8F0] bg-white px-4 py-3 text-sm text-[#0F172A] outline-none placeholder:text-[#94A3B8] focus:border-[#3B7BFA] dark:border-slate-700 dark:bg-[#131A2A] dark:text-white"
                  />

                  <button
                    type="submit"
                    disabled={sending || !chatInput.trim()}
                    className="inline-flex items-center gap-2 rounded-full bg-[#FFE11D] px-5 py-3 text-sm font-extrabold text-[#111827] shadow-sm transition hover:brightness-95 disabled:opacity-40"
                  >
                    Send
                    <Send size={15} />
                  </button>
                </form>
              </div>
            </section>
          </div>

          {/* FULL-WIDTH HEROES THAT FIT YOUR PLAYSTYLE */}
          <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#131A2A]">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#0F172A] dark:text-white">
                <CheckCircle2 size={16} className="text-emerald-500" />
                Heroes Fitting Your Playstyle
              </div>
              <p className="text-xs text-[#64748B] dark:text-slate-400">
                Matched to your {report.playstyleArchetype} profile — click a
                hero to ask the coach about them
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {report.recommendedHeroes.map((hero) => (
                <div
                  key={hero.heroId}
                  className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 transition hover:border-[#3B7BFA] dark:border-slate-800 dark:bg-[#0B0F19]"
                >
                  <div>
                    <div className="flex items-center gap-3">
                      <div className="h-14 w-11 shrink-0 overflow-hidden rounded-xl border border-[#E2E8F0] bg-[#0F172A] dark:border-slate-700">
                        {hero.heroImage && (
                          <img
                            src={hero.heroImage}
                            alt={hero.heroName}
                            className="h-full w-full object-cover"
                          />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            href={`/heroes/${hero.heroId}`}
                            className="truncate text-base font-extrabold text-[#0F172A] hover:text-[#2356D8] hover:underline dark:text-white dark:hover:text-[#60A5FA]"
                          >
                            {hero.heroName}
                          </Link>
                          <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-300">
                            {hero.fitScore}% fit
                          </span>
                        </div>

                        <p className="mt-0.5 text-[11px] font-bold text-[#2356D8] dark:text-[#60A5FA]">
                          {hero.tag}
                          {hero.winRate !== null && hero.playedMatches > 0
                            ? ` · ${hero.winRate.toFixed(1)}% WR (${hero.playedMatches}g)`
                            : ""}
                        </p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-5 text-[#475569] dark:text-slate-300">
                      {hero.reason}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      void sendQuestion(`How should I play ${hero.heroName}?`)
                    }
                    className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#FFE11D] py-2 text-xs font-extrabold text-[#111827] transition hover:brightness-95"
                  >
                    Ask Coach About {hero.heroName}
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
