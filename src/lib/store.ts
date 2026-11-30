/**
 * Stockage en mémoire (prototype). Les données disparaissent au redémarrage.
 * Une vraie base de données remplacera ce module à une étape suivante.
 */
import { randomUUID } from "node:crypto";
import type { CompletedDossier, ConversationState } from "./conversation";
import { evaluate } from "./rules";
import { getExam, type Answer } from "./exams";

export interface Dossier extends CompletedDossier {
  id: string;
  createdAt: string;
}

interface Db {
  sessions: Map<string, ConversationState>;
  dossiers: Dossier[];
}

// globalThis évite de perdre les données à chaque rechargement à chaud en dev.
const g = globalThis as unknown as { __radiolien?: Db };
const db: Db = (g.__radiolien ??= { sessions: new Map(), dossiers: seed() });

export function getSession(id: string): ConversationState | undefined {
  return db.sessions.get(id);
}

export function saveSession(id: string, state: ConversationState) {
  db.sessions.set(id, state);
}

export function newSessionId(): string {
  return randomUUID();
}

export function addDossier(d: CompletedDossier): Dossier {
  const dossier = { ...d, id: randomUUID(), createdAt: new Date().toISOString() };
  db.dossiers.unshift(dossier);
  return dossier;
}

const ORDER = { bloquant: 0, a_verifier: 1, pret: 2 } as const;

export function listDossiers(): Dossier[] {
  return [...db.dossiers].sort(
    (a, b) =>
      ORDER[a.evaluation.status] - ORDER[b.evaluation.status] ||
      b.createdAt.localeCompare(a.createdAt),
  );
}

/** Quelques dossiers fictifs pour que le tableau de bord ne soit pas vide. */
function seed(): Dossier[] {
  const make = (patientName: string, examId: string, answers: Record<string, Answer>, minutesAgo: number): Dossier => {
    const exam = getExam(examId)!;
    return {
      id: randomUUID(),
      createdAt: new Date(Date.now() - minutesAgo * 60_000).toISOString(),
      patientName,
      examId,
      examLabel: exam.label,
      answers,
      evaluation: evaluate(exam, answers),
    };
  };
  return [
    make("Patient démo A", "irm", { pacemaker: "oui", implant_actif: "non", eclats_metalliques: "non", implants: "non", claustrophobie: "non", grossesse: "non", insuffisance_renale: "non", examens_anterieurs: "non" }, 90),
    make("Patient démo B", "scanner_injecte", { grossesse: "non", allergie_iode: "non", allergies_severes: "non", insuffisance_renale: "non", diabete: "oui", metformine: "oui", creatinine: "non", thyroide: "non", examens_anterieurs: "oui" }, 60),
    make("Patient démo C", "echo_abdo", { examens_anterieurs: "non" }, 30),
  ];
}
