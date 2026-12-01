import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { PageHero } from "@/components/PageHero";
import { DemandeForm } from "@/components/DemandeForm";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMeta("/demande", "Demande de devis funéraire", "Demandez un devis de prise en charge funéraire à Dakar en trois étapes, en ligne ou par WhatsApp. Un agent vous rappelle dans les 30 minutes, 24 h/24.");

export default function Demande() {
  return (
    <>
      <PageHero eyebrow="Demande de devis" title="Dites-nous comment vous aider">
        Trois courtes étapes : votre demande nous parvient directement et un agent vous rappelle dans les 30 minutes. Pour une urgence, appelez le {site.phoneDisplay}.
      </PageHero>
      <section className="container-site py-12 md:py-16">
        <Suspense><DemandeForm /></Suspense>
      </section>
    </>
  );
}
