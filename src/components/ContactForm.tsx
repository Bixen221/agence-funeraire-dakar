"use client";
import { useState } from "react";
import { site } from "@/lib/site";
import { envoyerNetlify } from "@/lib/pays";
import { MailIcon } from "./Icons";

/** Formulaire de prise de contact simple : le message arrive par e-mail à l'agence (Netlify Forms). */
export function ContactForm() {
  const [error, setError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const d = new FormData(e.currentTarget);
    const get = (k: string) => String(d.get(k) ?? "").trim();
    if (!get("nom")) return setError("Merci d'indiquer votre nom.");
    if (!get("telephone") && !get("email")) return setError("Merci d'indiquer un téléphone ou un e-mail pour que nous puissions vous répondre.");
    if (!get("message")) return setError("Merci d'écrire votre message.");
    setError("");
    setStatus("sending");
    const champs = { "bot-field": get("bot-field"), nom: get("nom"), telephone: get("telephone"), email: get("email"), message: get("message") };
    try {
      await envoyerNetlify("contact", champs);
      setStatus("sent");
    } catch {
      setStatus("idle");
      setError("L'envoi n'a pas abouti. Votre messagerie va s'ouvrir avec votre message pré-rempli.");
      const corps = [`Nom : ${champs.nom}`, ...(champs.telephone ? [`Téléphone : ${champs.telephone}`] : []), ...(champs.email ? [`E-mail : ${champs.email}`] : []), "", champs.message].join("\n");
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent("Prise de contact")}&body=${encodeURIComponent(corps)}`;
    }
  }

  if (status === "sent") {
    return (
      <div role="status" className="rounded-2xl border border-cedre/20 bg-white card-shadow p-6 text-center md:p-8">
        <h3 className="font-serif text-2xl font-semibold text-cedre">Merci, votre message est bien parti</h3>
        <p className="mt-3 text-ink/90">Nous vous répondons au plus vite. Pour une urgence, appelez-nous au {site.phoneDisplay}.</p>
      </div>
    );
  }

  const label = "mb-1.5 block text-sm font-medium text-cedre";
  return (
    <form name="contact" method="POST" onSubmit={submit} noValidate className="space-y-5 rounded-2xl border border-cedre/20 bg-white card-shadow p-5 md:p-8">
      <p className="hidden" aria-hidden="true"><label>Ne pas remplir : <input name="bot-field" tabIndex={-1} autoComplete="off" /></label></p>
      <label className="block"><span className={label}>Votre nom *</span>
        <input name="nom" required autoComplete="name" className="field" /></label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block"><span className={label}>Téléphone ou WhatsApp</span>
          <input name="telephone" type="tel" inputMode="tel" autoComplete="tel" placeholder="77 000 00 00" className="field" /></label>
        <label className="block"><span className={label}>E-mail</span>
          <input name="email" type="email" inputMode="email" autoComplete="email" className="field" /></label>
      </div>
      <label className="block"><span className={label}>Votre message *</span>
        <textarea name="message" required rows={5} className="field" placeholder="Votre question ou votre besoin" /></label>
      {error && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
      <button type="submit" disabled={status === "sending"} className="btn btn-call w-full disabled:opacity-70"><MailIcon /> {status === "sending" ? "Envoi en cours…" : "Envoyer ma demande"}</button>
      <p className="text-xs text-ink/80">Indiquez au moins un téléphone ou un e-mail. Vos informations servent uniquement à vous répondre.</p>
    </form>
  );
}
