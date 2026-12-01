import { NextResponse } from "next/server";
import { COOKIE, identifiantsValides, nouveauJeton } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const { identifiant = "", motDePasse = "" } = await req.json().catch(() => ({}));
  if (!process.env.ADMIN_PASSWORD || !process.env.GITHUB_TOKEN) {
    return NextResponse.json({ erreur: "L'espace admin n'est pas encore configuré. Prévenez Babacar." }, { status: 503 });
  }
  if (!identifiantsValides(String(identifiant), String(motDePasse))) {
    await new Promise((r) => setTimeout(r, 1200)); // ralentit les essais au hasard
    return NextResponse.json({ erreur: "Identifiant ou mot de passe incorrect." }, { status: 401 });
  }
  const { valeur, maxAge } = nouveauJeton();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, valeur, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge });
  return res;
}
