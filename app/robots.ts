import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
export default function robots(): MetadataRoute.Robots { return { rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/banners/"] }, sitemap: [`${SITE_URL}/sitemap.xml`, `${SITE_URL}/sitemap-en.xml`, `${SITE_URL}/sitemap-zh.xml`, `${SITE_URL}/sitemap-vi.xml`] }; }
