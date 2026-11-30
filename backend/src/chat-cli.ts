/**
 * Conversation patient dans le terminal : npm run chat
 * Le backend doit être démarré (npm run dev) dans un autre terminal.
 */
import { createInterface } from "node:readline";
import { stdin, stdout } from "node:process";

const API = process.env.API_URL ?? `http://localhost:${process.env.PORT ?? 4000}`;

interface ChatResponse {
  sessionId: string;
  replies: string[];
  done: boolean;
  dossierId?: string;
}

async function send(sessionId?: string, message?: string): Promise<ChatResponse> {
  const res = await fetch(`${API}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, message }),
  });
  if (!res.ok) throw new Error(`Erreur ${res.status}`);
  return res.json() as Promise<ChatResponse>;
}

const show = (r: ChatResponse) => r.replies.forEach((t) => console.log(`\n🤖 ${t.replace(/\n/g, "\n   ")}`));

let r: ChatResponse;
try {
  r = await send();
} catch {
  console.error(`Impossible de joindre l'API sur ${API}. Lancez d'abord « npm run dev ».`);
  process.exit(1);
}

// Lecture ligne par ligne : fonctionne au clavier comme avec des réponses envoyées par un pipe.
const rl = createInterface({ input: stdin, terminal: stdin.isTTY });
const prompt = () => stdout.write("\n👤 ");
show(r);
prompt();
for await (const line of rl) {
  if (!stdin.isTTY) console.log(line); // affiche la réponse lue depuis le pipe
  r = await send(r.sessionId, line);
  show(r);
  if (r.done) break;
  prompt();
}
rl.close();
if (r.done) console.log(`\n✅ Dossier enregistré : ${API}/api/dossiers/${r.dossierId}`);
else console.log("\nConversation interrompue.");
