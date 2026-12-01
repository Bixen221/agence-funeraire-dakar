"use client";

import { useEffect, useState } from "react";
import type { Communaute, Formule } from "@/lib/site";

type Verset = { texte: string; reference: string };
type Donnees = {
  formules: Record<Communaute, Formule[]>;
  versets: Record<Communaute, Verset>;
  shas: { formules: string; versets: string };
};
type Onglet = Communaute | "versets";

const ONGLETS: { id: Onglet; label: string }[] = [
  { id: "musulmane", label: "Offres musulmanes" },
  { id: "chretienne", label: "Offres chrétiennes" },
  { id: "versets", label: "Versets" },
];

const fcfa = (n: number) => `${n.toLocaleString("fr-FR").replace(/\s/g, " ")} FCFA`;

export function AdminApp() {
  const [etat, setEtat] = useState<"chargement" | "connexion" | "edition">("chargement");
  const [donnees, setDonnees] = useState<Donnees | null>(null);
  const [erreur, setErreur] = useState("");

  async function charger() {
    setErreur("");
    const r = await fetch("/api/admin/contenu", { cache: "no-store" });
    if (r.status === 401) return setEtat("connexion");
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      setErreur(j.erreur ?? "Erreur de chargement.");
      return setEtat("connexion");
    }
    setDonnees(j);
    setEtat("edition");
  }

  useEffect(() => {
    charger();
  }, []);

  if (etat === "chargement") return <p className="py-20 text-center text-ink/70">Chargement…</p>;
  if (etat === "connexion" || !donnees) return <Connexion erreurInitiale={erreur} onConnecte={charger} />;
  return (
    <Editeur
      initial={donnees}
      onDeconnexion={async () => {
        await fetch("/api/admin/logout", { method: "POST" });
        setDonnees(null);
        setEtat("connexion");
      }}
      onSessionExpiree={() => setEtat("connexion")}
    />
  );
}

function Connexion({ erreurInitiale, onConnecte }: { erreurInitiale: string; onConnecte: () => void }) {
  const [identifiant, setIdentifiant] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState(erreurInitiale);
  const [envoi, setEnvoi] = useState(false);

  async function soumettre(e: React.FormEvent) {
    e.preventDefault();
    setEnvoi(true);
    setErreur("");
    const r = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ identifiant, motDePasse }),
    });
    const j = await r.json().catch(() => ({}));
    setEnvoi(false);
    if (!r.ok) return setErreur(j.erreur ?? "Connexion impossible.");
    onConnecte();
  }

  return (
    <form onSubmit={soumettre} className="mx-auto max-w-sm rounded-2xl bg-white p-6 shadow-sm ring-1 ring-cedre/10 md:p-8">
      <h1 className="font-serif text-3xl font-semibold text-cedre">Espace admin</h1>
      <p className="mt-2 text-sm text-ink/75">Connectez-vous pour modifier les offres, les prix et les versets du site.</p>
      <label className="mt-6 block text-sm font-medium text-cedre" htmlFor="identifiant">Identifiant</label>
      <input id="identifiant" className="field mt-1" autoComplete="username" autoCapitalize="none" value={identifiant} onChange={(e) => setIdentifiant(e.target.value)} required />
      <label className="mt-4 block text-sm font-medium text-cedre" htmlFor="motdepasse">Mot de passe</label>
      <input id="motdepasse" className="field mt-1" type="password" autoComplete="current-password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} required />
      {erreur && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{erreur}</p>}
      <button className="btn btn-call mt-6 w-full" disabled={envoi}>{envoi ? "Connexion…" : "Se connecter"}</button>
    </form>
  );
}

function Editeur({ initial, onDeconnexion, onSessionExpiree }: { initial: Donnees; onDeconnexion: () => void; onSessionExpiree: () => void }) {
  const [d, setD] = useState<Donnees>(initial);
  const [base, setBase] = useState(JSON.stringify({ f: initial.formules, v: initial.versets }));
  const [onglet, setOnglet] = useState<Onglet>("musulmane");
  const [ouverte, setOuverte] = useState<number | null>(null);
  const [message, setMessage] = useState<{ type: "ok" | "erreur"; texte: string } | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const modifie = JSON.stringify({ f: d.formules, v: d.versets }) !== base;

  useEffect(() => {
    const avertir = (e: BeforeUnloadEvent) => {
      if (modifie) e.preventDefault();
    };
    window.addEventListener("beforeunload", avertir);
    return () => window.removeEventListener("beforeunload", avertir);
  }, [modifie]);

  function majFormules(c: Communaute, liste: Formule[]) {
    setD({ ...d, formules: { ...d.formules, [c]: liste } });
    setMessage(null);
  }

  async function enregistrer() {
    setEnvoi(true);
    setMessage(null);
    const r = await fetch("/api/admin/contenu", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(d),
    });
    const j = await r.json().catch(() => ({}));
    setEnvoi(false);
    if (r.status === 401) return onSessionExpiree();
    if (!r.ok) return setMessage({ type: "erreur", texte: j.erreur ?? "L'enregistrement a échoué." });
    const nouveau = { formules: j.formules, versets: j.versets, shas: j.shas };
    setD(nouveau);
    setBase(JSON.stringify({ f: j.formules, v: j.versets }));
    setMessage({
      type: "ok",
      texte: j.change ? "C'est enregistré. Le site sera à jour dans 1 à 2 minutes." : "Aucune modification à enregistrer.",
    });
  }

  return (
    <div className="pb-28" data-admin>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-cedre">Espace admin</h1>
          <p className="mt-1 text-sm text-ink/75">Modifiez, puis appuyez sur « Enregistrer » en bas de l&apos;écran.</p>
        </div>
        <button onClick={onDeconnexion} className="text-sm font-medium text-bronze underline underline-offset-4">Se déconnecter</button>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-1 rounded-full bg-white p-1 ring-1 ring-cedre/15" role="tablist">
        {ONGLETS.map((o) => (
          <button
            key={o.id}
            role="tab"
            aria-selected={onglet === o.id}
            onClick={() => {
              setOnglet(o.id);
              setOuverte(null);
            }}
            className={`rounded-full px-2 py-2.5 text-sm font-semibold leading-tight transition-colors ${onglet === o.id ? "bg-cedre text-white" : "text-cedre hover:bg-pierre-dark"}`}
          >
            {o.label}
          </button>
        ))}
      </div>

      {onglet === "versets" ? (
        <div className="mt-6 space-y-5">
          {(["musulmane", "chretienne"] as Communaute[]).map((c) => (
            <div key={c} className="rounded-2xl bg-white p-5 ring-1 ring-cedre/10">
              <h2 className="font-serif text-xl font-semibold text-cedre">{c === "musulmane" ? "Extrait du Coran (onglet musulman)" : "Extrait de la Bible (onglet chrétien)"}</h2>
              <Champ label="Texte">
                <textarea className="field min-h-32" value={d.versets[c].texte} onChange={(e) => setD({ ...d, versets: { ...d.versets, [c]: { ...d.versets[c], texte: e.target.value } } })} />
              </Champ>
              <Champ label="Référence" aide={c === "musulmane" ? "Exemple : Coran, sourate Al-Baqara (2), verset 156" : "Exemple : Bible, Évangile selon saint Jean, chapitre 11, verset 25"}>
                <input className="field" value={d.versets[c].reference} onChange={(e) => setD({ ...d, versets: { ...d.versets, [c]: { ...d.versets[c], reference: e.target.value } } })} />
              </Champ>
            </div>
          ))}
        </div>
      ) : (
        <ListeOffres
          liste={d.formules[onglet]}
          ouverte={ouverte}
          setOuverte={setOuverte}
          onChange={(l) => majFormules(onglet, l)}
        />
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cedre/10 bg-white/95 backdrop-blur">
        <div className="container-site flex max-w-3xl flex-wrap items-center gap-3 py-3">
          <p className={`min-w-0 flex-1 text-sm ${message?.type === "erreur" ? "text-red-800" : "text-cedre"}`} role="status">
            {message?.texte ?? (modifie ? "Modifications non enregistrées." : "Tout est à jour.")}
          </p>
          <button onClick={enregistrer} disabled={envoi || !modifie} className="btn btn-gold disabled:opacity-50">
            {envoi ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </div>
    </div>
  );
}

function deplacer<T>(l: T[], i: number, j: number) {
  if (j < 0 || j >= l.length) return l;
  const c = [...l];
  [c[i], c[j]] = [c[j], c[i]];
  return c;
}

function ListeOffres({ liste, ouverte, setOuverte, onChange }: { liste: Formule[]; ouverte: number | null; setOuverte: (i: number | null) => void; onChange: (l: Formule[]) => void }) {
  const maj = (i: number, f: Formule) => onChange(liste.map((x, k) => (k === i ? f : x)));
  return (
    <div className="mt-6 space-y-3">
      {liste.map((f, i) => (
        <div key={i} className="overflow-hidden rounded-2xl bg-white ring-1 ring-cedre/10">
          <button className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left" onClick={() => setOuverte(ouverte === i ? null : i)} aria-expanded={ouverte === i}>
            <span>
              <span className="block font-serif text-lg font-semibold text-cedre">{f.nom || "Nouvelle offre"}{f.miseEnAvant && <span className="ml-2 rounded-full bg-gold/15 px-2 py-0.5 align-middle font-sans text-xs font-medium text-bronze">Recommandée</span>}</span>
              <span className="text-sm text-ink/70">{typeof f.prix === "number" ? fcfa(f.prix) : "Sur demande"} · {f.inclus.length} prestation{f.inclus.length > 1 ? "s" : ""}</span>
            </span>
            <span className="text-2xl text-cedre" aria-hidden>{ouverte === i ? "−" : "+"}</span>
          </button>
          {ouverte === i && (
            <div className="border-t border-cedre/10 px-5 pb-5">
              <Champ label="Nom de l'offre">
                <input className="field" value={f.nom} onChange={(e) => maj(i, { ...f, nom: e.target.value })} />
              </Champ>
              <Champ label="Phrase courte sous le nom (facultatif)">
                <input className="field" value={f.accroche ?? ""} onChange={(e) => maj(i, { ...f, accroche: e.target.value })} />
              </Champ>
              <Champ label="Prix en FCFA" aide="Chiffres seulement, par exemple 150000. Laissez vide pour afficher « Sur demande ».">
                <input
                  className="field"
                  inputMode="numeric"
                  value={typeof f.prix === "number" ? String(f.prix) : ""}
                  onChange={(e) => {
                    const v = e.target.value.replace(/\D/g, "");
                    maj(i, { ...f, prix: v ? Number(v) : null });
                  }}
                />
              </Champ>
              <fieldset className="mt-4">
                <legend className="text-sm font-medium text-cedre">Prestations incluses</legend>
                <ul className="mt-2 space-y-2">
                  {f.inclus.map((p, k) => (
                    <li key={k} className="flex items-start gap-1.5">
                      <textarea
                        rows={Math.max(1, Math.ceil(p.length / 28))}
                        style={{ fieldSizing: "content" } as React.CSSProperties}
                        className="field min-h-12 flex-1 resize-y py-2.5"
                        value={p}
                        aria-label={`Prestation ${k + 1}`}
                        onChange={(e) => maj(i, { ...f, inclus: f.inclus.map((x, n) => (n === k ? e.target.value : x)) })}
                      />
                      <PetitBouton label="Monter" onClick={() => maj(i, { ...f, inclus: deplacer(f.inclus, k, k - 1) })} disabled={k === 0}>↑</PetitBouton>
                      <PetitBouton label="Descendre" onClick={() => maj(i, { ...f, inclus: deplacer(f.inclus, k, k + 1) })} disabled={k === f.inclus.length - 1}>↓</PetitBouton>
                      <PetitBouton label="Supprimer la prestation" onClick={() => maj(i, { ...f, inclus: f.inclus.filter((_, n) => n !== k) })}>✕</PetitBouton>
                    </li>
                  ))}
                </ul>
                <button className="mt-3 text-sm font-semibold text-bronze underline underline-offset-4" onClick={() => maj(i, { ...f, inclus: [...f.inclus, ""] })}>+ Ajouter une prestation</button>
              </fieldset>
              <Champ label="Option (facultatif)" aide="Petit encadré « En option » sous la liste. Laissez vide si aucune.">
                <input className="field" value={f.option ?? ""} onChange={(e) => maj(i, { ...f, option: e.target.value })} />
              </Champ>
              <label className="mt-4 flex items-start gap-3 text-sm">
                <input
                  type="checkbox"
                  className="mt-0.5 h-5 w-5 accent-cedre"
                  checked={!!f.miseEnAvant}
                  onChange={(e) => onChange(liste.map((x, k) => ({ ...x, miseEnAvant: k === i ? e.target.checked : e.target.checked ? false : x.miseEnAvant })))}
                />
                <span>Offre recommandée (badge sur le site, et proposée par défaut dans le formulaire de devis)</span>
              </label>
              <div className="mt-5 flex flex-wrap gap-2 border-t border-cedre/10 pt-4">
                <button className="btn btn-outline min-h-10 px-4 py-2 text-sm text-cedre" disabled={i === 0} onClick={() => { onChange(deplacer(liste, i, i - 1)); setOuverte(i - 1); }}>↑ Monter l&apos;offre</button>
                <button className="btn btn-outline min-h-10 px-4 py-2 text-sm text-cedre" disabled={i === liste.length - 1} onClick={() => { onChange(deplacer(liste, i, i + 1)); setOuverte(i + 1); }}>↓ Descendre l&apos;offre</button>
                <button
                  className="btn btn-outline min-h-10 px-4 py-2 text-sm text-red-800"
                  disabled={liste.length <= 1}
                  onClick={() => {
                    if (window.confirm(`Supprimer l'offre « ${f.nom} » ?`)) {
                      onChange(liste.filter((_, k) => k !== i));
                      setOuverte(null);
                    }
                  }}
                >
                  Supprimer l&apos;offre
                </button>
              </div>
            </div>
          )}
        </div>
      ))}
      {liste.length < 8 && (
        <button
          className="w-full rounded-2xl border-2 border-dashed border-cedre/25 py-4 font-semibold text-cedre hover:bg-white"
          onClick={() => {
            onChange([...liste, { nom: "", accroche: "", prix: null, inclus: [], miseEnAvant: false }]);
            setOuverte(liste.length);
          }}
        >
          + Ajouter une offre
        </button>
      )}
    </div>
  );
}

function Champ({ label, aide, children }: { label: string; aide?: string; children: React.ReactNode }) {
  return (
    <label className="mt-4 block">
      <span className="text-sm font-medium text-cedre">{label}</span>
      <span className="mt-1 block">{children}</span>
      {aide && <span className="mt-1 block text-xs text-ink/65">{aide}</span>}
    </label>
  );
}

function PetitBouton({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} onClick={onClick} disabled={disabled} className="flex h-12 w-9 shrink-0 items-center justify-center rounded-lg text-cedre hover:bg-pierre-dark disabled:opacity-30">
      {children}
    </button>
  );
}
