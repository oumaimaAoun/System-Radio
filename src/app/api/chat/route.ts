import { NextResponse } from "next/server";
import { handleMessage, startConversation } from "@/lib/conversation";
import { addDossier, getSession, newSessionId, saveSession } from "@/lib/store";

/**
 * POST { sessionId?: string, message?: string }
 * Sans sessionId : démarre une nouvelle conversation.
 */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { sessionId?: string; message?: string };
  const existing = body.sessionId ? getSession(body.sessionId) : undefined;

  if (!existing) {
    const sessionId = newSessionId();
    const turn = startConversation();
    saveSession(sessionId, turn.state);
    return NextResponse.json({ sessionId, replies: turn.replies, done: false });
  }

  const turn = handleMessage(existing, String(body.message ?? ""));
  saveSession(body.sessionId!, turn.state);
  const dossier = turn.completed ? addDossier(turn.completed) : undefined;

  return NextResponse.json({
    sessionId: body.sessionId,
    replies: turn.replies,
    done: turn.state.step === "termine",
    dossierId: dossier?.id,
  });
}
