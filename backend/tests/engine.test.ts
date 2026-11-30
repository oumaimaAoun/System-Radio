import { describe, expect, it } from "vitest";
import { detectExam, getExam } from "../src/domain/exams";
import { applicableQuestions, evaluate } from "../src/domain/rules";
import { handleMessage, parseAnswer, startConversation, type ConversationState } from "../src/domain/conversation";

describe("détection de l'examen", () => {
  it.each([
    ["IRM du genou gauche", "irm"],
    ["Scanner thoraco-abdominal avec injection", "scanner_injecte"],
    ["TDM cérébrale injectée", "scanner_injecte"],
    ["scanner des sinus", "scanner_sans"],
    ["Échographie abdominale", "echo_abdo"],
    ["echo pelvienne", "echo_pelvienne"],
    ["Mammographie bilatérale", "mammographie"],
    ["Radio du thorax", "radiographie"],
  ])("%s → %s", (text, id) => {
    expect(detectExam(text)?.id).toBe(id);
  });

  it("ne devine pas un texte sans examen", () => {
    expect(detectExam("bonjour")).toBeUndefined();
  });
});

describe("évaluation des réponses", () => {
  const irm = getExam("irm")!;
  const scanner = getExam("scanner_injecte")!;

  it("pacemaker en IRM → bloquant", () => {
    expect(evaluate(irm, { pacemaker: "oui" }).status).toBe("bloquant");
  });

  it("pacemaker incertain en IRM → bloquant", () => {
    expect(evaluate(irm, { pacemaker: "nsp" }).status).toBe("bloquant");
  });

  it("IRM sans risque → prêt", () => {
    const answers = Object.fromEntries(irm.questions.map((q) => [q.id, "non" as const]));
    expect(evaluate(irm, answers)).toMatchObject({ status: "pret", alerts: [] });
  });

  it("la question metformine n'est posée qu'aux diabétiques", () => {
    expect(applicableQuestions(scanner, { diabete: "non" }).map((q) => q.id)).not.toContain("metformine");
    expect(applicableQuestions(scanner, { diabete: "oui" }).map((q) => q.id)).toContain("metformine");
  });

  it("diabétique sans créatinine → à vérifier, avec consigne", () => {
    const r = evaluate(scanner, { diabete: "oui", metformine: "non", creatinine: "non" });
    expect(r.status).toBe("a_verifier");
    expect(r.instructions.some((i) => i.includes("créatinine"))).toBe(true);
  });

  it("« ne sait pas » sur les examens antérieurs reste neutre", () => {
    expect(evaluate(getExam("echo_abdo")!, { examens_anterieurs: "nsp" }).status).toBe("pret");
  });
});

describe("conversation", () => {
  it("comprend oui / non / ne sait pas", () => {
    expect(parseAnswer("Oui")).toBe("oui");
    expect(parseAnswer("2")).toBe("non");
    expect(parseAnswer("je ne sais pas")).toBe("nsp");
    expect(parseAnswer("peut-être demain")).toBeUndefined();
  });

  it("déroule un parcours complet d'échographie abdominale", () => {
    let state: ConversationState = startConversation().state;
    const say = (text: string) => {
      const t = handleMessage(state, text);
      state = t.state;
      return t;
    };

    say("Fatima Z.");
    expect(say("échographie abdominale").replies.join(" ")).toContain("examens");
    const end = say("oui");

    expect(state.step).toBe("termine");
    expect(end.completed).toMatchObject({ patientName: "Fatima Z.", examId: "echo_abdo" });
    expect(end.replies.join(" ")).toContain("à jeun");
    expect(end.replies.join(" ")).toContain("anciens examens");
  });

  it("repose la question si la réponse est incompréhensible", () => {
    let state = handleMessage(startConversation().state, "Ali B.").state;
    state = handleMessage(state, "3").state; // IRM
    const t = handleMessage(state, "euh");
    expect(t.replies[0]).toContain("pas compris");
    expect(t.state.answers).toEqual({});
  });
});
