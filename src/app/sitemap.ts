import type { MetadataRoute } from "next";
import { EDITORIAL_GUIDES } from "@/lib/travel/editorial-guides";
import { SITE_URL } from "@/lib/travel/repository";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return [
    { url: SITE_URL },
    { url: `${SITE_URL}/holidays` },
    { url: `${SITE_URL}/guides` },
    ...EDITORIAL_GUIDES.map((g) => ({
      url: `${SITE_URL}${g.path}`,
      lastModified: new Date(g.updatedAt),
    })),
    { url: `${SITE_URL}/about` },
    { url: `${SITE_URL}/contact` },
    { url: `${SITE_URL}/privacy` },
    { url: `${SITE_URL}/terms` },
    { url: `${SITE_URL}/cookies` },
  ];
}
