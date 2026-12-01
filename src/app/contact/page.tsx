import type { Metadata } from "next";
import { faqJsonLd, JsonLd, pageMeta } from "@/lib/seo";
import { PageHero } from "@/components/PageHero";
import { CallButton, WhatsAppButton } from "@/components/ContactButtons";
import { MailIcon, PhoneIcon, PinIcon, GlobeIcon } from "@/components/Icons";
import { faq, mapsEmbedUrl, site } from "@/lib/site";
import { ContactForm } from "@/components/ContactForm";

export const metadata: Metadata = pageMeta("/contact", "Contact 24 h/24 et questions fréquentes", `Contactez l'Agence Funéraire de Dakar 24 h/24 au ${site.phoneDisplay}, par téléphone ou WhatsApp. Cité Damel, Dakar. Intervention dans tout le Sénégal.`);

export default function Contact() {
  const infos = [
    { icon: PhoneIcon, label: "Téléphone et WhatsApp", value: `${site.phoneDisplay} (depuis l'étranger : ${site.phoneIntl})`, href: site.tel },
    { icon: MailIcon, label: "E-mail", value: site.email, href: `mailto:${site.email}` },
    { icon: PinIcon, label: "Adresse (voir sur Google Maps)", value: site.address, href: site.mapsUrl },
    { icon: GlobeIcon, label: "Zone couverte", value: site.zone },
  ];
  return (
    <>
      <PageHero eyebrow="Contact" title="Nous sommes joignables à toute heure">
        Un membre de l&apos;équipe vous répond 24 h/24 et 7 j/7.
      </PageHero>
      <section className="container-site grid gap-8 py-12 md:grid-cols-2 md:py-20">
        <ul className="space-y-4">
          {infos.map(({ icon: Icon, label, value, href }) => (
            <li key={label} className="flex gap-4 rounded-2xl border border-cedre/20 bg-white card-shadow p-5">
              <Icon className="h-6 w-6 shrink-0 text-bronze" />
              <div className="min-w-0">
                <p className="text-sm text-ink/80">{label}</p>
                {href ? <a href={href} {...(href.startsWith("http") ? { target: "_blank", rel: "noopener" } : {})} className="font-medium break-words text-cedre underline-offset-4 transition-colors hover:text-bronze hover:underline">{value}</a> : <p className="font-medium text-cedre">{value}</p>}
              </div>
            </li>
          ))}
        </ul>
        <div className="rounded-2xl bg-cedre p-6 text-white md:p-8">
          <h2 className="font-serif text-3xl font-semibold">Besoin d&apos;aide maintenant ?</h2>
          <p className="mt-2 text-white/80">Appelez-nous ou écrivez-nous. Nous vous répondons en moins de 15 minutes.</p>
          <div className="mt-6 flex flex-col gap-3"><CallButton className="!bg-gold-btn !text-white hover:!bg-[#7d6035]" /><WhatsAppButton /></div>
        </div>
      </section>
      <section id="plan" className="container-site scroll-mt-24 pb-12 md:pb-16">
        <h2 className="h2">Nous trouver</h2>
        <p className="lead mt-3">{site.address}. <a href={site.mapsUrl} target="_blank" rel="noopener" className="font-medium text-bronze underline underline-offset-4 hover:text-cedre">Ouvrir l&apos;itinéraire dans Google Maps</a></p>
        <div className="mt-6 overflow-hidden rounded-2xl border border-cedre/20 card-shadow">
          <iframe title={`Plan d'accès : ${site.name}, ${site.address}`} src={mapsEmbedUrl} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block h-72 w-full md:h-96" />
        </div>
      </section>
      <section id="ecrire" className="container-site scroll-mt-24 pb-16 md:pb-24">
        <div className="mx-auto max-w-2xl">
          <h2 className="h2">Écrivez-nous</h2>
          <p className="lead mt-3">Une question, une formule sur mesure ? Laissez-nous un message, nous vous répondons rapidement.</p>
          <div className="mt-8"><ContactForm /></div>
        </div>
      </section>
      <section id="faq" className="container-site scroll-mt-24 pb-16 md:pb-24">
        <h2 className="h2">Questions fréquentes</h2>
        <div className="mt-8 divide-y divide-cedre/15 rounded-2xl border border-cedre/20 bg-white card-shadow">
          {faq.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-cedre transition-colors hover:text-bronze">
                {f.q}<span className="text-2xl text-bronze transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-ink/80">{f.r}</p>
            </details>
          ))}
        </div>
      </section>
      <JsonLd data={faqJsonLd} />
    </>
  );
}
