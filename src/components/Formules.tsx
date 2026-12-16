"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { communauteParDefaut, formules, ordreCommunautes, prixAffiche, versets, type Communaute } from "@/lib/site";
import { CheckIcon } from "./Icons";

type C = Communaute;

const photos: Record<C, { src: string; alt: string; legende: string; credit: string }> = {
  // Photos sous licence Unsplash : attribution non obligatoire, crédit gardé ici pour mémoire (retiré de l'affichage le 01/12/2026).
  musulmane: {
    src: "/mosquee-divinite.jpg",
    alt: "La mosquée de la Divinité à Ouakam, au bord de l'océan",
    legende: "Dans le respect des rites musulmans",
    credit: "Mosquée de la Divinité, Ouakam. Photo Eyelit Studio, Unsplash",
  },
  chretienne: {
    src: "/eglise-palmiers.jpg",
    alt: "Une église blanche entourée de palmiers",
    legende: "Dans le respect des rites chrétiens",
    credit: "Photo Stephen Walker, Unsplash",
  },
};

const onglets: Record<C, string> = { chretienne: "Familles chrétiennes", musulmane: "Familles musulmanes" };

export function Formules() {
  const [c, setC] = useState<C>(communauteParDefaut);
  // Animation : les cartes apparaissent l'une après l'autre au défilement et à chaque changement d'onglet.
  // Sans JavaScript ou avec « réduire les animations », tout s'affiche directement.
  const ref = useRef<HTMLDivElement>(null);
  const [armed, setArmed] = useState(false);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    setArmed(true);
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const hidden = armed && !shown;
  return (
    <div ref={ref}>
      <div role="tablist" aria-label="Choisir la communauté" className="relative mx-auto flex w-full max-w-md rounded-full border border-cedre/25 bg-white p-1">
        <span aria-hidden="true" className={`absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-cedre transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${c === ordreCommunautes[1] ? "translate-x-full" : "translate-x-0"}`} />
        {ordreCommunautes.map((k) => [k, onglets[k]] as const).map(([k, label]) => (
          <button key={k} role="tab" aria-selected={c === k} onClick={() => setC(k)} className={`relative z-10 flex-1 rounded-full px-3 py-2.5 text-sm font-semibold transition-colors duration-300 sm:text-base ${c === k ? "text-white" : "text-cedre/80 hover:text-bronze"}`}>
            {label}
          </button>
        ))}
      </div>
      <figure className="relative mt-8 h-56 overflow-hidden rounded-2xl bg-cedre sm:h-60 md:h-72">
        {(Object.keys(photos) as C[]).map((k) => (
          <Image
            key={k}
            src={photos[k].src}
            alt={photos[k].alt}
            fill
            sizes="(min-width: 72rem) 72rem, 100vw"
            aria-hidden={c !== k}
            className={`object-cover transition-[opacity,scale] duration-700 ease-out ${k === "chretienne" ? "object-[center_30%]" : "object-[center_45%]"} ${c === k ? "scale-100 opacity-100" : "scale-105 opacity-0"}`}
          />
        ))}
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-cedre-deep/85 via-cedre-deep/20 to-transparent" />
        <figcaption className="absolute inset-x-0 bottom-0 flex flex-wrap items-end justify-between gap-x-4 gap-y-1 p-4 sm:p-6">
          <span key={c} className="anim-fade-up font-serif text-xl font-semibold text-white sm:text-3xl">{photos[c].legende}</span>
        </figcaption>
      </figure>
      <blockquote key={`verset-${c}`} className="anim-fade-up mx-auto mt-8 max-w-2xl text-center">
        <p className="font-serif text-xl leading-relaxed text-cedre italic sm:text-2xl">« {versets[c].texte} »</p>
        <footer className="mt-3 text-sm text-bronze">{versets[c].reference}</footer>
      </blockquote>
      <div key={`${c}-${shown}`} className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
        {formules[c].map((f, i) => {
          const surDemande = typeof f.prix !== "number";
          return (
            <article
              key={f.nom}
              style={{ animationDelay: `${i * 120}ms` }}
              className={`group relative flex flex-col rounded-2xl border bg-white p-6 card-shadow transition-[translate,box-shadow] duration-300 ease-out hover:-translate-y-1.5 hover:shadow-[0_18px_40px_-16px_rgba(30,59,51,.35)] ${hidden ? "opacity-0" : armed ? "anim-fade-up" : ""} ${f.miseEnAvant ? "border-gold shadow-[0_10px_30px_-12px_rgba(20,35,59,.25)]" : "border-cedre/20"}`}>
              {f.miseEnAvant && <span className="absolute -top-3 left-6 rounded-full bg-gold-btn px-3 py-1 text-xs font-semibold text-white">Recommandée</span>}
              <h3 className="font-serif text-3xl font-semibold text-cedre">{f.nom}</h3>
              <p className="mt-1 text-sm text-ink/80">{f.accroche}</p>
              {f.inclus.length > 0 ? (
                <ul className="mt-5 flex-1 space-y-3 text-[0.95rem]">
                  {f.inclus.map((item) => (
                    <li key={item} className="flex gap-2.5"><CheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-bronze transition-transform duration-300 group-hover:scale-110" /> <span>{item}</span></li>
                  ))}
                </ul>
              ) : (
                <p className="mt-5 flex-1 text-[0.95rem] leading-relaxed text-ink/90">
                  Rapatriement, cérémonie particulière, prestations supplémentaires : dites-nous ce que vous souhaitez, nous préparons avec vous une prise en charge sur mesure.
                </p>
              )}
              {f.option && (
                <p className="mt-5 rounded-xl border border-dashed border-gold bg-pierre-dark/50 px-4 py-3 text-sm text-ink">
                  <span className="block text-xs font-semibold tracking-wide text-bronze uppercase">En option</span>
                  {f.option}
                </p>
              )}
              <p className="mt-6 border-t border-cedre/20 pt-4 font-serif text-3xl font-semibold whitespace-nowrap text-cedre [font-variant-numeric:lining-nums_tabular-nums] lg:text-[1.65rem]">{prixAffiche(f)}</p>
              {surDemande ? (
                <Link href="/contact#ecrire" className="btn btn-outline mt-4 w-full text-cedre hover:bg-cedre hover:text-white">
                  Nous contacter
                </Link>
              ) : (
                <Link href={`/demande?formule=${encodeURIComponent(f.nom)}&communaute=${c}`} className={`btn mt-4 w-full ${f.miseEnAvant ? "btn-call" : "btn-outline text-cedre hover:bg-cedre hover:text-white"}`}>
                  Demander un devis
                </Link>
              )}
            </article>
          );
        })}
      </div>
      <p className="mt-6 text-center text-sm text-ink/80">Prix en francs CFA. Nous confirmons le prix avec vous dès votre appel.</p>
    </div>
  );
}
