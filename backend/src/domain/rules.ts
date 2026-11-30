import type { Alert, Answer, Exam, Question } from "./exams.js";

export type DossierStatus = "pret" | "a_verifier" | "bloquant";

export interface Evaluation {
  status: DossierStatus;
  alerts: Alert[];
  /** Consignes générales de l'examen + consignes liées aux réponses. */
  instructions: string[];
}

const DEFAULT_UNKNOWN = (q: Question): Alert => ({
  level: "a_verifier",
  message: `Réponse incertaine : « ${q.text} »`,
});

/** Questions à poser, compte tenu des réponses déjà données. */
export function applicableQuestions(exam: Exam, answers: Record<string, Answer>): Question[] {
  return exam.questions.filter((q) => !q.askIf || q.askIf(answers));
}

/** Calcule les alertes, le statut et les consignes d'un dossier. */
export function evaluate(exam: Exam, answers: Record<string, Answer>): Evaluation {
  const alerts: Alert[] = [];
  const extra: string[] = [];

  for (const q of applicableQuestions(exam, answers)) {
    const a = answers[q.id];
    if (a === "oui") {
      if (q.alertIfYes) alerts.push(q.alertIfYes);
      if (q.instructionIfYes) extra.push(q.instructionIfYes);
    } else if (a === "non") {
      if (q.alertIfNo) alerts.push(q.alertIfNo);
      if (q.instructionIfNo) extra.push(q.instructionIfNo);
    } else if (a === "nsp") {
      // Une question sans alerte possible (ex. examens antérieurs) reste neutre.
      const risky = q.alertIfYes || q.alertIfNo;
      const alert = "alertIfUnknown" in q ? q.alertIfUnknown : risky ? DEFAULT_UNKNOWN(q) : undefined;
      if (alert) alerts.push(alert);
    }
  }

  const status: DossierStatus = alerts.some((x) => x.level === "bloquant")
    ? "bloquant"
    : alerts.length > 0
      ? "a_verifier"
      : "pret";

  return { status, alerts, instructions: [...exam.instructions, ...extra] };
}
