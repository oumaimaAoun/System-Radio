import { Router } from "express";
import { EXAMS } from "../domain/exams.js";

export const examsRouter = Router();

/** Catalogue des examens (sans les fonctions internes). */
examsRouter.get("/", (_req, res) => {
  res.json(
    EXAMS.map(({ id, label, durationMinutes, instructions, questions }) => ({
      id,
      label,
      durationMinutes,
      instructions,
      questions: questions.map((q) => ({ id: q.id, text: q.text, conditional: Boolean(q.askIf) })),
    })),
  );
});
