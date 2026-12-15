"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { communauteParDefaut, formuleParDefaut, formules, prixAffiche, site, whatsappLink, type Communaute } from "@/lib/site";
import { drapeau, envoyerNetlify, pays, paysAvecIndicatif } from "@/lib/pays";
import { MailIcon, WhatsAppIcon } from "./Icons";

const lieux = ["À l'hôpital", "À la morgue", "Au domicile", "À l'étranger (rapatriement)", "Autre"];
const etapes = ["Vous", "Le défunt", "La prestation"];

type Champs = {
  prenom: string;
  nom: string;
  pays: string;
  /** Pays de l'indicatif WhatsApp (code ISO, ex. SN), ou AUTRE si l'indicatif est tapé avec le numéro. */
  paysTel: string;
  whatsapp: string;
  lieu: string;
  adresse: string;
  communaute: Communaute | "";
  formule: string;
  contact_sur_place: string;
};

const indicatifDe = (code: string) => paysAvecIndicatif.find((p) => p.code === code)?.indicatif ?? "";

export function DemandeForm() {
  const params = useSearchParams();
  const communauteParam = params.get("communaute");
  const communauteInit: Communaute | "" = communauteParam === "musulmane" || communauteParam === "chretienne" ? communauteParam : "";
  const formuleParam = params.get("formule") ?? "";
  const etranger = params.get("origine") === "etranger";

  const [v, setV] = useState<Champs>(() => ({
    prenom: "",
    nom: "",
    pays: etranger ? "" : "Sénégal",
    paysTel: etranger ? "" : "SN",
    whatsapp: "",
    lieu: "",
    adresse: "",
    communaute: communauteInit,
    formule: formules[communauteInit || communauteParDefaut].some((f) => f.nom === formuleParam) ? formuleParam : formuleParDefaut(communauteInit || communauteParDefaut),
    contact_sur_place: "",
  }));
  const [etape, setEtape] = useState(0);
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const topRef = useRef<HTMLDivElement>(null);
  const premierRendu = useRef(true);

  useEffect(() => {
    if (premierRendu.current) {
      premierRendu.current = false;
      return;
    }
    topRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    if (status === "sent") topRef.current?.querySelector<HTMLElement>("h2")?.focus({ preventScroll: true });
  }, [etape, status]);

  const set = <K extends keyof Champs>(k: K, val: Champs[K]) => setV((old) => ({ ...old, [k]: val }));

  function choisirPays(nom: string) {
    const p = pays.find((x) => x.nom === nom);
    setV((old) => ({ ...old, pays: nom, paysTel: p?.indicatif ? p.code : old.paysTel }));
  }

  function choisirCommunaute(c: Communaute | "") {
    setV((old) => {
      // Si la formule choisie n'existe pas pour la nouvelle communauté, on reprend la formule recommandée.
      const existe = c && formules[c].some((f) => f.nom === old.formule);
      return { ...old, communaute: c, formule: c && !existe ? formuleParDefaut(c) : old.formule };
    });
  }

  const formulesDispo = formules[v.communaute || communauteParDefaut];

  function erreurEtape(n: number) {
    if (n === 0) {
      if (!v.prenom.trim() || !v.nom.trim()) return "Merci d'indiquer votre prénom et votre nom.";
      if (!v.pays) return "Merci de choisir votre pays de résidence.";
      if (!v.paysTel) return "Merci de choisir l'indicatif de votre numéro WhatsApp.";
      if (v.paysTel === "AUTRE" && !v.whatsapp.trim().startsWith("+")) return "Merci d'indiquer votre numéro WhatsApp avec son indicatif, par exemple +44 7700 900000.";
      if (v.whatsapp.replace(/\D/g, "").length < 6) return "Merci d'indiquer votre numéro WhatsApp.";
    }
    if (n === 1 && !v.lieu) return "Merci d'indiquer où se trouve le défunt.";
    if (n === 2 && !v.communaute) return "Merci de choisir la communauté.";
    return "";
  }

  function suivant() {
    const e = erreurEtape(etape);
    setError(e);
    if (!e) setEtape((n) => n + 1);
  }

  function precedent() {
    setError("");
    setEtape((n) => n - 1);
  }

  const numero = () => [indicatifDe(v.paysTel), v.whatsapp.trim()].filter(Boolean).join(" ");
  const communauteLabel = v.communaute === "chretienne" ? "Chrétienne" : v.communaute === "musulmane" ? "Musulmane" : "";

  function message() {
    return [
      "Demande de devis",
      `Nom : ${v.prenom.trim()} ${v.nom.trim()}`,
      `Pays de résidence : ${v.pays}`,
      `WhatsApp : ${numero()}`,
      `Où se trouve le défunt : ${v.lieu}`,
      v.adresse.trim() && `Adresse du lieu : ${v.adresse.trim()}`,
      `Communauté : ${communauteLabel}`,
      `Formule souhaitée : ${v.formule}`,
      v.contact_sur_place.trim() && `Personne à contacter sur place : ${v.contact_sur_place.trim()}`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  function verifierTout() {
    for (let n = 0; n < etapes.length; n++) {
      const e = erreurEtape(n);
      if (e) {
        setEtape(n);
        setError(e);
        return false;
      }
    }
    setError("");
    return true;
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (etape < etapes.length - 1) return suivant();
    if (status === "sending" || !verifierTout()) return;
    const bot = new FormData(e.currentTarget).get("bot-field");
    setStatus("sending");
    try {
      await envoyerNetlify("demande-devis", {
        "bot-field": String(bot ?? ""),
        prenom: v.prenom.trim(),
        nom: v.nom.trim(),
        pays: v.pays,
        whatsapp: numero(),
        lieu: v.lieu,
        adresse: v.adresse.trim(),
        communaute: communauteLabel,
        formule: v.formule,
        contact_sur_place: v.contact_sur_place.trim(),
      });
      setStatus("sent");
    } catch {
      // Envoi impossible (hors Netlify ou réseau) : on bascule sur l'e-mail pour ne jamais perdre la demande.
      setStatus("idle");
      setError("L'envoi n'a pas abouti. Votre messagerie va s'ouvrir avec la demande pré-remplie, ou contactez-nous par WhatsApp.");
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent("Demande de devis")}&body=${encodeURIComponent(message())}`;
    }
  }

  function viaWhatsApp() {
    if (verifierTout()) window.open(whatsappLink(message()), "_blank", "noopener");
  }

  if (status === "sent") {
    return (
      <div ref={topRef} role="status" className="mx-auto max-w-2xl scroll-mt-24 rounded-2xl border border-cedre/20 bg-white card-shadow p-6 text-center md:p-10">
        <h2 tabIndex={-1} className="font-serif text-3xl font-semibold text-cedre outline-none">Merci pour votre confiance</h2>
        <p className="mt-3 text-lg text-ink/90">Votre demande a bien été reçue. Un de nos agents vous contactera dans les 30 minutes sur WhatsApp, au {numero()}.</p>
        <p className="mt-3 text-ink/80">Si c&apos;est urgent, vous pouvez aussi nous appeler directement au {site.phoneDisplay}, de jour comme de nuit.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <a href={site.tel} className="btn btn-tel">Appeler le {site.phoneDisplay}</a>
          <a href={whatsappLink()} target="_blank" rel="noopener" className="btn btn-wa"><WhatsAppIcon /> WhatsApp</a>
        </div>
      </div>
    );
  }

  const label = "mb-1.5 block text-sm font-medium text-cedre";

  return (
    <div ref={topRef} className="mx-auto max-w-2xl scroll-mt-24">
      <ol aria-label="Étapes de la demande" className="mb-6 grid grid-cols-3 gap-2">
        {etapes.map((t, i) => (
          <li key={t} aria-current={i === etape ? "step" : undefined} className="text-center">
            <span className={`block h-1.5 rounded-full transition-colors duration-300 ${i <= etape ? "bg-gold" : "bg-cedre/15"}`} />
            <span className={`mt-2 block text-xs sm:text-sm ${i === etape ? "font-semibold text-cedre" : "text-ink/70"}`}>
              {i + 1}. {t}
            </span>
          </li>
        ))}
      </ol>

      <form name="demande-devis" method="POST" onSubmit={submit} noValidate className="space-y-5 rounded-2xl border border-cedre/20 bg-white card-shadow p-5 md:p-8">
        <p className="hidden" aria-hidden="true"><label>Ne pas remplir : <input name="bot-field" tabIndex={-1} autoComplete="off" /></label></p>
        <p aria-live="polite" className="text-sm text-ink/70">Étape {etape + 1} sur {etapes.length}</p>

        {etape === 0 && (
          <fieldset key="e0" className="anim-fade-up space-y-5">
            <legend className="font-serif text-2xl font-semibold text-cedre">Vos coordonnées</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block"><span className={label}>Prénom *</span>
                <input value={v.prenom} onChange={(e) => set("prenom", e.target.value)} required autoComplete="given-name" className="field" /></label>
              <label className="block"><span className={label}>Nom *</span>
                <input value={v.nom} onChange={(e) => set("nom", e.target.value)} required autoComplete="family-name" className="field" /></label>
            </div>
            <label className="block"><span className={label}>Pays de résidence *</span>
              <select value={v.pays} onChange={(e) => choisirPays(e.target.value)} className="field">
                <option value="">Choisir votre pays</option>
                {pays.map((p) => <option key={p.nom}>{p.nom}</option>)}
              </select></label>
            <div>
              <span id="wa-label" className={label}>Numéro WhatsApp *</span>
              <div className="flex gap-2">
                <select aria-label="Indicatif du pays" value={v.paysTel} onChange={(e) => set("paysTel", e.target.value)} className="field !w-[7.25rem] shrink-0">
                  <option value="">Indicatif</option>
                  {paysAvecIndicatif.map((p) => <option key={p.code} value={p.code} aria-label={`${p.nom} ${p.indicatif}`}>{drapeau(p.code)} {p.indicatif}</option>)}
                  <option value="AUTRE">{drapeau("")} Autre</option>
                </select>
                <input aria-labelledby="wa-label" value={v.whatsapp} onChange={(e) => set("whatsapp", e.target.value)} required type="tel" inputMode="tel" autoComplete="tel-national" placeholder={v.paysTel === "SN" ? "77 000 00 00" : v.paysTel === "AUTRE" ? "+44 7700 900000" : "Votre numéro"} className="field min-w-0" />
              </div>
              <p className="mt-1.5 text-xs text-ink/70">Nous vous recontactons sur ce numéro.</p>
            </div>
          </fieldset>
        )}

        {etape === 1 && (
          <fieldset key="e1" className="anim-fade-up space-y-5">
            <legend className="font-serif text-2xl font-semibold text-cedre">Le défunt</legend>
            <label className="block"><span className={label}>Où se trouve le défunt ? *</span>
              <select value={v.lieu} onChange={(e) => set("lieu", e.target.value)} className="field">
                <option value="">Choisir</option>
                {lieux.map((l) => <option key={l}>{l}</option>)}
              </select></label>
            <label className="block"><span className={label}>Précisez l&apos;adresse du lieu</span>
              <input value={v.adresse} onChange={(e) => set("adresse", e.target.value)} placeholder="Ex. Hôpital Principal, Plateau, Dakar" className="field" /></label>
          </fieldset>
        )}

        {etape === 2 && (
          <fieldset key="e2" className="anim-fade-up space-y-5">
            <legend className="font-serif text-2xl font-semibold text-cedre">La prestation</legend>
            <div className="grid gap-5 sm:grid-cols-2">
              <label className="block"><span className={label}>Communauté *</span>
                <select value={v.communaute} onChange={(e) => choisirCommunaute(e.target.value as Communaute | "")} className="field">
                  <option value="">Choisir</option>
                  <option value="chretienne">Chrétienne</option>
                  <option value="musulmane">Musulmane</option>
                </select></label>
              <label className="block"><span className={label}>Formule souhaitée</span>
                <select value={v.formule} onChange={(e) => set("formule", e.target.value)} className="field">
                  {formulesDispo.map((f) => (
                    <option key={f.nom} value={f.nom}>{v.communaute ? `${f.nom} (${prixAffiche(f)})` : f.nom}</option>
                  ))}
                </select></label>
            </div>
            <label className="block"><span className={label}>Personne à contacter sur place (facultatif)</span>
              <input value={v.contact_sur_place} onChange={(e) => set("contact_sur_place", e.target.value)} placeholder="Nom et numéro de téléphone" className="field" /></label>
          </fieldset>
        )}

        {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}

        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          {etape > 0 && (
            <button type="button" onClick={precedent} className="btn btn-outline text-cedre hover:bg-cedre hover:text-white sm:w-40">Retour</button>
          )}
          {etape < etapes.length - 1 ? (
            <button type="submit" className="btn btn-call flex-1">Continuer</button>
          ) : (
            <button type="submit" disabled={status === "sending"} className="btn btn-call flex-1 disabled:opacity-70"><MailIcon /> {status === "sending" ? "Envoi en cours…" : "Envoyer ma demande"}</button>
          )}
        </div>
        {etape === etapes.length - 1 && (
          <button type="button" onClick={viaWhatsApp} className="btn btn-wa w-full"><WhatsAppIcon /> Envoyer plutôt par WhatsApp</button>
        )}
        <p className="text-xs text-ink/80">Vos informations servent uniquement à vous recontacter. Elles sont transmises à l&apos;agence et ne sont jamais partagées.</p>
      </form>
    </div>
  );
}
