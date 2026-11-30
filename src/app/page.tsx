import Link from "next/link";

export default function Home() {
  return (
    <section className="home">
      <h1>RadioLien — prototype</h1>
      <p>
        Le patient prépare son examen par messagerie : questions de sécurité adaptées à l&apos;examen,
        consignes de préparation, et le cabinet voit tout de suite les dossiers à vérifier.
      </p>
      <div className="cards">
        <Link href="/patient" className="card">
          <h2>1. Côté patient</h2>
          <p>Simulation de la conversation WhatsApp.</p>
        </Link>
        <Link href="/cabinet" className="card">
          <h2>2. Côté cabinet</h2>
          <p>Dossiers triés : bloquants, à vérifier, prêts.</p>
        </Link>
      </div>
      <p className="disclaimer">
        Prototype de démonstration. Les questions et consignes sont génériques et doivent être validées
        par les radiologues du cabinet avant toute utilisation réelle.
      </p>
    </section>
  );
}
