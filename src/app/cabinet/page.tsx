import { listDossiers } from "@/lib/store";
import { getExam } from "@/lib/exams";
import { applicableQuestions } from "@/lib/rules";

export const dynamic = "force-dynamic";

const STATUS = {
  bloquant: { label: "Bloquant : avis radiologue", cls: "st-block" },
  a_verifier: { label: "À vérifier", cls: "st-check" },
  pret: { label: "Prêt", cls: "st-ok" },
} as const;

const ANSWER_LABEL = { oui: "Oui", non: "Non", nsp: "Ne sait pas" } as const;

export default function Cabinet() {
  const dossiers = listDossiers();
  const count = (s: keyof typeof STATUS) => dossiers.filter((d) => d.evaluation.status === s).length;

  return (
    <section className="dashboard">
      <h1>Dossiers patients</h1>
      <div className="stats">
        {(Object.keys(STATUS) as (keyof typeof STATUS)[]).map((s) => (
          <div key={s} className={`stat ${STATUS[s].cls}`}>
            <span className="stat-n">{count(s)}</span>
            <span>{STATUS[s].label}</span>
          </div>
        ))}
      </div>

      {dossiers.map((d) => {
        const exam = getExam(d.examId);
        const st = STATUS[d.evaluation.status];
        return (
          <details key={d.id} className="dossier">
            <summary>
              <span className={`badge ${st.cls}`}>{st.label}</span>
              <strong>{d.patientName}</strong>
              <span className="muted">{d.examLabel}</span>
              <span className="muted right">
                {new Date(d.createdAt).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" })}
              </span>
            </summary>
            {d.evaluation.alerts.length > 0 && (
              <ul className="alerts">
                {d.evaluation.alerts.map((a, i) => (
                  <li key={i} className={a.level === "bloquant" ? "st-block" : "st-check"}>
                    {a.message}
                  </li>
                ))}
              </ul>
            )}
            {exam && (
              <table>
                <tbody>
                  {applicableQuestions(exam, d.answers).map((q) => (
                    <tr key={q.id}>
                      <td>{q.text}</td>
                      <td className="answer">{d.answers[q.id] ? ANSWER_LABEL[d.answers[q.id]] : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </details>
        );
      })}
    </section>
  );
}
