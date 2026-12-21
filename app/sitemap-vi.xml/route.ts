import { getArticle } from "@/lib/articles";
import { SITE_URL } from "@/lib/site";
import { coreSlugs } from "@/lib/i18n";
export const dynamic = "force-dynamic";
export function GET() {
  const urls = [`/vi`, ...["planning","quotes","repair-install","admin","home-care","regional"].map(c=>`/vi/category/${c}`), ...coreSlugs.map(s=>`/vi/articles/${s}`)];
  const body = urls.map(u=>{const slug=u.split("/").pop()||"";const ko=getArticle(slug);return `  <url><loc>${SITE_URL}${u}</loc>${ko?`<lastmod>${ko.updatedAt}</lastmod>`:""}</url>`;}).join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`, { headers: { "content-type": "application/xml" } });
}
