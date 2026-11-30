import { Router } from "express";
import { isValidObjectId } from "mongoose";
import { Dossier } from "../models/Dossier.js";

export const dossiersRouter = Router();

const STATUSES = ["bloquant", "a_verifier", "pret"] as const;
const DECISIONS = ["en_attente", "valide", "a_rappeler"] as const;
const STATUS_ORDER = { bloquant: 0, a_verifier: 1, pret: 2 } as const;

/** GET /api/dossiers?status=bloquant&decision=en_attente */
dossiersRouter.get("/", async (req, res) => {
  const filter: Record<string, string> = {};
  const { status, decision } = req.query;
  if (typeof status === "string" && (STATUSES as readonly string[]).includes(status)) filter.status = status;
  if (typeof decision === "string" && (DECISIONS as readonly string[]).includes(decision)) filter.decision = decision;

  const docs = await Dossier.find(filter).sort({ createdAt: -1 }).limit(200);
  // Les dossiers les plus graves d'abord, puis les plus récents.
  docs.sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]);
  res.json(docs);
});

/** GET /api/dossiers/stats : nombre de dossiers en attente par statut. */
dossiersRouter.get("/stats", async (_req, res) => {
  const rows = await Dossier.aggregate<{ _id: string; n: number }>([
    { $match: { decision: "en_attente" } },
    { $group: { _id: "$status", n: { $sum: 1 } } },
  ]);
  const stats = { bloquant: 0, a_verifier: 0, pret: 0 } as Record<string, number>;
  for (const r of rows) stats[r._id] = r.n;
  res.json(stats);
});

dossiersRouter.get("/:id", async (req, res) => {
  const doc = isValidObjectId(req.params.id) ? await Dossier.findById(req.params.id) : null;
  if (!doc) {
    res.status(404).json({ error: "Dossier introuvable" });
    return;
  }
  res.json(doc);
});

/** PATCH /api/dossiers/:id  { decision, note } : relecture par le cabinet. */
dossiersRouter.patch("/:id", async (req, res) => {
  const { decision, note } = (req.body ?? {}) as { decision?: string; note?: string };
  if (decision !== undefined && !(DECISIONS as readonly string[]).includes(decision)) {
    res.status(400).json({ error: `decision doit valoir : ${DECISIONS.join(", ")}` });
    return;
  }
  const update: Record<string, unknown> = { reviewedAt: new Date() };
  if (decision !== undefined) update.decision = decision;
  if (note !== undefined) update.note = String(note).slice(0, 2000);

  const doc = isValidObjectId(req.params.id)
    ? await Dossier.findByIdAndUpdate(req.params.id, update, { new: true })
    : null;
  if (!doc) {
    res.status(404).json({ error: "Dossier introuvable" });
    return;
  }
  res.json(doc);
});
