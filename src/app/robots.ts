import type { MetadataRoute } from "next";

import { site } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/busca", "/conta", "/cha-de-lingerie/lista/", "/cha-de-lingerie/criar", "/colecoes/sexshop"],
    },
    sitemap: `${site.url}/sitemap.xml`,
  };
}
