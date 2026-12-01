/** Pays proposés dans les formulaires : le Sénégal, puis les pays où vit le plus la diaspora sénégalaise. */
export const pays: { nom: string; indicatif: string }[] = [
  { nom: "Sénégal", indicatif: "+221" },
  { nom: "France", indicatif: "+33" },
  { nom: "Italie", indicatif: "+39" },
  { nom: "Espagne", indicatif: "+34" },
  { nom: "Belgique", indicatif: "+32" },
  { nom: "Suisse", indicatif: "+41" },
  { nom: "Allemagne", indicatif: "+49" },
  { nom: "Royaume-Uni", indicatif: "+44" },
  { nom: "États-Unis", indicatif: "+1" },
  { nom: "Canada", indicatif: "+1" },
  { nom: "Gambie", indicatif: "+220" },
  { nom: "Mauritanie", indicatif: "+222" },
  { nom: "Mali", indicatif: "+223" },
  { nom: "Guinée", indicatif: "+224" },
  { nom: "Côte d'Ivoire", indicatif: "+225" },
  { nom: "Burkina Faso", indicatif: "+226" },
  { nom: "Guinée-Bissau", indicatif: "+245" },
  { nom: "Cap-Vert", indicatif: "+238" },
  { nom: "Maroc", indicatif: "+212" },
  { nom: "Gabon", indicatif: "+241" },
  { nom: "Cameroun", indicatif: "+237" },
  { nom: "Émirats arabes unis", indicatif: "+971" },
  { nom: "Arabie saoudite", indicatif: "+966" },
  { nom: "Autre pays", indicatif: "" },
];

/** Indicatifs distincts, triés, pour la liste déroulante du numéro WhatsApp. */
export const indicatifs = Array.from(new Set(pays.map((p) => p.indicatif).filter(Boolean))).sort((a, b) => Number(a.slice(1)) - Number(b.slice(1)));

/** Envoi d'un formulaire à Netlify Forms (la demande arrive par e-mail à l'agence). */
export async function envoyerNetlify(formName: string, champs: Record<string, string>) {
  const res = await fetch("/__forms.html", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ "form-name": formName, ...champs }).toString(),
  });
  if (!res.ok) throw new Error(String(res.status));
}
