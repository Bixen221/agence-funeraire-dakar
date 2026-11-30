import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

const pages = [
  { path: "", priority: 1 },
  { path: "/services", priority: 0.9 },
  { path: "/diaspora", priority: 0.9 },
  { path: "/demarches", priority: 0.8 },
  { path: "/contact", priority: 0.8 },
  { path: "/demande", priority: 0.7 },
  { path: "/lieux", priority: 0.6 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return pages.map(({ path, priority }) => ({ url: `${site.url}${path}`, lastModified, changeFrequency: "monthly", priority }));
}
