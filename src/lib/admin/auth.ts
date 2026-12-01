import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const COOKIE = "afd_admin";
const DUREE_S = 60 * 60 * 24 * 30; // 30 jours

function secret() {
  const s = process.env.ADMIN_SESSION_SECRET || `${process.env.ADMIN_PASSWORD ?? ""}|${process.env.GITHUB_TOKEN ?? ""}`;
  if (!process.env.ADMIN_PASSWORD) throw new Error("ADMIN_PASSWORD manquant");
  return s;
}

function egal(a: string, b: string) {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function signe(exp: number) {
  return createHmac("sha256", secret()).update(`admin:${exp}`).digest("base64url");
}

export function identifiantsValides(identifiant: string, motDePasse: string) {
  const user = process.env.ADMIN_USER ?? "admin";
  const pass = process.env.ADMIN_PASSWORD;
  if (!pass) return false;
  return egal(identifiant.trim().toLowerCase(), user.toLowerCase()) && egal(motDePasse, pass);
}

export function nouveauJeton() {
  const exp = Math.floor(Date.now() / 1000) + DUREE_S;
  return { valeur: `${exp}.${signe(exp)}`, maxAge: DUREE_S };
}

export async function estConnecte() {
  const v = (await cookies()).get(COOKIE)?.value;
  if (!v || !process.env.ADMIN_PASSWORD) return false;
  const [expStr, sig] = v.split(".");
  const exp = Number(expStr);
  if (!exp || !sig || exp < Date.now() / 1000) return false;
  return egal(sig, signe(exp));
}
