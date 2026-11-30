import type { CompletedDossier } from "../domain/conversation.js";
import { getExam } from "../domain/exams.js";
import { applicableQuestions } from "../domain/rules.js";
import { Dossier } from "../models/Dossier.js";

/** Enregistre un dossier terminé, avec le texte des questions posées. */
export async function createDossier(c: CompletedDossier) {
  const exam = getExam(c.examId)!;
  const responses = applicableQuestions(exam, c.answers)
    .filter((q) => c.answers[q.id])
    .map((q) => ({ questionId: q.id, question: q.text, answer: c.answers[q.id] }));

  return Dossier.create({
    patientName: c.patientName,
    examId: c.examId,
    examLabel: c.examLabel,
    responses,
    status: c.evaluation.status,
    alerts: c.evaluation.alerts,
    instructions: c.evaluation.instructions,
  });
}
