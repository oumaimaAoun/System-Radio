"use client";

import { useEffect, useRef, useState } from "react";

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
  const endRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  async function send(message?: string, sid = sessionId) {
    setBusy(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sid, message }),
      });
      const data = (await res.json()) as { sessionId: string; replies: string[]; done: boolean };
      setSessionId(data.sessionId);
      setDone(data.done);
      setMessages((m) => [...m, ...data.replies.map((text) => ({ from: "bot" as const, text }))]);
    } finally {
      setBusy(false);
    }
  }

  function restart() {
    setMessages([]);
    setDone(false);
    setSessionId(undefined);
    send(undefined, undefined);
  }

  useEffect(() => {
    if (started.current) return; // évite le double appel en mode strict
    started.current = true;
    send();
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
    send(text);
  }

  return (
    <section className="phone">
      <div className="phone-header">
        <strong>Cabinet de radiologie</strong>
        <span>assistant automatique</span>
      </div>
      <div className="chat">
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.from}`}>
            {m.text}
          </div>
        ))}
        {busy && <div className="bubble bot typing">…</div>}
        <div ref={endRef} />
      </div>
      {done ? (
        <div className="chat-done">
          Dossier envoyé au cabinet. <a href="/cabinet">Voir le tableau de bord</a> ·{" "}
          <button onClick={restart}>Nouveau patient</button>
        </div>
      ) : (
        <form className="composer" onSubmit={submit}>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Écrire un message"
            aria-label="Message"
            autoFocus
          />
          <button type="submit" disabled={busy || !input.trim()}>
            Envoyer
          </button>
        </form>
      )}
    </section>
  );
}
