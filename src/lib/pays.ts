/** Pays proposés dans les formulaires : le Sénégal, puis les pays où vit le plus la diaspora sénégalaise. */
export const pays: { nom: string; code: string; indicatif: string }[] = [
  { nom: "Sénégal", code: "SN", indicatif: "+221" },
  { nom: "France", code: "FR", indicatif: "+33" },
  { nom: "Italie", code: "IT", indicatif: "+39" },
  { nom: "Espagne", code: "ES", indicatif: "+34" },
  { nom: "Belgique", code: "BE", indicatif: "+32" },
  { nom: "Suisse", code: "CH", indicatif: "+41" },
  { nom: "Allemagne", code: "DE", indicatif: "+49" },
  { nom: "Royaume-Uni", code: "GB", indicatif: "+44" },
  { nom: "États-Unis", code: "US", indicatif: "+1" },
  { nom: "Canada", code: "CA", indicatif: "+1" },
  { nom: "Gambie", code: "GM", indicatif: "+220" },
  { nom: "Mauritanie", code: "MR", indicatif: "+222" },
  { nom: "Mali", code: "ML", indicatif: "+223" },
  { nom: "Guinée", code: "GN", indicatif: "+224" },
  { nom: "Côte d'Ivoire", code: "CI", indicatif: "+225" },
  { nom: "Burkina Faso", code: "BF", indicatif: "+226" },
  { nom: "Guinée-Bissau", code: "GW", indicatif: "+245" },
  { nom: "Cap-Vert", code: "CV", indicatif: "+238" },
  { nom: "Maroc", code: "MA", indicatif: "+212" },
  { nom: "Gabon", code: "GA", indicatif: "+241" },
  { nom: "Cameroun", code: "CM", indicatif: "+237" },
  { nom: "Émirats arabes unis", code: "AE", indicatif: "+971" },
  { nom: "Arabie saoudite", code: "SA", indicatif: "+966" },
  { nom: "Autre pays", code: "", indicatif: "" },
];

/** Drapeau emoji à partir du code pays ISO (SN → 🇸🇳). */
export const drapeau = (code: string) => (code ? String.fromCodePoint(...[...code.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "🌐");

/** Pays avec indicatif, pour la liste déroulante du numéro WhatsApp (drapeau + indicatif). */
export const paysAvecIndicatif = pays.filter((p) => p.indicatif);

/** Envoi d'un formulaire à Netlify Forms (la demande arrive par e-mail à l'agence). */
export async function envoyerNetlify(formName: string, champs: Record<string, string>) {
  const res = await fetch("/__forms.html", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ "form-name": formName, ...champs }).toString(),
  });
  if (!res.ok) throw new Error(String(res.status));
}
