import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle } from "@/lib/articles";
import { coreSlugs, hreflangAlternates, isLang, ogLocale, translated, ui } from "@/lib/i18n";

export const dynamic = "force-dynamic";
const catLabel = (t: Record<string, string>, c: string) =>
  ({ planning: t.catPlanning, quotes: t.catQuotes, "repair-install": t.catRepair, admin: t.catAdmin, "home-care": t.catHome, regional: t.catRegional } as Record<string, string>)[c];

export async function generateMetadata({ params }: { params: Promise<{ lang: string; category: string }> }): Promise<Metadata> {
  const { lang, category } = await params;
  if (!isLang(lang) || !catLabel(ui[lang], category)) return {};
  const path = `/category/${category}`;
  return { title: catLabel(ui[lang], category),
    alternates: { canonical: `/${lang}${path}`, languages: hreflangAlternates(path) },
    openGraph: { locale: ogLocale[lang], title: catLabel(ui[lang], category), url: `/${lang}${path}` } };
}

export default async function LangCategory({ params }: { params: Promise<{ lang: string; category: string }> }) {
  const { lang, category } = await params;
  if (!isLang(lang) || !catLabel(ui[lang], category)) notFound();
  const t = ui[lang];
  const slugs = coreSlugs.filter((s) => getArticle(s)?.category === category);
  return (
    <section className="section"><div className="container">
      <nav className="breadcrumb"><Link href={`/${lang}`}>{t.home}</Link><span>›</span><span>{catLabel(t, category)}</span></nav>
      <h1>{catLabel(t, category)}</h1>
      <div className="article-grid">
        {slugs.map((slug) => { const a = translated[lang][slug]; const ko = getArticle(slug); if (!a) return null; return (
          <article className="article-card" key={slug}>
            {ko?.heroImage && <img src={ko.heroImage.src} alt={a.title} loading="lazy" />}
            <h3><Link href={`/${lang}/articles/${slug}`}>{a.title}</Link></h3><p>{a.description}</p>
          </article>); })}
      </div>
      {slugs.length === 0 && <p>{t.notTranslated}</p>}
    </div></section>
  );
}
