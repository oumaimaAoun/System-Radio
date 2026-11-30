/**
 * Catalogue des examens : questions de sécurité et consignes de préparation.
 *
 * IMPORTANT : ce contenu est un point de départ générique. Chaque cabinet
 * doit le relire et l'adapter à ses propres protocoles (durée de jeûne,
 * seuils de créatinine, etc.) avant toute utilisation avec de vrais patients.
 */

export type Answer = "oui" | "non" | "nsp"; // nsp = ne sait pas

/** bloquant : le radiologue doit décider avant de confirmer l'examen. */
export type AlertLevel = "bloquant" | "a_verifier";

export interface Alert {
  level: AlertLevel;
  message: string;
}

export interface Question {
  id: string;
  text: string;
  /** Alerte déclenchée si le patient répond « oui ». */
  alertIfYes?: Alert;
  /** Alerte déclenchée si le patient répond « non ». */
  alertIfNo?: Alert;
  /** Alerte déclenchée si le patient ne sait pas. Par défaut : à vérifier. */
  alertIfUnknown?: Alert;
  /** Consigne ajoutée au patient s'il répond « oui ». */
  instructionIfYes?: string;
  /** Consigne ajoutée au patient s'il répond « non ». */
  instructionIfNo?: string;
  /** La question n'est posée que si cette condition est vraie. */
  askIf?: (answers: Record<string, Answer>) => boolean;
}

export interface Exam {
  id: string;
  label: string;
  /** Mots-clés pour reconnaître l'examen dans un message ou une ordonnance. */
  keywords: string[];
  durationMinutes: number;
  instructions: string[];
  questions: Question[];
}

// ---------- Questions réutilisables ----------

const grossesse = (level: AlertLevel): Question => ({
  id: "grossesse",
  text: "Êtes-vous enceinte ou pourriez-vous l'être ?",
  alertIfYes: { level, message: "Grossesse déclarée ou possible" },
  alertIfUnknown: { level: "a_verifier", message: "Grossesse possible, non exclue" },
});

const examensAnterieurs: Question = {
  id: "examens_anterieurs",
  text: "Avez-vous déjà fait des examens de la même région (radio, scanner, IRM, échographie) ?",
  instructionIfYes:
    "Apportez vos anciens examens (images et comptes rendus) : ils servent à la comparaison.",
  alertIfUnknown: undefined,
};

const insuffisanceRenale: Question = {
  id: "insuffisance_renale",
  text: "Avez-vous une maladie des reins ou une insuffisance rénale ?",
  alertIfYes: { level: "a_verifier", message: "Insuffisance rénale déclarée" },
};

const diabete: Question = {
  id: "diabete",
  text: "Êtes-vous diabétique ?",
};

const metformine: Question = {
  id: "metformine",
  text: "Prenez-vous de la metformine (Glucophage, Stagid, ou un médicament associé) ?",
  askIf: (a) => a.diabete === "oui",
  alertIfYes: {
    level: "a_verifier",
    message: "Patient sous metformine : vérifier la fonction rénale",
  },
  instructionIfYes:
    "N'arrêtez pas votre traitement de vous-même : le radiologue vous dira quoi faire.",
};

const creatinine: Question = {
  id: "creatinine",
  text: "Avez-vous une prise de sang (créatinine) de moins de 3 mois ?",
  askIf: (a) =>
    a.insuffisance_renale === "oui" ||
    a.insuffisance_renale === "nsp" ||
    a.diabete === "oui",
  alertIfNo: { level: "a_verifier", message: "Créatinine récente manquante" },
  instructionIfYes: "Apportez le résultat de votre dosage de créatinine.",
  instructionIfNo:
    "Faites un dosage de créatinine avant l'examen et apportez le résultat.",
};

// ---------- Catalogue ----------

export const EXAMS: Exam[] = [
  {
    id: "scanner_injecte",
    label: "Scanner avec injection",
    // Chaque mot-clé peut contenir plusieurs mots : tous doivent être présents.
    keywords: [
      "scanner inject", // injection, injecté, injectée
      "scanner contraste",
      "scanner iode",
      "tdm inject",
      "tdm contraste",
      "angioscanner",
      "uroscanner",
    ],
    durationMinutes: 30,
    instructions: [
      "Venez à jeun depuis 3 heures (pas de repas). Vous pouvez boire de l'eau.",
      "Prenez vos médicaments habituels, sauf avis contraire du radiologue.",
      "Apportez votre ordonnance et votre carte de mutuelle / assurance.",
    ],
    questions: [
      grossesse("bloquant"),
      {
        id: "allergie_iode",
        text: "Avez-vous déjà fait une réaction (allergie) à un produit de contraste iodé ?",
        alertIfYes: {
          level: "bloquant",
          message: "Antécédent de réaction au produit de contraste iodé",
        },
      },
      {
        id: "allergies_severes",
        text: "Avez-vous de l'asthme ou d'autres allergies sévères ?",
        alertIfYes: { level: "a_verifier", message: "Asthme ou allergies sévères" },
      },
      insuffisanceRenale,
      diabete,
      metformine,
      creatinine,
      {
        id: "thyroide",
        text: "Avez-vous une maladie de la thyroïde (hyperthyroïdie) ?",
        alertIfYes: { level: "a_verifier", message: "Pathologie thyroïdienne" },
      },
      examensAnterieurs,
    ],
  },
  {
    id: "scanner_sans",
    label: "Scanner sans injection",
    keywords: ["scanner", "tdm", "tomodensitometrie"],
    durationMinutes: 15,
    instructions: [
      "Aucune préparation particulière n'est nécessaire.",
      "Apportez votre ordonnance et votre carte de mutuelle / assurance.",
    ],
    questions: [grossesse("bloquant"), examensAnterieurs],
  },
  {
    id: "irm",
    label: "IRM",
    keywords: ["irm", "resonance", "imagerie par resonance"],
    durationMinutes: 30,
    instructions: [
      "Retirez tout objet métallique (bijoux, montre, piercings, épingles) avant l'examen.",
      "Venez sans maquillage et retirez les patchs médicamenteux (ils peuvent contenir du métal).",
      "Apportez la carte de tout implant ou prothèse que vous portez.",
      "Apportez votre ordonnance et votre carte de mutuelle / assurance.",
    ],
    questions: [
      {
        id: "pacemaker",
        text: "Avez-vous un pacemaker (stimulateur cardiaque) ou un défibrillateur ?",
        alertIfYes: { level: "bloquant", message: "Pacemaker ou défibrillateur" },
        alertIfUnknown: { level: "bloquant", message: "Pacemaker non exclu" },
      },
      {
        id: "implant_actif",
        text: "Avez-vous un neurostimulateur, un implant cochléaire (oreille) ou une pompe implantée ?",
        alertIfYes: { level: "bloquant", message: "Implant électronique actif" },
        alertIfUnknown: { level: "bloquant", message: "Implant actif non exclu" },
      },
      {
        id: "eclats_metalliques",
        text: "Avez-vous déjà reçu des éclats métalliques, notamment dans les yeux (soudure, meulage) ?",
        alertIfYes: { level: "bloquant", message: "Éclats métalliques possibles (yeux)" },
      },
      {
        id: "implants",
        text: "Avez-vous une prothèse, une valve cardiaque, des clips chirurgicaux ou du matériel métallique opéré ?",
        alertIfYes: {
          level: "a_verifier",
          message: "Implant ou matériel chirurgical : vérifier la compatibilité IRM",
        },
        instructionIfYes: "Apportez impérativement la carte ou le compte rendu opératoire de cet implant.",
      },
      {
        id: "claustrophobie",
        text: "Êtes-vous claustrophobe (peur des espaces fermés) ?",
        alertIfYes: { level: "a_verifier", message: "Claustrophobie" },
        alertIfUnknown: undefined,
      },
      grossesse("a_verifier"),
      insuffisanceRenale,
      examensAnterieurs,
    ],
  },
  {
    id: "echo_pelvienne",
    label: "Échographie pelvienne",
    keywords: ["pelvienne", "pelvis", "vesicale", "uterus", "ovaire", "prostate"],
    durationMinutes: 20,
    instructions: [
      "Venez avec la vessie pleine : buvez 1 litre d'eau 1 heure avant l'examen et n'urinez pas.",
      "Apportez votre ordonnance et votre carte de mutuelle / assurance.",
    ],
    questions: [examensAnterieurs],
  },
  {
    id: "echo_abdo",
    label: "Échographie abdominale",
    keywords: ["echographie", "echo", "abdominale", "abdomen", "foie", "vesicule"],
    durationMinutes: 20,
    instructions: [
      "Venez à jeun depuis 6 heures (ni repas, ni café, ni chewing-gum). Ne fumez pas.",
      "Prenez vos médicaments habituels avec un peu d'eau.",
      "Apportez votre ordonnance et votre carte de mutuelle / assurance.",
    ],
    questions: [examensAnterieurs],
  },
  {
    id: "mammographie",
    label: "Mammographie",
    keywords: ["mammographie", "mammo", "sein", "seins", "mammaire"],
    durationMinutes: 20,
    instructions: [
      "Le jour de l'examen, ne mettez ni déodorant, ni crème, ni talc sur les seins et les aisselles.",
      "Si possible, évitez la semaine qui précède vos règles (seins moins sensibles).",
      "Apportez votre ordonnance et votre carte de mutuelle / assurance.",
    ],
    questions: [
      grossesse("a_verifier"),
      {
        id: "allaitement",
        text: "Allaitez-vous actuellement ?",
        alertIfYes: { level: "a_verifier", message: "Allaitement en cours" },
      },
      {
        id: "protheses_mammaires",
        text: "Avez-vous des prothèses mammaires ?",
        alertIfYes: { level: "a_verifier", message: "Prothèses mammaires : technique adaptée" },
      },
      {
        ...examensAnterieurs,
        text: "Avez-vous déjà fait des mammographies ou échographies des seins ?",
        instructionIfYes:
          "Apportez TOUTES vos anciennes mammographies et échographies : la comparaison est essentielle.",
      },
    ],
  },
  {
    id: "radiographie",
    label: "Radiographie standard",
    keywords: ["radio", "radiographie", "rx", "thorax", "poumons", "genou", "rachis", "bassin"],
    durationMinutes: 10,
    instructions: [
      "Aucune préparation particulière n'est nécessaire.",
      "Retirez les bijoux et objets métalliques de la zone à radiographier.",
      "Apportez votre ordonnance et votre carte de mutuelle / assurance.",
    ],
    questions: [grossesse("a_verifier"), examensAnterieurs],
  },
];

export function getExam(id: string): Exam | undefined {
  return EXAMS.find((e) => e.id === id);
}

export function normalize(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Reconnaît l'examen dans un texte libre (message du patient, et plus tard
 * texte extrait d'une ordonnance). Le catalogue est ordonné du plus précis
 * au plus général : « scanner avec injection » passe avant « scanner ».
 */
export function detectExam(text: string): Exam | undefined {
  const words = normalize(text).split(" ");
  // Un mot du texte correspond s'il commence par le mot-clé (« injecte » ↔ « injectee »).
  const has = (k: string) => words.some((w) => w.startsWith(k));
  return EXAMS.find((exam) =>
    exam.keywords.some((k) => normalize(k).split(" ").every(has)),
  );
}
