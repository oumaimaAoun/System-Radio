"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertTriangle, Check, Phone, RefreshCw, ShieldAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  ANSWER_LABEL,
  DECISION_LABEL,
  STATUS_LABEL,
  STATUS_STYLE,
  api,
  type Decision,
  type Dossier,
  type Status,
} from "@/lib/api";
import { cn } from "@/lib/utils";

type Filter = "a_traiter" | "traites" | "tous";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });

export default function Cabinet() {
  const [dossiers, setDossiers] = useState<Dossier[]>([]);
  const [selectedId, setSelectedId] = useState<string>();
  const [filter, setFilter] = useState<Filter>("a_traiter");
  const [error, setError] = useState<string>();
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setDossiers(await api.dossiers());
      setError(undefined);
    } catch {
      setError("Impossible de joindre le serveur. Vérifiez que le backend est démarré.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const pending = dossiers.filter((d) => d.decision === "en_attente");
  const visible = useMemo(
    () =>
      filter === "tous" ? dossiers : filter === "a_traiter" ? pending : dossiers.filter((d) => d.decision !== "en_attente"),
    [dossiers, pending, filter],
  );
  const selected = dossiers.find((d) => d._id === selectedId) ?? visible[0];
  const count = (s: Status) => pending.filter((d) => d.status === s).length;

  function onUpdated(d: Dossier) {
    setDossiers((all) => all.map((x) => (x._id === d._id ? d : x)));
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold tracking-tight">Dossiers patients</h1>
        <Button variant="outline" size="sm" onClick={() => void load()} disabled={loading}>
          <RefreshCw className={cn(loading && "animate-spin")} /> Actualiser
        </Button>
      </div>

      {error && (
        <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        {(["bloquant", "a_verifier", "pret"] as Status[]).map((s) => (
          <div key={s} className={cn("rounded-xl border p-4", STATUS_STYLE[s])}>
            <p className="text-3xl font-bold">{count(s)}</p>
            <p className="text-sm font-medium">{STATUS_LABEL[s]} · en attente</p>
          </div>
        ))}
      </div>

      <Tabs value={filter} onValueChange={(v) => setFilter(v as Filter)}>
        <TabsList>
          <TabsTrigger value="a_traiter">À traiter ({pending.length})</TabsTrigger>
          <TabsTrigger value="traites">Traités</TabsTrigger>
          <TabsTrigger value="tous">Tous</TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className="space-y-2">
          {visible.length === 0 && !loading && (
            <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              Aucun dossier ici.
            </p>
          )}
          {visible.map((d) => (
            <button
              key={d._id}
              onClick={() => setSelectedId(d._id)}
              className={cn(
                "w-full rounded-lg border bg-card p-3 text-left transition-colors hover:border-primary",
                selected?._id === d._id && "border-primary ring-2 ring-primary/20",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{d.patientName}</span>
                <Badge variant="outline" className={STATUS_STYLE[d.status]}>
                  {STATUS_LABEL[d.status]}
                </Badge>
              </div>
              <div className="mt-1 flex items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>{d.examLabel}</span>
                <span>{d.decision !== "en_attente" ? DECISION_LABEL[d.decision] : formatDate(d.createdAt)}</span>
              </div>
            </button>
          ))}
        </div>

        {selected && <DossierDetail key={selected._id} dossier={selected} onUpdated={onUpdated} />}
      </div>
    </section>
  );
}

function DossierDetail({ dossier: d, onUpdated }: { dossier: Dossier; onUpdated: (d: Dossier) => void }) {
  const [note, setNote] = useState(d.note);
  const [saving, setSaving] = useState<Decision>();
  const [error, setError] = useState<string>();

  async function decide(decision: Decision) {
    setSaving(decision);
    setError(undefined);
    try {
      onUpdated(await api.review(d._id, { decision, note }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Erreur");
    } finally {
      setSaving(undefined);
    }
  }

  return (
    <Card className="gap-4">
      <CardHeader>
        <CardTitle className="flex flex-wrap items-center gap-2 text-lg">
          {d.patientName}
          <Badge variant="outline" className={STATUS_STYLE[d.status]}>
            {STATUS_LABEL[d.status]}
          </Badge>
          {d.decision !== "en_attente" && <Badge variant="secondary">{DECISION_LABEL[d.decision]}</Badge>}
        </CardTitle>
        <CardDescription>
          {d.examLabel} · reçu le {formatDate(d.createdAt)}
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {d.alerts.length > 0 && (
          <ul className="space-y-2">
            {d.alerts.map((a, i) => (
              <li
                key={i}
                className={cn(
                  "flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium",
                  STATUS_STYLE[a.level],
                )}
              >
                {a.level === "bloquant" ? <ShieldAlert className="size-4" /> : <AlertTriangle className="size-4" />}
                {a.message}
              </li>
            ))}
          </ul>
        )}

        <div>
          <h3 className="mb-2 text-sm font-semibold">Réponses du patient</h3>
          <Table>
            <TableBody>
              {d.responses.map((r) => (
                <TableRow key={r.questionId}>
                  <TableCell className="whitespace-normal">{r.question}</TableCell>
                  <TableCell
                    className={cn(
                      "text-right font-semibold",
                      r.answer === "oui" && "text-primary",
                      r.answer === "nsp" && "text-amber-700 dark:text-amber-300",
                    )}
                  >
                    {ANSWER_LABEL[r.answer]}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <details className="text-sm">
          <summary className="cursor-pointer font-semibold">Consignes envoyées au patient</summary>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
            {d.instructions.map((i) => (
              <li key={i}>{i}</li>
            ))}
          </ul>
        </details>

        <div className="space-y-2">
          <label htmlFor="note" className="text-sm font-semibold">
            Note du radiologue
          </label>
          <Textarea
            id="note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Ex. : prémédication prévue, créatinine reçue, appeler la veille…"
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => decide("valide")} disabled={!!saving}>
              <Check /> Valider l&apos;examen
            </Button>
            <Button variant="outline" onClick={() => decide("a_rappeler")} disabled={!!saving}>
              <Phone /> Patient à rappeler
            </Button>
            {d.decision !== "en_attente" && (
              <Button variant="ghost" onClick={() => decide("en_attente")} disabled={!!saving}>
                Remettre en attente
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
