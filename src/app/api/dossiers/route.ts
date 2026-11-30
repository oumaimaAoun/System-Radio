import { NextResponse } from "next/server";
import { listDossiers } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(listDossiers());
}
