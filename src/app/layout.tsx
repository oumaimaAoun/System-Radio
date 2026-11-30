import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "RadioLien",
  description: "Assistant de parcours patient pour cabinet de radiologie",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <header className="topbar">
          <Link href="/" className="brand">RadioLien</Link>
          <nav>
            <Link href="/patient">Simulation patient</Link>
            <Link href="/cabinet">Tableau de bord cabinet</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
