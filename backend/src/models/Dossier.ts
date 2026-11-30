import { Schema, model, type InferSchemaType } from "mongoose";

const responseSchema = new Schema(
  {
    questionId: { type: String, required: true },
    // Le texte est copié : le dossier reste lisible même si la question change plus tard.
    question: { type: String, required: true },
    answer: { type: String, enum: ["oui", "non", "nsp"], required: true },
  },
  { _id: false },
);

const alertSchema = new Schema(
  {
    level: { type: String, enum: ["bloquant", "a_verifier"], required: true },
    message: { type: String, required: true },
  },
  { _id: false },
);

const dossierSchema = new Schema(
  {
    patientName: { type: String, required: true, trim: true },
    examId: { type: String, required: true },
    examLabel: { type: String, required: true },
    responses: { type: [responseSchema], default: [] },
    status: { type: String, enum: ["bloquant", "a_verifier", "pret"], required: true, index: true },
    alerts: { type: [alertSchema], default: [] },
    instructions: { type: [String], default: [] },
    /** Décision du cabinet après relecture. */
    decision: { type: String, enum: ["en_attente", "valide", "a_rappeler"], default: "en_attente", index: true },
    note: { type: String, default: "" },
    reviewedAt: { type: Date },
  },
  { timestamps: true },
);

export type DossierDoc = InferSchemaType<typeof dossierSchema>;
export const Dossier = model("Dossier", dossierSchema);
