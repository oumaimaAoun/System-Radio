/** Ajoute quelques dossiers fictifs pour la démonstration : npm run seed */
import { config } from "./config.js";
import { connectDb, disconnectDb } from "./db.js";
import { getExam, type Answer } from "./domain/exams.js";
import { evaluate } from "./domain/rules.js";
import { createDossier } from "./services/dossiers.js";

const demos: [string, string, Record<string, Answer>][] = [
  ["Patient démo A", "irm", { pacemaker: "oui", implant_actif: "non", eclats_metalliques: "non", implants: "non", claustrophobie: "non", grossesse: "non", insuffisance_renale: "non", examens_anterieurs: "non" }],
  ["Patient démo B", "scanner_injecte", { grossesse: "non", allergie_iode: "non", allergies_severes: "non", insuffisance_renale: "non", diabete: "oui", metformine: "oui", creatinine: "non", thyroide: "non", examens_anterieurs: "oui" }],
  ["Patient démo C", "echo_abdo", { examens_anterieurs: "non" }],
];

await connectDb(config.mongoUri);
for (const [patientName, examId, answers] of demos) {
  const exam = getExam(examId)!;
  await createDossier({ patientName, examId, examLabel: exam.label, answers, evaluation: evaluate(exam, answers) });
}
console.log(`${demos.length} dossiers de démonstration ajoutés.`);
await disconnectDb();
