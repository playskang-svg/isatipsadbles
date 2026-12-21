import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CoupangBanner } from "@/components/AdFrames";
import { CoupangPicks } from "@/components/CoupangPicks";
import { ShoppingConnectPicks } from "@/components/ShoppingConnectPicks";
import { getArticle } from "@/lib/articles";
import { getArticlePicks } from "@/lib/coupang-picks";
import { getExtraPicks } from "@/lib/article-extras";
import { SITE_URL } from "@/lib/site";
import { coreSlugs, hreflangAlternates, htmlLang, isLang, ogLocale, translated, ui } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ lang: string; slug: string }> }): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLang(lang)) return {};
  const a = translated[lang][decodeURIComponent(slug)];
  if (!a) return {};
  const path = `/articles/${slug}`;
  return {
    title: { absolute: `${a.title} | ${ui[lang].siteName}` }, description: a.description,
    alternates: { canonical: `/${lang}${path}`, languages: hreflangAlternates(path) },
    openGraph: { type: "article", locale: ogLocale[lang], title: a.title, description: a.description, url: `/${lang}${path}`, siteName: ui[lang].siteName },
  };
}

export default async function LangArticle({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug: raw } = await params;
  if (!isLang(lang)) notFound();
  const slug = decodeURIComponent(raw);
  const a = translated[lang][slug];
  const ko = getArticle(slug);
  if (!a || !ko) notFound();
  const t = ui[lang];
  const picks = getArticlePicks(slug) ?? getExtraPicks(slug) ?? getArticlePicks("packing-vs-half-packing-moving-difference");
  const url = `${SITE_URL}/${lang}/articles/${slug}`;
  const schema = {
    "@context": "https://schema.org", "@type": "BlogPosting", headline: a.title, description: a.description,
    url, inLanguage: htmlLang[lang], datePublished: ko.publishedAt, dateModified: ko.updatedAt,
    author: { "@type": "Organization", name: t.siteName, url: `${SITE_URL}/${lang}` },
    publisher: { "@type": "Organization", name: t.siteName, url: SITE_URL },
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
  };
  const faqSchema = { "@context": "https://schema.org", "@type": "FAQPage",
    mainEntity: a.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) };
  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <p className="top-disclosure">{t.disclosure}</p>
      <header className={`article-hero article-${ko.accent}`}>
        <div className="narrow-container">
          <nav className="breadcrumb" aria-label="breadcrumb">
            <Link href={`/${lang}`}>{t.home}</Link><span>›</span>
            <Link href={`/${lang}/category/${ko.category}`}>{({planning:t.catPlanning,quotes:t.catQuotes,'repair-install':t.catRepair,admin:t.catAdmin,'home-care':t.catHome,regional:t.catRegional} as Record<string,string>)[ko.category] || ko.categoryLabel}</Link>
          </nav>
          <h1>{a.title}</h1>
          <p className="article-deck">{a.description}</p>
          <div className="article-meta">
            <span>{t.updated} {ko.updatedAt}</span>
            {ko.checkedAt && <span>{t.checked} {ko.checkedAt}</span>}
            <span>{ko.readingTime} {t.readMin}</span><span>{t.editorial}</span>
          </div>
        </div>
      </header>
      <div className="narrow-container article-body">
        {ko.heroImage && <img src={ko.heroImage.src} alt={a.title} loading="lazy" />}
        <p className="lead">{a.intro}</p>
        <h2>{t.points}</h2>
        <ul>{a.points.map((p) => <li key={p}>{p}</li>)}</ul>
        {picks && <CoupangPicks items={picks.items.slice(0,1)} lang={lang} />}
        <h2>{t.checklist}</h2>
        <ul>{a.checklist.map((c) => <li key={c}>{c}</li>)}</ul>
        {picks && <CoupangPicks items={picks.items.slice(1,2)} lang={lang} />}
        <ShoppingConnectPicks slug={slug} buttonLabel={t.shopButton} />
        {picks && picks.items.length>2 && <CoupangPicks items={picks.items.slice(2)} lang={lang} />}
        <h2>{t.faq}</h2>
        {a.faq.map((f) => (<div key={f.q}><h3>{f.q}</h3><p>{f.a}</p></div>))}
        <h2>{t.related}</h2>
        <ul>
          {coreSlugs.filter((s) => s !== slug).slice(0, 6).map((s) => (
            <li key={s}><Link href={`/${lang}/articles/${s}`}>{translated[lang][s]?.title ?? s}</Link></li>
          ))}
        </ul>
      </div>
    </article>
  );
}
