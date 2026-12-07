import CodexShell from "@/app/components/CodexShell";

export default function Loading() {
  return (
    <CodexShell activeNav="builds">
      <div className="w-full space-y-6" role="status">
        <div className="h-52 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]" />
        <div className="h-48 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]" />
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-36 animate-pulse rounded-3xl border border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#131A2A]"
            />
          ))}
        </div>
      </div>
    </CodexShell>
  );
}
