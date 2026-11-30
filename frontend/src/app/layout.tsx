import type { Metadata } from "next";
import Link from "next/link";
import { Activity } from "lucide-react";
import "./globals.css";

export const metadata: Metadata = {
  title: "RadioLien",
  description: "Assistant de parcours patient pour cabinet de radiologie",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body className="font-sans antialiased">
        <header className="border-b bg-card">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-3">
            <Link href="/" className="flex items-center gap-2 font-semibold text-primary">
              <Activity className="size-5" /> RadioLien
            </Link>
            <nav className="flex gap-4 text-sm">
              <Link href="/patient" className="hover:text-primary">Simulation patient</Link>
              <Link href="/cabinet" className="hover:text-primary">Tableau de bord cabinet</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
