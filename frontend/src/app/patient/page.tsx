"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RotateCcw, SendHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

interface Msg {
  from: "bot" | "patient";
  text: string;
}

export default function PatientChat() {
  const [sessionId, setSessionId] = useState<string>();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const endRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  async function send(message?: string, sid = sessionId) {
    setBusy(true);
    setError(undefined);
    try {
      const data = await api.chat(sid, message);
      setSessionId(data.sessionId);
      setDone(data.done);
      setMessages((m) => [...m, ...data.replies.map((text) => ({ from: "bot" as const, text }))]);
    } catch {
      setError("Impossible de joindre le serveur. Vérifiez que le backend est démarré.");
    } finally {
      setBusy(false);
    }
  }

  function restart() {
    setMessages([]);
    setDone(false);
    setSessionId(undefined);
    void send(undefined, undefined);
  }

  useEffect(() => {
    if (started.current) return; // évite le double appel en mode strict
    started.current = true;
    void send();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy) return;
    setMessages((m) => [...m, { from: "patient", text }]);
    setInput("");
    void send(text);
  }

  return (
    <Card className="mx-auto flex h-[calc(100vh-9rem)] min-h-[480px] max-w-md flex-col gap-0 overflow-hidden py-0">
      <div className="bg-primary px-4 py-3 text-primary-foreground">
        <p className="font-semibold">Cabinet de radiologie</p>
        <p className="text-xs opacity-80">assistant automatique</p>
      </div>

      <div className="flex flex-1 flex-col gap-2 overflow-y-auto bg-muted/60 p-3">
        {messages.map((m, i) => (
          <div
            key={i}
            className={cn(
              "max-w-[85%] whitespace-pre-wrap rounded-lg px-3 py-2 text-sm leading-relaxed shadow-xs",
              m.from === "bot"
                ? "self-start bg-card"
                : "self-end bg-emerald-100 text-emerald-950 dark:bg-emerald-900 dark:text-emerald-50",
            )}
          >
            {m.text}
          </div>
        ))}
        {busy && <div className="self-start rounded-lg bg-card px-3 py-2 text-sm text-muted-foreground">…</div>}
        {error && (
          <div className="self-center rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</div>
        )}
        <div ref={endRef} />
      </div>

      {done ? (
        <div className="flex flex-wrap items-center justify-center gap-2 border-t p-3 text-sm">
          <span>Dossier envoyé au cabinet.</span>
          <Button asChild variant="link" size="sm" className="px-0">
            <Link href="/cabinet">Voir le tableau de bord</Link>
          </Button>
          <Button size="sm" variant="outline" onClick={restart}>
            <RotateCcw /> Nouveau patient
          </Button>
        </div>
      ) : (
        <form className="flex gap-2 border-t p-3" onSubmit={submit}>
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Écrire un message"
            aria-label="Message"
            autoFocus
          />
          <Button type="submit" size="icon" disabled={busy || !input.trim()} aria-label="Envoyer">
            <SendHorizontal />
          </Button>
        </form>
      )}
    </Card>
  );
}
