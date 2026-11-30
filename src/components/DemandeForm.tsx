"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { site, whatsappLink } from "@/lib/site";
import { MailIcon, WhatsAppIcon } from "./Icons";

export function DemandeForm() {
  const params = useSearchParams();
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const doneRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (status === "sent") doneRef.current?.scrollIntoView({ block: "center" });
  }, [status]);

  const communauteInit = params.get("communaute") === "chretienne" ? "Chrétienne" : params.get("communaute") === "musulmane" ? "Musulmane" : "";
  const formuleInit = params.get("formule") ?? "";
  const etranger = params.get("origine") === "etranger";

  function buildMessage(form: HTMLFormElement) {
    const d = new FormData(form);
    const get = (k: string) => String(d.get(k) ?? "").trim();
    if (!get("nom") || !get("telephone")) {
      setError("Merci d'indiquer au moins votre nom et votre numéro de téléphone.");
      return null;
    }
    setError("");
    const lignes = [
      "Demande de prise en charge",
      `Nom : ${get("nom")}`,
      `Téléphone : ${get("telephone")}`,
      get("email") && `E-mail : ${get("email")}`,
      get("pays") && `Lieu du demandeur : ${get("pays")}`,
      get("lieu") && `Où se trouve le défunt : ${get("lieu")}`,
      get("communaute") && `Communauté : ${get("communaute")}`,
      get("formule") && `Formule souhaitée : ${get("formule")}`,
      get("message") && `Message : ${get("message")}`,
    ].filter(Boolean);
    return lignes.join("\n");
  }

  function mailto(msg: string) {
    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent("Demande de prise en charge")}&body=${encodeURIComponent(msg)}`;
  }

  // Envoi via Netlify Forms : la demande arrive par e-mail à l'agence et reste visible dans Netlify.
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const msg = buildMessage(form);
    if (!msg || status === "sending") return;
    setStatus("sending");
    const data = new FormData(form);
    data.set("form-name", "demande-devis");
    try {
      const res = await fetch("/__forms.html", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(data as unknown as Record<string, string>).toString(),
      });
      if (!res.ok) throw new Error(String(res.status));
      setStatus("sent");
    } catch {
      // Envoi impossible (hors Netlify ou réseau) : on bascule sur l'e-mail pour ne jamais perdre la demande.
      setStatus("idle");
      setError("L'envoi n'a pas abouti. Votre messagerie va s'ouvrir avec la demande pré-remplie, ou contactez-nous par WhatsApp.");
      mailto(msg);
    }
  }

  function send(via: "whatsapp" | "email", e: React.MouseEvent<HTMLButtonElement>) {
    const form = e.currentTarget.form!;
    const msg = buildMessage(form);
    if (!msg) return;
    if (via === "whatsapp") window.open(whatsappLink(msg), "_blank", "noopener");
    else mailto(msg);
  }

  if (status === "sent") {
    return (
      <div ref={doneRef} role="status" className="mx-auto max-w-2xl rounded-2xl border border-cedre/20 bg-white card-shadow p-6 md:p-8 text-center">
        <h2 className="font-serif text-2xl text-cedre">Votre demande a bien été envoyée</h2>
        <p className="mt-3 text-ink/90">Nous vous recontactons au plus vite. Pour une urgence, appelez-nous directement au {site.phoneDisplay}.</p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <a href={site.tel} className="btn btn-call">Appeler le {site.phoneDisplay}</a>
          <a href={whatsappLink()} target="_blank" rel="noopener" className="btn btn-wa"><WhatsAppIcon /> WhatsApp</a>
        </div>
      </div>
    );
  }

  return (
    <form name="demande-devis" method="POST" className="mx-auto max-w-2xl space-y-5 rounded-2xl border border-cedre/20 bg-white card-shadow p-5 md:p-8" onSubmit={submit} noValidate>
      <input type="hidden" name="form-name" value="demande-devis" />
      <p className="hidden" aria-hidden="true"><label>Ne pas remplir : <input name="bot-field" tabIndex={-1} autoComplete="off" /></label></p>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block"><span className="mb-1.5 block text-sm font-medium text-cedre">Votre nom *</span>
          <input name="nom" required autoComplete="name" className="field" /></label>
        <label className="block"><span className="mb-1.5 block text-sm font-medium text-cedre">Votre téléphone ou WhatsApp *</span>
          <input name="telephone" required type="tel" inputMode="tel" autoComplete="tel" placeholder="77 000 00 00" className="field" /></label>
      </div>
      <label className="block"><span className="mb-1.5 block text-sm font-medium text-cedre">Votre e-mail (facultatif)</span>
        <input name="email" type="email" autoComplete="email" inputMode="email" className="field" /></label>
      <label className="block"><span className="mb-1.5 block text-sm font-medium text-cedre">Où êtes-vous ?</span>
        <input name="pays" defaultValue={etranger ? "À l'étranger : " : ""} placeholder="Dakar, Thiès, Paris…" className="field" /></label>
      <label className="block"><span className="mb-1.5 block text-sm font-medium text-cedre">Où se trouve le défunt ?</span>
        <select name="lieu" className="field" defaultValue="">
          <option value="">Choisir</option>
          <option>À l&apos;hôpital</option>
          <option>Au domicile</option>
          <option>À la morgue</option>
          <option>Autre</option>
        </select></label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block"><span className="mb-1.5 block text-sm font-medium text-cedre">Communauté</span>
          <select name="communaute" className="field" defaultValue={communauteInit}>
            <option value="">Choisir</option>
            <option>Musulmane</option>
            <option>Chrétienne</option>
          </select></label>
        <label className="block"><span className="mb-1.5 block text-sm font-medium text-cedre">Formule souhaitée</span>
          <select name="formule" className="field" defaultValue={formuleInit}>
            <option value="">Je ne sais pas encore</option>
            <option>Basique</option>
            <option>Premium</option>
            <option>Spécial</option>
          </select></label>
      </div>
      <label className="block"><span className="mb-1.5 block text-sm font-medium text-cedre">Message</span>
        <textarea name="message" rows={4} className="field" placeholder="Toute information utile pour vous aider" /></label>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={status === "sending"} className="btn btn-call flex-1 disabled:opacity-70"><MailIcon /> {status === "sending" ? "Envoi en cours…" : "Envoyer ma demande"}</button>
        <button type="button" onClick={(e) => send("whatsapp", e)} className="btn btn-wa flex-1"><WhatsAppIcon /> Envoyer par WhatsApp</button>
      </div>
      <p className="text-xs text-ink/80">Vos informations servent uniquement à vous recontacter. Elles sont transmises à l&apos;agence et ne sont jamais partagées.</p>
    </form>
  );
}
