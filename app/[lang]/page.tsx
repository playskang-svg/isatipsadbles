import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CoupangBanner } from "@/components/AdFrames";
import { getArticle } from "@/lib/articles";
import { SITE_URL } from "@/lib/site";
import { coreSlugs, hreflangAlternates, isLang, ogLocale, translated, ui } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  if (!isLang(lang)) return {};
  const t = ui[lang];
  return {
    title: { absolute: t.siteName }, description: t.heroDesc,
    alternates: { canonical: `/${lang}`, languages: hreflangAlternates("/") },
    openGraph: { type: "website", locale: ogLocale[lang], siteName: t.siteName, title: { absolute: t.siteName }, description: t.heroDesc, url: `/${lang}` },
  };
}

export default async function LangHome({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = ui[lang];
  const cats = [
    ["planning", t.catPlanning], ["quotes", t.catQuotes], ["repair-install", t.catRepair],
    ["admin", t.catAdmin], ["home-care", t.catHome], ["regional", t.catRegional],
  ] as const;
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">MOVE SMART, LIVE EASY</p>
            <h1>{t.heroTitle}</h1>
            <p className="hero-description">{t.heroDesc}</p>
            <div className="hero-actions">
              <Link className="primary-button" href={`/${lang}/articles/moving-preparation-checklist`}>{t.start}</Link>
              <Link className="secondary-button" href="#latest">{t.core}</Link>
            </div>
          </div>
        </div>
      </section>
      <section className="section categories-section">
        <div className="container">
          <div className="section-heading"><div><p className="eyebrow dark">MOVING GUIDE</p><h2>{t.categories}</h2></div></div>
          <div className="category-grid">
            {cats.map(([key, label], i) => (
              <Link href={`/${lang}/category/${key}`} className="category-card" key={key}>
                <span className="category-index">0{i + 1}</span><h3>{label}</h3><span className="round-arrow">↗</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section latest-section" id="latest">
        <div className="container">
          <div className="section-heading"><div><p className="eyebrow dark">FIRST CHECK</p><h2>{t.latest}</h2></div></div>
          <div className="article-grid">
            {coreSlugs.map((slug) => {
              const a = translated[lang][slug]; const ko = getArticle(slug);
              if (!a) return null;
              return (
                <article className="article-card" key={slug}>
                  {ko?.heroImage && <img src={ko.heroImage.src} alt={a.title} loading="lazy" />}
                  <h3><Link href={`/${lang}/articles/${slug}`}>{a.title}</Link></h3>
                  <p>{a.description}</p>
                </article>
              );
            })}
          </div>
          <CoupangBanner bannerKey="default" />
        </div>
      </section>
    </>
  );
}
