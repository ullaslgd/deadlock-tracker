import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  DEADLOCK_API,
  fetchDeadlockJson,
  loadFullProfile,
  steamId64ToAccountId,
} from "@/lib/deadlockPlayers";
import {
  buildCoachScoutingReport,
  generateCoachChatReply,
  type CoachHeroCatalogEntry,
} from "@/lib/aiCoachEngine";

async function resolveTargetAccountId(
  explicitAccountId?: number | null
): Promise<number | null> {
  if (explicitAccountId && Number.isInteger(explicitAccountId) && explicitAccountId > 0) {
    return explicitAccountId;
  }
  const user = await getCurrentUser().catch(() => null);
  if (!user) return null;
  return steamId64ToAccountId(user.steamId64);
}

export async function GET(request: NextRequest) {
  const accountIdParam = request.nextUrl.searchParams.get("accountId");
  const parsedAccountId = accountIdParam ? Number(accountIdParam) : null;

  if (accountIdParam && (!Number.isInteger(parsedAccountId) || (parsedAccountId ?? 0) <= 0)) {
    return NextResponse.json(
      { error: "Invalid Deadlock Account ID." },
      { status: 400 }
    );
  }

  const accountId = await resolveTargetAccountId(parsedAccountId);
  if (!accountId) {
    return NextResponse.json({ authenticated: false, report: null });
  }

  const [profile, heroCatalog] = await Promise.all([
    loadFullProfile(accountId),
    fetchDeadlockJson<CoachHeroCatalogEntry[]>(
      `${DEADLOCK_API}/assets/heroes`,
      3600
    ),
  ]);

  if (!profile) {
    return NextResponse.json(
      { error: `No Deadlock profile found for Account ID ${accountId}.` },
      { status: 404 }
    );
  }

  const report = buildCoachScoutingReport(profile, heroCatalog ?? []);
  return NextResponse.json({ authenticated: true, report });
}

export async function POST(request: NextRequest) {
  let body: { accountId?: unknown; message?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const message = typeof body.message === "string" ? body.message.trim() : "";
  if (!message) {
    return NextResponse.json(
      { error: "Please enter a question for the AI Coach." },
      { status: 400 }
    );
  }

  const requestedId =
    body.accountId !== undefined && body.accountId !== null
      ? Number(body.accountId)
      : null;

  const accountId = await resolveTargetAccountId(
    requestedId && Number.isInteger(requestedId) ? requestedId : null
  );

  if (!accountId) {
    return NextResponse.json(
      { error: "Sign in with Steam or load a player profile first." },
      { status: 400 }
    );
  }

  const [profile, heroCatalog] = await Promise.all([
    loadFullProfile(accountId),
    fetchDeadlockJson<CoachHeroCatalogEntry[]>(
      `${DEADLOCK_API}/assets/heroes`,
      3600
    ),
  ]);

  if (!profile) {
    return NextResponse.json(
      { error: `Could not load Deadlock data for Account ID ${accountId}.` },
      { status: 404 }
    );
  }

  const catalog = heroCatalog ?? [];
  const report = buildCoachScoutingReport(profile, catalog);
  const reply = generateCoachChatReply({
    question: message,
    report,
    profile,
    heroCatalog: catalog,
  });

  return NextResponse.json({ reply, report });
}
