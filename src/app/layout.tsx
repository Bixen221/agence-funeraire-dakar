import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { StickyContact } from "@/components/ContactButtons";
import { site } from "@/lib/site";
import { accueil, ogImage, funeralHomeJsonLd, JsonLd, websiteJsonLd } from "@/lib/seo";

// Polices hébergées dans le dépôt (licence SIL OFL) : le build ne dépend plus de Google Fonts.
const serif = localFont({ src: "./fonts/source-serif-4.woff2", weight: "200 900", variable: "--font-source-serif", display: "swap" });
const inter = localFont({ src: "./fonts/inter.woff2", weight: "100 900", variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: accueil.titre, template: `%s · ${site.name}` },
  description: accueil.description,
  applicationName: site.name,
  keywords: [
    "pompes funèbres Dakar",
    "agence funéraire Dakar",
    "service funéraire Sénégal",
    "obsèques Dakar",
    "enterrement Dakar",
    "lavage mortuaire",
    "corbillard Dakar",
    "permis d'inhumer",
    "rapatriement de corps Sénégal",
    "rapatriement de corps France Sénégal",
    "décès au Sénégal diaspora",
  ],
  alternates: { canonical: "/" },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
  openGraph: { type: "website", locale: "fr_SN", siteName: site.name, url: "/", title: accueil.titre, description: accueil.description, images: [ogImage] },
  twitter: { card: "summary_large_image", title: accueil.titre, description: accueil.description, images: [ogImage.url] },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#1e3b33", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${serif.variable} ${inter.variable}`}>
      <body className="min-h-dvh">
        <a href="#contenu" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded focus:bg-white focus:px-3 focus:py-2">Aller au contenu</a>
        <Header />
        <main id="contenu">{children}</main>
        <Footer />
        <StickyContact />
        <JsonLd data={funeralHomeJsonLd} />
        <JsonLd data={websiteJsonLd} />
      </body>
    </html>
  );
}
