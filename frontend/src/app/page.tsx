import Link from "next/link";
import { ClipboardList, MessageCircle } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function Home() {
  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">RadioLien</h1>
        <p className="max-w-2xl text-muted-foreground">
          Le patient prépare son examen par messagerie : questions de sécurité adaptées à l&apos;examen et
          consignes de préparation. Le cabinet voit tout de suite les dossiers à vérifier.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Link href="/patient">
          <Card className="h-full transition-colors hover:border-primary">
            <CardHeader>
              <MessageCircle className="size-6 text-primary" />
              <CardTitle>Côté patient</CardTitle>
              <CardDescription>Simulation de la conversation WhatsApp.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
        <Link href="/cabinet">
          <Card className="h-full transition-colors hover:border-primary">
            <CardHeader>
              <ClipboardList className="size-6 text-primary" />
              <CardTitle>Côté cabinet</CardTitle>
              <CardDescription>Dossiers triés par gravité, relecture et décision.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>
      <p className="text-sm text-muted-foreground">
        Prototype de démonstration : les questions et consignes médicales doivent être validées par les
        radiologues du cabinet avant toute utilisation réelle.
      </p>
    </section>
  );
}
