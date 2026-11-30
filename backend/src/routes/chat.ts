import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { handleMessage, startConversation } from "../domain/conversation.js";
import { Session } from "../models/Session.js";
import { createDossier } from "../services/dossiers.js";
import { config } from "../config.js";

export const chatRouter = Router();

/**
 * POST /api/chat  { sessionId?: string, message?: string }
 * Sans sessionId valide : démarre une nouvelle conversation.
 */
chatRouter.post("/", async (req, res) => {
  const { sessionId, message } = (req.body ?? {}) as { sessionId?: string; message?: string };
  const session = sessionId && isValidObjectId(sessionId) ? await Session.findById(sessionId) : null;

  if (!session) {
    const turn = startConversation(config.cabinetName);
    const created = await Session.create({ state: turn.state });
    res.status(201).json({ sessionId: created.id, replies: turn.replies, done: false });
    return;
  }

  const turn = handleMessage(session.state, String(message ?? "").slice(0, 500));
  session.state = turn.state;
  session.markModified("state");
  await session.save();

  const dossier = turn.completed ? await createDossier(turn.completed) : undefined;

  res.json({
    sessionId: session.id,
    replies: turn.replies,
    done: turn.state.step === "termine",
    dossierId: dossier?.id,
  });
});
