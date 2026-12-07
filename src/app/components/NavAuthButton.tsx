import { Suspense } from "react";
import Link from "next/link";
import { LogIn, User } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";

async function NavAuthContent() {
  const user = await getCurrentUser().catch(() => null);

  if (!user) {
    return (
      <a
        href="/api/auth/steam"
        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3B7BFA] to-[#2356D8] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/25 transition hover:brightness-105"
      >
        <LogIn size={14} />
        Sign in with Steam
      </a>
    );
  }

  return (
    <div className="flex items-center gap-2.5">
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3B7BFA] to-[#2356D8] px-4 py-2 text-xs font-bold text-white shadow-md shadow-blue-500/25 transition hover:brightness-105"
      >
        <User size={13} />
        My Profile
      </Link>

      <Link
        href="/dashboard"
        title={user.personaName}
        className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-[#3B7BFA]/30 bg-white shadow-sm transition hover:border-[#2356D8]"
      >
        {user.avatarUrl ? (
          <img
            src={user.avatarUrl}
            alt={user.personaName}
            className="h-full w-full object-cover"
          />
        ) : (
          <User size={16} className="text-[#2356D8]" />
        )}
      </Link>
    </div>
  );
}

export default function NavAuthButton() {
  return (
    <Suspense
      fallback={
        <a
          href="/api/auth/steam"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#3B7BFA] to-[#2356D8] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/25"
        >
          Sign in with Steam
        </a>
      }
    >
      <NavAuthContent />
    </Suspense>
  );
}
