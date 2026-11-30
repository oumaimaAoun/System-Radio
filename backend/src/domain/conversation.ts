/**
 * Moteur de conversation patient, indépendant du canal.
 *
 * Il reçoit un état + un message texte et renvoie le nouvel état + les
 * réponses à envoyer. Le même moteur servira pour la simulation web
 * aujourd'hui et pour WhatsApp à l'étape suivante.
 */
import { EXAMS, detectExam, getExam, normalize, type Answer } from "./exams.js";
import { applicableQuestions, evaluate, type Evaluation } from "./rules.js";

export interface ConversationState {
  step: "nom" | "examen" | "question" | "termine";
  patientName?: string;
  examId?: string;
  answers: Record<string, Answer>;
}

export interface CompletedDossier {
  patientName: string;
  examId: string;
  examLabel: string;
  answers: Record<string, Answer>;
  evaluation: Evaluation;
}

export interface Turn {
  state: ConversationState;
  replies: string[];
  completed?: CompletedDossier;
}

/** « Scanner avec injection » → « scanner avec injection », mais « IRM » reste « IRM ». */
const lowerFirst = (s: string) => (/^[A-ZÀ-Ý]{2}/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));

const ANSWER_HINT = "Répondez 1 = Oui, 2 = Non, 3 = Je ne sais pas.";

export function startConversation(cabinetName = "votre cabinet de radiologie"): Turn {
  return {
    state: { step: "nom", answers: {} },
    replies: [
      `Bonjour, ici l'assistant de ${cabinetName}. Je vais vous aider à préparer votre examen.`,
      "Quel est votre nom et prénom ?",
    ],
  };
}

export function parseAnswer(text: string): Answer | undefined {
  const t = normalize(text);
  if (["1", "oui", "o", "yes", "ouais", "wah", "iyeh", "na3am", "naam"].includes(t)) return "oui";
  if (["2", "non", "n", "no", "la", "lla"].includes(t)) return "non";
  if (["3", "nsp", "je ne sais pas", "sais pas", "je sais pas", "ne sais pas"].includes(t)) return "nsp";
  return undefined;
}

function examMenu(): string {
  return [
    "Quel examen devez-vous passer ? Envoyez le numéro ou le nom :",
    ...EXAMS.map((e, i) => `${i + 1}. ${e.label}`),
  ].join("\n");
}

/** Prochaine question non répondue, ou undefined si tout est répondu. */
function nextQuestion(state: ConversationState) {
  const exam = getExam(state.examId!)!;
  return applicableQuestions(exam, state.answers).find((q) => !(q.id in state.answers));
}

function finish(state: ConversationState): Turn {
  const exam = getExam(state.examId!)!;
  const evaluation = evaluate(exam, state.answers);
  const done: ConversationState = { ...state, step: "termine" };

  const replies = [
    `Merci ${state.patientName}. Voici comment vous préparer pour votre ${lowerFirst(exam.label)} (durée environ ${exam.durationMinutes} min) :\n` +
      evaluation.instructions.map((i) => `• ${i}`).join("\n"),
  ];
  if (evaluation.status !== "pret") {
    replies.push(
      "Certaines de vos réponses doivent être vues par le radiologue. Le cabinet vous recontactera avant l'examen si nécessaire.",
    );
  }
  replies.push("Vous recevrez un rappel la veille. À bientôt !");

  return {
    state: done,
    replies,
    completed: {
      patientName: state.patientName!,
      examId: exam.id,
      examLabel: exam.label,
      answers: state.answers,
      evaluation,
    },
  };
}

function askNextOrFinish(state: ConversationState, prefix: string[] = []): Turn {
  const q = nextQuestion(state);
  if (!q) {
    const t = finish(state);
    return { ...t, replies: [...prefix, ...t.replies] };
  }
  return { state: { ...state, step: "question" }, replies: [...prefix, `${q.text}\n${ANSWER_HINT}`] };
}

export function handleMessage(state: ConversationState, text: string): Turn {
  const message = text.trim();

  switch (state.step) {
    case "nom": {
      if (message.length < 2) return { state, replies: ["Merci d'indiquer votre nom et prénom."] };
      return {
        state: { ...state, step: "examen", patientName: message },
        replies: [examMenu()],
      };
    }

    case "examen": {
      const n = Number.parseInt(message, 10);
      const exam =
        String(n) === message && n >= 1 && n <= EXAMS.length ? EXAMS[n - 1] : detectExam(message);
      if (!exam) return { state, replies: ["Je n'ai pas reconnu l'examen.", examMenu()] };
      return askNextOrFinish({ ...state, examId: exam.id }, [`Examen : ${exam.label}. Quelques questions de sécurité :`]);
    }

    case "question": {
      const q = nextQuestion(state);
      const answer = parseAnswer(message);
      if (!q) return finish(state);
      if (!answer) return { state, replies: [`Je n'ai pas compris. ${q.text}\n${ANSWER_HINT}`] };
      return askNextOrFinish({ ...state, answers: { ...state.answers, [q.id]: answer } });
    }

    case "termine":
      return {
        state,
        replies: ["Votre dossier est complet. Pour toute question, contactez le secrétariat du cabinet."],
      };
  }
}
