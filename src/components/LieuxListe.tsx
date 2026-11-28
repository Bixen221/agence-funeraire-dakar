"use client";
import { useState } from "react";
import { lieux, lieuTypes, type Lieu } from "@/lib/site";
import { PinIcon } from "@/components/Icons";

type Filtre = "tous" | Lieu["type"];

const mapsUrl = (l: Lieu) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${l.nom}, ${l.zone}, Dakar, Sénégal`)}`;

/** Liste filtrable des morgues et cimetières. Le changement de filtre rejoue une apparition en cascade. */
export function LieuxListe() {
  const [f, setF] = useState<Filtre>("tous");
  const filtres: [Filtre, string][] = [["tous", "Tous"], ...(Object.keys(lieuTypes) as Lieu["type"][]).map((k) => [k, lieuTypes[k].label] as [Filtre, string])];
  const liste = lieux.filter((l) => f === "tous" || l.type === f);

  return (
    <div>
      <div role="group" aria-label="Filtrer les lieux" className="flex flex-wrap gap-2">
        {filtres.map(([k, label]) => (
          <button
            key={k}
            type="button"
            aria-pressed={f === k}
            onClick={() => setF(k)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors duration-300 ${f === k ? "border-cedre bg-cedre text-white" : "border-cedre/25 bg-white text-cedre/80 hover:border-cedre hover:text-cedre"}`}
          >
            {label}
            <span className={`ml-2 rounded-full px-1.5 text-xs ${f === k ? "bg-white/20" : "bg-pierre-dark"}`}>{k === "tous" ? lieux.length : lieux.filter((l) => l.type === k).length}</span>
          </button>
        ))}
      </div>

      <ul key={f} className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {liste.map((l, i) => (
          <li
            key={l.nom}
            style={{ animationDelay: `${i * 70}ms` }}
            className="anim-fade-up group flex flex-col rounded-2xl border border-cedre/15 bg-white p-4 card-shadow sm:p-5 transition-[translate,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-gold hover:shadow-[0_18px_40px_-16px_rgba(30,59,51,.35)]"
          >
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-bronze uppercase">
              <span aria-hidden="true" className={`h-2 w-2 rounded-full ${l.type === "morgue" ? "bg-cedre" : l.type === "musulman" ? "bg-gold-btn" : "bg-[#1f4e8c]"}`} />
              {lieuTypes[l.type].court}
            </p>
            <h3 className="mt-2 font-serif text-xl leading-snug font-semibold text-cedre">{l.nom}</h3>
            <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/70"><PinIcon className="h-4 w-4 shrink-0" />{l.zone}, Dakar</p>
            <p className="mt-2 flex-1 text-sm text-ink/80 sm:mt-3 sm:text-[0.95rem]">{lieuTypes[l.type].action}</p>
            <a
              href={mapsUrl(l)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-1.5 self-start rounded-full text-sm font-semibold text-cedre underline decoration-gold underline-offset-4 transition-colors hover:text-bronze"
            >
              Voir sur Google Maps<span className="sr-only"> (nouvel onglet)</span>
              <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5"><path d="M7 13 13 7M8 7h5v5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
