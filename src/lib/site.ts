import formulesData from "@/content/formules.json";
import versetsData from "@/content/versets.json";

export const site = {
  name: "Agence Funéraire de Dakar",
  shortName: "AFD",
  phoneDisplay: "78 380 40 50",
  phoneIntl: "+221 78 380 40 50",
  tel: "tel:+221783804050",
  whatsappNumber: "221783804050",
  email: "agencefunerairedakar@gmail.com",
  address: "Cité Damel, Dakar",
  /** Position de l'agence (14°44'57.9"N 17°27'14.8"W). */
  geo: { lat: 14.749417, lng: -17.454111 },
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=14.749417%2C-17.454111",
  zone: "Dakar, tout le Sénégal et accompagnement des familles à l'étranger",
  url: "https://agencefunerairedakar.com",
};

/** Carte Google Maps intégrable (sans clé d'API) centrée sur l'agence. */
export const mapsEmbedUrl = `https://maps.google.com/maps?q=${site.geo.lat},${site.geo.lng}&z=16&hl=fr&output=embed`;

export function whatsappLink(text?: string) {
  const base = `https://wa.me/${site.whatsappNumber}`;
  return text ? `${base}?text=${encodeURIComponent(text)}` : base;
}

export const nav = [
  { href: "/", label: "Accueil" },
  { href: "/services", label: "Formules" },
  { href: "/demarches", label: "Démarches" },
  { href: "/diaspora", label: "Diaspora" },
  { href: "/lieux", label: "Lieux utiles" },
  { href: "/contact", label: "Contact" },
];

export type Communaute = "musulmane" | "chretienne";

/** Communauté affichée et proposée en premier (onglet actif par défaut des formules). Les familles chrétiennes sont la cible prioritaire. */
export const communauteParDefaut: Communaute = "chretienne";
/** Ordre d'affichage des communautés (onglets, listes de choix). */
export const ordreCommunautes: readonly Communaute[] = ["chretienne", "musulmane"];

/** Une formule telle que saisie dans src/content/formules.json (modifiable depuis l'espace admin). */
export type Formule = {
  nom: string;
  accroche: string;
  /** Prix en FCFA. null ou absent = « Sur demande ». */
  prix?: number | null;
  inclus: string[];
  option?: string;
  miseEnAvant?: boolean;
};

export const formules = formulesData as Record<Communaute, Formule[]>;
export const versets = versetsData as Record<Communaute, { texte: string; reference: string }>;

/** « 150 000 FCFA », ou « Sur demande » quand la formule n'a pas de prix fixe. */
export function prixAffiche(f: Formule) {
  return typeof f.prix === "number" ? fcfa(f.prix) : "Sur demande";
}

/** Formule proposée par défaut (la formule recommandée, sinon la deuxième). */
export function formuleParDefaut(c: Communaute) {
  const liste = formules[c];
  return (liste.find((f) => f.miseEnAvant) ?? liste[1] ?? liste[0])?.nom ?? "";
}

/** Prix d'entrée de gamme d'une communauté, pour les textes (FAQ, référencement). */
export function prixMin(c: Communaute) {
  const prix = formules[c].map((f) => f.prix).filter((p): p is number => typeof p === "number");
  return prix.length ? Math.min(...prix) : null;
}

export const fcfa = (n: number | null) => (n === null ? "" : `${n.toLocaleString("fr-FR").replace(/\s/g, "\u202f")}\u00a0FCFA`);

export type Etape = {
  titre: string;
  texte: string;
  musulman?: string;
  chretien?: string;
};

export const etapes: { phase: string; items: Etape[] }[] = [
  {
    phase: "Les premières heures",
    items: [
      {
        titre: "Nous appeler",
        texte:
          "Dès le décès, appelez-nous ou écrivez sur WhatsApp, de jour comme de nuit. Nous vous disons quoi faire et nous nous déplaçons.",
      },
      {
        titre: "Certificat de décès",
        texte:
          "Il est établi par le médecin de l'hôpital ou, pour un décès à domicile, par un médecin appelé sur place. Nous nous en occupons avec vous.",
      },
      {
        titre: "Conservation du corps",
        texte: "Si nécessaire, nous organisons le transfert et la conservation à la morgue en attendant l'inhumation.",
      },
    ],
  },
  {
    phase: "Les démarches administratives",
    items: [
      {
        titre: "Déclaration à l'état civil",
        texte: "La déclaration du décès est faite au centre d'état civil compétent. Nous préparons et déposons le dossier.",
      },
      {
        titre: "Permis d'inhumer",
        texte: "Il autorise l'inhumation. Nous l'obtenons auprès des services concernés.",
      },
      {
        titre: "Autorisation de transport du corps",
        texte: "Elle est nécessaire pour transporter le défunt, à Dakar comme vers une autre région. Nous la demandons pour vous.",
      },
    ],
  },
  {
    phase: "La préparation et le recueillement",
    items: [
      {
        titre: "Lavage mortuaire",
        texte: "Il est réalisé dans le respect des rites de la famille.",
      },
      {
        titre: "Prière",
        texte: "Nous organisons le temps de prière selon la tradition de la famille.",
        musulman: "Prière mortuaire",
        chretien: "Prière ou veillée de prière",
      },
      {
        titre: "Cercueil",
        texte: "Pour les familles chrétiennes, le cercueil est fourni dans toutes nos formules.",
        musulman: "Non concerné",
        chretien: "Cercueil fourni",
      },
    ],
  },
  {
    phase: "L'inhumation",
    items: [
      {
        titre: "Date de l'enterrement",
        texte: "Nous fixons la date avec la famille et les autorités du cimetière.",
      },
      {
        titre: "Place au cimetière",
        texte: "Nous réservons l'emplacement au cimetière choisi.",
        musulman: "Parcelle au cimetière",
        chretien: "Réservation du caveau",
      },
      {
        titre: "Corbillard vers le cimetière",
        texte: "Le défunt est transporté dignement jusqu'au cimetière.",
      },
      {
        titre: "Décoration de la tombe et fleurs",
        texte: "Avec les formules Classique et Complète, nous décorons la tombe. Pour les familles chrétiennes, la formule Complète comprend le dépôt d'une gerbe de fleurs.",
      },
    ],
  },
];

export const faq = [
  {
    q: "Êtes-vous joignables la nuit et le week-end ?",
    r: "Oui. Nous répondons 24 h/24 et 7 j/7, par téléphone et sur WhatsApp. Nous visons une réponse en moins de 15 minutes.",
  },
  {
    q: "Accompagnez-vous les familles musulmanes et chrétiennes ?",
    r: "Oui. Nous respectons les rites de chaque famille, avec des formules adaptées à chaque communauté.",
  },
  {
    q: "Combien coûte une prise en charge ?",
    r: `Nos formules commencent à ${fcfa(prixMin("musulmane"))} pour les familles musulmanes et à ${fcfa(prixMin("chretienne"))} pour les familles chrétiennes. Les formules Classique et Complète comprennent des bus pour les proches. Pour une cérémonie sur mesure, la formule Spéciale est établie sur demande. Nous confirmons le prix avec vous dès votre appel, avant tout engagement.`,
  },
  {
    q: "Je vis à l'étranger. Pouvez-vous tout gérer pour ma famille ?",
    r: "Oui. Nous coordonnons toute la prise en charge sur place et vous tenons informé par WhatsApp, en tenant compte du décalage horaire.",
  },
  {
    q: "Organisez-vous le rapatriement d'un corps vers le Sénégal ?",
    r: "Oui. Si votre proche est décédé à l'étranger, nous coordonnons son retour avec l'agence funéraire du pays de départ, l'accueillons à l'aéroport de Dakar et assurons la suite jusqu'à l'inhumation. Le prix dépend du pays : nous vous faisons un devis avant tout engagement.",
  },
  {
    q: "Intervenez-vous hors de Dakar ?",
    r: "Oui. Nous intervenons à Dakar et dans les régions du Sénégal. Appelez-nous pour en parler.",
  },
  {
    q: "Quels documents dois-je préparer ?",
    r: "La pièce d'identité du défunt et, si possible, celle du déclarant. Nous vous guidons pour le reste.",
  },
];

export type Lieu = {
  nom: string;
  zone: string;
  type: "morgue" | "musulman" | "chretien";
};

/** Lieux de Dakar où l'agence peut intervenir. Volontairement sans téléphone ni horaires, qui changent. */
export const lieux: Lieu[] = [
  { nom: "Hôpital Principal de Dakar", zone: "Plateau", type: "morgue" },
  { nom: "Centre hospitalier national universitaire de Fann", zone: "Fann", type: "morgue" },
  { nom: "Hôpital général Idrissa Pouye", zone: "Grand Yoff", type: "morgue" },
  { nom: "Hôpital Dalal Jamm", zone: "Guédiawaye", type: "morgue" },
  { nom: "Centre hospitalier national de Pikine", zone: "Pikine", type: "morgue" },
  { nom: "Cimetière musulman de Yoff (Bakhiya)", zone: "Yoff", type: "musulman" },
  { nom: "Cimetière musulman de Soumbédioune", zone: "Médina", type: "musulman" },
  { nom: "Cimetière Saint-Lazare de Béthanie", zone: "Hann Bel-Air", type: "chretien" },
  { nom: "Cimetière de Bel-Air", zone: "Hann Bel-Air", type: "chretien" },
];

export const lieuTypes = {
  morgue: { label: "Morgues", court: "Morgue d'hôpital", action: "Nous faisons les formalités de sortie du corps et le transport vers le domicile, la prière ou le cimetière." },
  musulman: { label: "Cimetières musulmans", court: "Cimetière musulman", action: "Nous organisons l'inhumation : permis d'inhumer, corbillard et accompagnement de la famille." },
  chretien: { label: "Cimetières chrétiens", court: "Cimetière chrétien", action: "Nous réservons le caveau et organisons l'inhumation, du corbillard à l'accompagnement de la famille." },
} as const;
