import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import mongoose from "mongoose";
import { chatRouter } from "./routes/chat.js";
import { dossiersRouter } from "./routes/dossiers.js";
import { examsRouter } from "./routes/exams.js";

export function createApp(options: { frontendUrl: string }) {
  const app = express();
  app.use(cors({ origin: options.frontendUrl }));
  app.use(express.json({ limit: "100kb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, db: mongoose.connection.readyState === 1 ? "connectée" : "déconnectée" });
  });
  app.use("/api/chat", chatRouter);
  app.use("/api/dossiers", dossiersRouter);
  app.use("/api/exams", examsRouter);

  app.use((_req, res) => {
    res.status(404).json({ error: "Route introuvable" });
  });

  const onError: ErrorRequestHandler = (err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: "Erreur interne du serveur" });
  };
  app.use(onError);

  return app;
}
