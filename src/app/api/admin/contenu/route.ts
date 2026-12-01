import { NextResponse } from "next/server";
import { estConnecte } from "@/lib/admin/auth";
import { ConflitError, ecrireFichier, lireFichier } from "@/lib/admin/github";
import { valider } from "@/lib/admin/validation";

export const dynamic = "force-dynamic";

const FORMULES = "src/content/formules.json";
const VERSETS = "src/content/versets.json";

const nonConnecte = () => NextResponse.json({ erreur: "Session expirée, reconnectez-vous." }, { status: 401 });

export async function GET() {
  if (!(await estConnecte())) return nonConnecte();
  try {
    const [f, v] = await Promise.all([lireFichier(FORMULES), lireFichier(VERSETS)]);
    return NextResponse.json({ formules: f.data, versets: v.data, shas: { formules: f.sha, versets: v.sha } });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ erreur: "Impossible de charger le contenu pour le moment. Réessayez dans un instant." }, { status: 502 });
  }
}

export async function PUT(req: Request) {
  if (!(await estConnecte())) return nonConnecte();
  const corps = await req.json().catch(() => null);
  let contenu;
  try {
    contenu = valider(corps);
  } catch (e) {
    return NextResponse.json({ erreur: (e as Error).message }, { status: 400 });
  }
  try {
    // On relit la version en ligne : on n'écrit que ce qui a changé, et on refuse d'écraser une modification faite entre-temps.
    const [f, v] = await Promise.all([lireFichier(FORMULES), lireFichier(VERSETS)]);
    const shas = corps?.shas ?? {};
    if ((shas.formules && shas.formules !== f.sha) || (shas.versets && shas.versets !== v.sha)) throw new ConflitError();
    let change = false;
    const nouveaux = { formules: f.sha, versets: v.sha };
    if (JSON.stringify(f.data) !== JSON.stringify(contenu.formules)) {
      nouveaux.formules = await ecrireFichier(FORMULES, contenu.formules, f.sha, "Admin : mise à jour des offres et des prix");
      change = true;
    }
    if (JSON.stringify(v.data) !== JSON.stringify(contenu.versets)) {
      nouveaux.versets = await ecrireFichier(VERSETS, contenu.versets, v.sha, "Admin : mise à jour des versets");
      change = true;
    }
    return NextResponse.json({ ok: true, change, shas: nouveaux, formules: contenu.formules, versets: contenu.versets });
  } catch (e) {
    if (e instanceof ConflitError) {
      return NextResponse.json({ erreur: "Le contenu a été modifié ailleurs entre-temps. Rechargez la page pour repartir de la dernière version." }, { status: 409 });
    }
    console.error(e);
    return NextResponse.json({ erreur: "L'enregistrement a échoué. Réessayez dans un instant." }, { status: 502 });
  }
}
