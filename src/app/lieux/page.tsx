import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { CallButton, WhatsAppButton } from "@/components/ContactButtons";
import { LieuxListe } from "@/components/LieuxListe";

export const metadata: Metadata = pageMeta("/lieux", "Morgues et cimetières de Dakar", "Morgues des hôpitaux et cimetières musulmans et chrétiens de Dakar (Yoff, Soumbédioune, Saint-Lazare, Bel-Air) où l'Agence Funéraire de Dakar intervient, avec leur plan Google Maps.");

export default function Lieux() {
  return (
    <>
      <PageHero eyebrow="Lieux utiles" title="Morgues et cimetières de Dakar">
        Les principaux lieux où nous intervenons pour les familles. Vous n&apos;avez pas à vous y rendre seul : nous nous occupons des formalités sur place.
      </PageHero>
      <section className="container-site py-12 md:py-20">
        <LieuxListe />
        <p className="mt-8 text-sm text-ink/70">
          Liste non exhaustive. Nous intervenons aussi dans les autres hôpitaux, cliniques et cimetières de Dakar et du Sénégal.
        </p>
        <div className="mt-12 rounded-2xl bg-cedre p-6 text-white md:flex md:items-center md:justify-between md:gap-8 md:p-8">
          <div>
            <p className="font-serif text-2xl font-semibold">Le défunt est dans l&apos;un de ces lieux ?</p>
            <p className="mt-1 text-white/80">Appelez-nous : nous vous disons quoi faire et nous nous déplaçons, 24 h/24.</p>
          </div>
          <div className="mt-5 flex flex-col gap-3 sm:flex-row md:mt-0 md:shrink-0">
            <CallButton className="!bg-white !text-cedre hover:!bg-pierre-dark" />
            <WhatsAppButton />
          </div>
        </div>
      </section>
    </>
  );
}
