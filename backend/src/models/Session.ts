import { Schema, model } from "mongoose";
import type { ConversationState } from "../domain/conversation.js";

/** Conversation en cours. Supprimée automatiquement après 24 h d'inactivité. */
export interface SessionDoc {
  state: ConversationState;
  updatedAt: Date;
}

const sessionSchema = new Schema<SessionDoc>(
  { state: { type: Schema.Types.Mixed, required: true } },
  { timestamps: true, minimize: false },
);
sessionSchema.index({ updatedAt: 1 }, { expireAfterSeconds: 24 * 3600 });

export const Session = model<SessionDoc>("Session", sessionSchema);
