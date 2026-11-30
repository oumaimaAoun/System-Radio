export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export type Status = "bloquant" | "a_verifier" | "pret";
export type Decision = "en_attente" | "valide" | "a_rappeler";

export interface Dossier {
  _id: string;
  patientName: string;
  examId: string;
  examLabel: string;
  responses: { questionId: string; question: string; answer: "oui" | "non" | "nsp" }[];
  status: Status;
  alerts: { level: "bloquant" | "a_verifier"; message: string }[];
  instructions: string[];
  decision: Decision;
  note: string;
  createdAt: string;
  reviewedAt?: string;
}

export interface ChatResponse {
  sessionId: string;
  replies: string[];
  done: boolean;
  dossierId?: string;
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "Content-Type": "application/json", ...init?.headers },
    cache: "no-store",
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? `Erreur ${res.status}`);
  }
  return res.json() as Promise<T>;
}

export const api = {
  chat: (sessionId?: string, message?: string) =>
    call<ChatResponse>("/api/chat", { method: "POST", body: JSON.stringify({ sessionId, message }) }),
  dossiers: () => call<Dossier[]>("/api/dossiers"),
  stats: () => call<Record<Status, number>>("/api/dossiers/stats"),
  review: (id: string, body: { decision?: Decision; note?: string }) =>
    call<Dossier>(`/api/dossiers/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
};

export const STATUS_LABEL: Record<Status, string> = {
  bloquant: "Bloquant",
  a_verifier: "À vérifier",
  pret: "Prêt",
};

/** Couleurs des statuts (classes Tailwind), lisibles en clair comme en sombre. */
export const STATUS_STYLE: Record<Status, string> = {
  bloquant: "bg-red-100 text-red-800 border-red-200 dark:bg-red-950 dark:text-red-200 dark:border-red-900",
  a_verifier: "bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-900",
  pret: "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-900",
};

export const DECISION_LABEL: Record<Decision, string> = {
  en_attente: "En attente",
  valide: "Validé",
  a_rappeler: "À rappeler",
};

export const ANSWER_LABEL = { oui: "Oui", non: "Non", nsp: "Ne sait pas" } as const;
