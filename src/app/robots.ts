import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://calventures.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/products", "/services", "/portfolio"],
        disallow: ["/admin", "/api/", "/checkout"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
