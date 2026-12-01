import type { Communaute, Formule } from "@/lib/site";

export type Verset = { texte: string; reference: string };
export type Contenu = { formules: Record<Communaute, Formule[]>; versets: Record<Communaute, Verset> };

const COMMUNAUTES: Communaute[] = ["musulmane", "chretienne"];

function texte(v: unknown, champ: string, max: number, requis = true): string {
  const s = typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "";
  if (requis && !s) throw new Error(`${champ} est vide`);
  if (s.length > max) throw new Error(`${champ} est trop long (${max} caractères au maximum)`);
  return s;
}

/** Vérifie et nettoie ce que l'admin envoie. Lève une erreur en français si quelque chose ne va pas. */
export function valider(entree: unknown): Contenu {
  const e = entree as Partial<Contenu> | null;
  if (!e || typeof e !== "object" || !e.formules || !e.versets) throw new Error("Contenu incomplet");
  const formules = {} as Contenu["formules"];
  const versets = {} as Contenu["versets"];
  for (const c of COMMUNAUTES) {
    const nomC = c === "musulmane" ? "offres musulmanes" : "offres chrétiennes";
    const liste = e.formules[c];
    if (!Array.isArray(liste) || liste.length === 0) throw new Error(`Il faut au moins une offre dans les ${nomC}`);
    if (liste.length > 8) throw new Error(`8 offres au maximum dans les ${nomC}`);
    formules[c] = liste.map((f, i) => {
      const lieu = `Offre ${i + 1} (${nomC})`;
      const nom = texte(f?.nom, `${lieu} : le nom`, 60);
      let prix: number | null = null;
      if (f?.prix !== null && f?.prix !== undefined && f?.prix !== ("" as unknown)) {
        const n = Number(f.prix);
        if (!Number.isInteger(n) || n < 0 || n > 100_000_000) throw new Error(`${nom} : le prix doit être un nombre entier en FCFA`);
        prix = n;
      }
      const inclus = (Array.isArray(f?.inclus) ? f.inclus : [])
        .map((x: unknown) => texte(x, `${nom} : une prestation`, 300, false))
        .filter(Boolean);
      if (inclus.length > 30) throw new Error(`${nom} : 30 prestations au maximum`);
      const option = texte(f?.option, `${nom} : l'option`, 200, false);
      const sortie: Formule = { nom, accroche: texte(f?.accroche, `${nom} : la phrase courte`, 200, false), prix, inclus, miseEnAvant: f?.miseEnAvant === true };
      if (option) sortie.option = option;
      return sortie;
    });
    const v = e.versets[c];
    versets[c] = {
      texte: texte(v?.texte, c === "musulmane" ? "Le texte du Coran" : "Le texte de la Bible", 1000),
      reference: texte(v?.reference, "La référence du verset", 200),
    };
  }
  return { formules, versets };
}
