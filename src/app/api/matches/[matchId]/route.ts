import { NextRequest, NextResponse } from "next/server";
import { loadMatchScoreboard } from "@/lib/deadlockPlayers";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ matchId: string }> }
) {
  const { matchId: rawMatchId } = await context.params;
  const matchId = Number(rawMatchId);

  if (!Number.isInteger(matchId) || matchId <= 0) {
    return NextResponse.json(
      { error: "Valid numeric matchId is required." },
      { status: 400 }
    );
  }

  const scoreboard = await loadMatchScoreboard(matchId);
  if (!scoreboard) {
    return NextResponse.json(
      { error: `Match #${matchId} scoreboard data is not available.` },
      { status: 404 }
    );
  }

  return NextResponse.json(scoreboard);
}
