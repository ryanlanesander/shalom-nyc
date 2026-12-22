import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/cell"] }],
    sitemap: "https://shalomccnyc.com/sitemap.xml",
  };
}
