import type { MetadataRoute } from "next";
import { LEGAL_ROTA } from "@/config/legal";
import { PRODUCTS } from "@/config/product";
import { siteUrl } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: siteUrl,
      lastModified: new Date(),
    },
    ...Object.values(PRODUCTS).map((produto) => ({
      url: `${siteUrl}${produto.landing}`,
      lastModified: new Date(),
    })),
    {
      url: `${siteUrl}${LEGAL_ROTA}`,
    },
  ];
}
