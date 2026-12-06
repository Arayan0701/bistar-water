import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/admin/", "/d", "/api/admin"],
    },
    sitemap: "https://bistarwater.com/sitemap.xml",
  };
}
