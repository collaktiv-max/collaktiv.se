import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

// Lägg till nya publika sidor här.
const PAGES: Array<{ path: string; priority: number }> = [
  { path: "", priority: 1 },
  { path: "/om-oss", priority: 0.8 },
  { path: "/kontakt", priority: 0.6 },
  { path: "/integritetspolicy", priority: 0.3 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((p) => ({
    url: `${SITE_URL}${p.path}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: p.priority,
  }));
}
