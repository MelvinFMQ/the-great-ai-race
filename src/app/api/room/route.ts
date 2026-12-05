import { NextRequest, NextResponse } from "next/server";
import { GameState } from "@/lib/types";

export const runtime = "nodejs";

interface RoomRecord {
  roomCode: string;
  updatedAt: number;
  state: GameState;
}

const rooms = new Map<string, RoomRecord>();

function normalizeRoom(code: string | null): string {
  const cleaned = (code || "PLAY").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  return cleaned || "PLAY";
}

export async function GET(req: NextRequest) {
  const roomCode = normalizeRoom(req.nextUrl.searchParams.get("code"));
  const record = rooms.get(roomCode);
  if (!record) {
    return NextResponse.json({ exists: false, roomCode });
  }
  return NextResponse.json({
    exists: true,
    roomCode: record.roomCode,
    updatedAt: record.updatedAt,
    state: record.state,
  });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { roomCode?: string; state?: GameState };
    if (!body?.state) {
      return NextResponse.json({ error: "Missing state" }, { status: 400 });
    }
    const roomCode = normalizeRoom(body.roomCode || body.state.roomCode);
    const record: RoomRecord = {
      roomCode,
      updatedAt: Date.now(),
      state: { ...body.state, roomCode },
    };
    rooms.set(roomCode, record);
    return NextResponse.json({
      ok: true,
      roomCode,
      updatedAt: record.updatedAt,
    });
  } catch {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }
}
