import type { Metadata } from "next";
import { faq, formules, site } from "@/lib/site";

/** Métadonnées d'une page : titre, description, URL canonique et aperçu de partage (Open Graph, X). */
export function pageMeta(path: string, title: string, description: string, absolute = false): Metadata {
  return {
    title: absolute ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", locale: "fr_SN", siteName: site.name, url: path, title, description, images: [ogImage] },
    twitter: { card: "summary_large_image", title, description, images: [ogImage.url] },
  };
}

export const accueil = {
  titre: "Pompes funèbres à Dakar 24 h/24 · Agence Funéraire de Dakar",
  description:
    `Pompes funèbres à Dakar : prise en charge complète du défunt, de l'hôpital à l'inhumation. Démarches, lavage mortuaire, corbillard, cimetière. Familles musulmanes, chrétiennes et diaspora. 24 h/24 au ${site.phoneDisplay}.`,
};

export const ogImage = { url: "/og-image.png", width: 1200, height: 630, alt: `Agence Funéraire de Dakar, pompes funèbres à Dakar, 24 h/24 au ${site.phoneDisplay}` };


/** Fiche « entreprise locale » lue par Google, Bing et les assistants (données structurées schema.org). */
export const funeralHomeJsonLd = {
  "@context": "https://schema.org",
  "@type": "FuneralHome",
  "@id": `${site.url}/#agence`,
  name: site.name,
  url: site.url,
  logo: `${site.url}/logo-512.png`,
  image: `${site.url}${ogImage.url}`,
  description:
    "Pompes funèbres à Dakar : prise en charge complète du défunt de l'hôpital à l'inhumation, démarches administratives, lavage mortuaire, corbillard et cimetière. Rapatriement de corps vers le Sénégal. Familles musulmanes et chrétiennes, au Sénégal et dans la diaspora.",
  telephone: site.phoneIntl,
  email: site.email,
  address: { "@type": "PostalAddress", streetAddress: "Cité Damel", addressLocality: "Dakar", addressRegion: "Dakar", addressCountry: "SN" },
  geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
  hasMap: site.mapsUrl,
  areaServed: [
    { "@type": "City", name: "Dakar" },
    { "@type": "Country", name: "Sénégal" },
  ],
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "00:00",
    closes: "23:59",
  },
  priceRange: (() => {
    const prix = (["musulmane", "chretienne"] as const).flatMap((c) => formules[c].map((f) => f.prix)).filter((p): p is number => typeof p === "number");
    return `${Math.min(...prix).toLocaleString("fr-FR")} à ${Math.max(...prix).toLocaleString("fr-FR")} FCFA`;
  })(),
  currenciesAccepted: "XOF",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: site.phoneIntl,
    contactType: "customer service",
    availableLanguage: ["fr"],
    hoursAvailable: "Mo-Su 00:00-23:59",
  },
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Formules de prise en charge funéraire",
    itemListElement: (["musulmane", "chretienne"] as const).flatMap((c) =>
      formules[c].filter((f) => typeof f.prix === "number").map((f) => ({
        "@type": "Offer",
        name: `Formule ${f.nom} (familles ${c === "musulmane" ? "musulmanes" : "chrétiennes"})`,
        price: String(f.prix),
        priceCurrency: "XOF",
        url: `${site.url}/services`,
      })),
    ),
  },
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${site.url}/#site`,
  url: site.url,
  name: site.name,
  inLanguage: "fr-SN",
  publisher: { "@id": `${site.url}/#agence` },
};

export const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.r } })),
};

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}
