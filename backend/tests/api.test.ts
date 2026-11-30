import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import { createApp } from "../src/app.js";
import { Dossier } from "../src/models/Dossier.js";

let mongo: MongoMemoryServer;
const app = createApp({ frontendUrl: "http://localhost:3000" });

beforeAll(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongo.stop();
});
beforeEach(async () => {
  await mongoose.connection.db!.dropDatabase();
});

async function converse(messages: string[]) {
  const start = await request(app).post("/api/chat").send({}).expect(201);
  const sessionId = start.body.sessionId as string;
  let last = start.body;
  for (const message of messages) {
    last = (await request(app).post("/api/chat").send({ sessionId, message }).expect(200)).body;
  }
  return last;
}

describe("API", () => {
  it("health indique la base connectée", async () => {
    const res = await request(app).get("/api/health").expect(200);
    expect(res.body).toEqual({ ok: true, db: "connectée" });
  });

  it("une conversation complète crée un dossier en base", async () => {
    const end = await converse(["Karim B.", "IRM du genou", "oui", "non", "non", "non", "non", "non", "non", "non"]);
    expect(end.done).toBe(true);
    expect(end.dossierId).toBeTruthy();

    const d = (await request(app).get(`/api/dossiers/${end.dossierId}`).expect(200)).body;
    expect(d).toMatchObject({ patientName: "Karim B.", examId: "irm", status: "bloquant", decision: "en_attente" });
    expect(d.responses[0]).toEqual({
      questionId: "pacemaker",
      question: expect.stringContaining("pacemaker"),
      answer: "oui",
    });
  });

  it("la conversation survit entre deux requêtes (session en base)", async () => {
    const start = await request(app).post("/api/chat").send({}).expect(201);
    await request(app).post("/api/chat").send({ sessionId: start.body.sessionId, message: "Ali" });
    const res = await request(app).post("/api/chat").send({ sessionId: start.body.sessionId, message: "5" });
    expect(res.body.replies.join(" ")).toContain("Échographie abdominale");
  });

  it("liste triée par gravité et statistiques", async () => {
    await converse(["Amina A.", "echo abdominale", "non"]);
    await converse(["Brahim B.", "IRM", "oui", "non", "non", "non", "non", "non", "non", "non"]);
    const list = (await request(app).get("/api/dossiers").expect(200)).body;
    expect(list.map((d: { status: string }) => d.status)).toEqual(["bloquant", "pret"]);
    const stats = (await request(app).get("/api/dossiers/stats").expect(200)).body;
    expect(stats).toEqual({ bloquant: 1, a_verifier: 0, pret: 1 });
  });

  it("le cabinet valide un dossier", async () => {
    const end = await converse(["Chaima C.", "echo abdominale", "non"]);
    const res = await request(app)
      .patch(`/api/dossiers/${end.dossierId}`)
      .send({ decision: "valide", note: "OK pour demain" })
      .expect(200);
    expect(res.body).toMatchObject({ decision: "valide", note: "OK pour demain" });
    expect(await Dossier.countDocuments({ decision: "en_attente" })).toBe(0);
  });

  it("refuse une décision invalide et un identifiant inconnu", async () => {
    const end = await converse(["Driss D.", "echo abdominale", "non"]);
    await request(app).patch(`/api/dossiers/${end.dossierId}`).send({ decision: "nimporte" }).expect(400);
    await request(app).get("/api/dossiers/pas-un-id").expect(404);
    await request(app).get("/api/dossiers/507f1f77bcf86cd799439011").expect(404);
  });
});
