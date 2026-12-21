import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, type ReactNode } from "react";
import { ArticleCard } from "@/components/ArticleCard";
import { CoupangBanner, QuoteBanner } from "@/components/AdFrames";
import { CoupangPicks } from "@/components/CoupangPicks";
import { MaterialPicks } from "@/components/MaterialPicks";
import { ServiceCta } from "@/components/ServiceCta";
import { ShoppingPicks } from "@/components/ShoppingPicks";
import { TenpingBanner, ZIPDOC_LIGHT_LEAD, cleaningCampaign, zipdocFit } from "@/components/TenpingBanner";
import { getArticle, getPublishedArticles, isArticlePublished } from "@/lib/articles";
import { getArticlePicks } from "@/lib/coupang-picks";
import { getInternalLinkRecommendations } from "@/lib/internal-links";
import { getShoppingGuide } from "@/lib/shopping";
import { filterRestrictedArticles, filterRestrictedKeywords, getMovingService } from "@/lib/services";
import { DEFAULT_OG_IMAGE, SITE_KEYWORDS, SITE_NAME, SITE_URL } from "@/lib/site";
import { isAffiliateUrl, withLinkpriceUid } from "@/lib/affiliate";
import { getExtraPicks, getExtraService, getPriceInfo, isoKst, won } from "@/lib/article-extras";
import { coreSlugs, hreflangAlternates } from "@/lib/i18n";

export const dynamic = "force-dynamic";

function renderInlineLinks(text: string, isAvailable: (href: string) => boolean = () => true, track: (href: string) => string = (href) => href) {
  const parts: ReactNode[] = [];
  const pattern = /\[!\[([^\]]*)\]\(([^)]+)\)\]\(((?:https?:\/\/|\/)[^)]+)\)|\[([^\]]+)\]\(((?:https?:\/\/|\/)[^)]+)\)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) parts.push(text.slice(lastIndex, match.index));
    const isButton = match[2] !== undefined;
    const href = track(isButton ? match[3] : match[5]);
    const label = isButton ? match[1] : match[4];
    const sponsored = isAffiliateUrl(href);
    if (href.startsWith("/articles/") && !isAvailable(href)) {
      // 아직 공개 전인 글로는 링크를 걸지 않는다.
      parts.push(label);
    } else if (isButton) {
      // 버튼 이미지 CTA: [![설명](/images/buttons/btn_*.png)](링크)
      const img = <img src={match[2]} alt={label} width={1000} height={290} loading="lazy" />;
      parts.push(href.startsWith("/")
        ? <Link key={`${match.index}-${href}`} href={href} className="btn-image">{img}</Link>
        : <a key={`${match.index}-${href}`} href={href} className="btn-image" target="_blank" rel={sponsored ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer"}>{img}</a>);
    } else {
      parts.push(href.startsWith("/")
        ? <Link key={`${match.index}-${href}`} href={href}>{label}</Link>
        : <a key={`${match.index}-${href}`} href={href} target="_blank" rel={sponsored ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer"}>{label}</a>);
    }
    lastIndex = pattern.lastIndex;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts.length ? parts : text;
}

function displayDate(value: string) {
  if (!value.includes("T")) return value.replaceAll("-", ".");
  return new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(value));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(decodeURIComponent(slug));
  if (!article) return {};
  if (!isArticlePublished(article)) return { title: "공개 예정 글", robots: { index: false, follow: false } };
  // 글별 대표 이미지 우선, 없으면 사이트 기본 OG 이미지
  const heroImageUrl = article.heroImage ? new URL(article.heroImage.src, SITE_URL).toString() : undefined;
  const heroImageType = heroImageUrl ? ({ webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", avif: "image/avif" } as Record<string, string>)[heroImageUrl.split("?")[0].split(".").pop()?.toLowerCase() ?? ""] : undefined;
  const ogImage = article.heroImage && heroImageUrl
    ? { url: heroImageUrl, secureUrl: heroImageUrl, ...(heroImageType ? { type: heroImageType } : {}), width: 1200, height: 675, alt: article.heroImage.alt }
    : DEFAULT_OG_IMAGE;
  return {
    title: article.title,
    description: article.description,
    ...(article.googleNoindex ? { robots: { index: true, follow: true, googleBot: { index: false, follow: true } } } : {}),
    keywords: [article.keyword, ...(article.secondaryKeywords ?? []), article.categoryLabel, SITE_NAME, ...filterRestrictedKeywords(article.slug, SITE_KEYWORDS)],
    alternates: { canonical: `/articles/${encodeURI(article.slug)}`, ...(coreSlugs.includes(article.slug) ? { languages: hreflangAlternates(`/articles/${article.slug}`) } : {}) },
    authors: [{ name: `${SITE_NAME} 편집팀`, url: "/about" }],
    category: article.categoryLabel,
    openGraph: { type: "article", title: article.title, description: article.description, url: `/articles/${encodeURI(article.slug)}`, siteName: SITE_NAME, locale: "ko_KR", publishedTime: article.publishedAt, modifiedTime: article.updatedAt, authors: [SITE_NAME], section: article.categoryLabel, tags: [article.keyword, article.categoryLabel], images: [ogImage] },
    twitter: { card: "summary_large_image", title: article.title, description: article.description, images: [ogImage.url] },
    other: { "og:image:secure_url": ogImage.url },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(decodeURIComponent(slug));
  if (!article || !isArticlePublished(article)) notFound();
  const shoppingGuide = getShoppingGuide(article.slug);
  const coupangPicks = getArticlePicks(article.slug) ?? getExtraPicks(article.slug);
  const priceInfo = getPriceInfo(article.priceKey);
  // 텐핑 배너(한 페이지 최대 2개, 청소 배너는 1개만).
  // 집닥: 인테리어·수리 글은 본문 중간(+청소 배너가 없으면 사이드바), 일반 이사 글은 결론 뒤 1개, 행정 글은 없음.
  // 청소(클린데이즈/청소매니아 중 하나): 이사청소·입주·이사 당일·체크리스트 글의 결론 직전.
  const zipdoc = zipdocFit(article);
  const cleaning = cleaningCampaign(article);
  const lastSection = article.sections.length - 1;
  const cleaningAfter = cleaning ? Math.max(lastSection - 1, 0) : -1;
  let zipdocAfter = zipdoc === "core" ? (lastSection >= 3 ? Math.max(2, Math.floor(article.sections.length / 2)) : lastSection) : zipdoc === "light" ? lastSection : -1;
  if (cleaning && zipdocAfter !== -1 && zipdocAfter === cleaningAfter) zipdocAfter = zipdoc === "light" || cleaningAfter === lastSection ? -1 : lastSection;
  const zipdocAside = zipdoc === "core" && (!cleaning || zipdocAfter === -1);
  // 상품 카드는 지정 소제목 뒤에 놓되, 결론(마지막 소제목) 앞을 넘지 않게 한다.
  const coupangPicksAfter = coupangPicks ? Math.min(coupangPicks.after, Math.max(article.sections.length - 2, 0)) : -1;
  // 링크프라이스(숨고·VPN) 클릭은 u_id=글 슬러그로 어느 글에서 나왔는지 추적한다.
  const trackUrl = (href: string) => withLinkpriceUid(href, article.slug);
  const rawService = article.cta ?? getMovingService(article.slug, article.keyword) ?? getExtraService(article);
  const movingService = rawService ? { ...rawService, url: trackUrl(rawService.url) } : undefined;
  const publishedArticles = getPublishedArticles();
  const publishedArticleHrefs = new Set(publishedArticles.map((item) => `/articles/${item.slug}`));
  const isAvailableHref = (href?: string) => Boolean(href && (!href.startsWith("/articles/") || publishedArticleHrefs.has(href)));
  const recommendations = getInternalLinkRecommendations(article, filterRestrictedArticles(article.slug, publishedArticles), 6);
  const contextualLinks = recommendations.slice(0, 3);
  const related = recommendations.slice(3, 6).map((item) => item.article);
  const articleUrl = `${SITE_URL}/articles/${encodeURI(article.slug)}`;
  const breadcrumbs = article.breadcrumbs ?? [
    { name: article.categoryLabel, href: `/category/${article.category}` },
  ];
  const wordCount = [article.intro, ...article.sections.flatMap((section) => [section.heading, ...section.paragraphs, ...(section.checklist ?? []), ...(section.steps ?? []), ...(section.table?.rows.flat() ?? [])]), ...article.faq.flatMap((item) => [item.question, item.answer])].join(" ").split(/\s+/).length;
  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${articleUrl}/#article`,
    headline: article.title,
    description: article.description,
    url: articleUrl,
    datePublished: isoKst(article.publishedAt),
    dateModified: isoKst(article.updatedAt),
    inLanguage: "ko-KR",
    articleSection: article.categoryLabel,
    about: { "@type": "Thing", name: article.keyword },
    ...(article.secondaryKeywords?.length ? { mentions: article.secondaryKeywords.slice(0, 6).map((name) => ({ "@type": "Thing", name })) } : {}),
    ...(article.answer ? { abstract: article.answer } : {}),
    speakable: { "@type": "SpeakableSpecification", cssSelector: [".answer-box", ".lead"] },
    ...((article.sources?.length || article.source) ? { citation: [...(article.sources ?? []), ...(article.source ? [article.source] : [])].filter((item) => !isAffiliateUrl(item.url)).map((item) => ({ "@type": "CreativeWork", name: item.label, url: item.url })) } : {}),
    keywords: [article.keyword, ...(article.secondaryKeywords ?? []), article.categoryLabel, SITE_NAME, ...filterRestrictedKeywords(article.slug, SITE_KEYWORDS)],
    wordCount,
    isAccessibleForFree: true,
    mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
    author: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: `${SITE_URL}/about` },
    publisher: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL },
    ...(article.heroImage ? { image: `${SITE_URL}${article.heroImage.src}` } : {}),
  };
  const howToSection = article.sections.find((section) => section.steps && section.steps.length >= 3);
  const howToSchema = howToSection ? {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: howToSection.heading,
    step: howToSection.steps!.map((text, index) => ({ "@type": "HowToStep", position: index + 1, text })),
  } : null;
  const faqSchema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: article.faq.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })) };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "홈", item: SITE_URL },
      ...breadcrumbs.map((crumb, index) => ({ "@type": "ListItem", position: index + 2, name: crumb.name, item: `${SITE_URL}${encodeURI(crumb.href)}` })),
      { "@type": "ListItem", position: breadcrumbs.length + 2, name: article.title, item: articleUrl },
    ],
  };
  const regionTreeSchema = article.regionTree ? {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: article.regionTree.title,
    numberOfItems: article.regionTree.districts.flatMap((district) => district.dongs).filter((dong) => isAvailableHref(dong.href)).length,
    itemListElement: article.regionTree.districts.flatMap((district) => district.dongs).filter((dong) => isAvailableHref(dong.href)).map((dong, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: dong.name,
      url: `${SITE_URL}${encodeURI(dong.href ?? "")}`,
    })),
  } : null;

  const regionTreeBlock = article.regionTree ? (
            <section className="region-keyword-tree" aria-labelledby="region-tree-title">
              <p className="eyebrow dark">지역별 연결 정보</p>
              <h2 id="region-tree-title">{article.regionTree.title}</h2>
              <p>{article.regionTree.description}</p>
              <div className="region-tree-grid">
                {article.regionTree.districts.map((district) => (
                  <div className="region-tree-district" key={district.name}>
                    {isAvailableHref(district.href)
                      ? <Link className="region-district-link" href={district.href}>{district.name} 전체 보기 <span aria-hidden="true">→</span></Link>
                      : <span className="region-district-link region-district-pending">{district.name} <small>공개 예정</small></span>}
                    <div className="region-dong-links">
                      {district.dongs.filter((dong) => !article.treeAtBottom || isAvailableHref(dong.href)).map((dong) => (
                        <span className="region-dong-item" key={`${district.name}-${dong.name}`}>
                          {isAvailableHref(dong.href) ? <Link href={dong.href!}>{dong.name}</Link> : <span className="region-dong-pending" title={dong.status ?? "콘텐츠 공개 예정"}>{dong.name}</span>}
                          {dong.apartments && <span className="region-apartment-links">{dong.apartments.map((apartment) => isAvailableHref(apartment.href)
                            ? <Link key={apartment.href} href={apartment.href}>{apartment.name}</Link>
                            : <span className="region-dong-pending" key={apartment.href} title="콘텐츠 공개 예정">{apartment.name}</span>)}</span>}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
  ) : null;

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      {regionTreeSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(regionTreeSchema) }} />}
      {howToSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToSchema) }} />}
      {(article.affiliateNotice || shoppingGuide || movingService || coupangPicks) && <p className="top-disclosure">이 포스팅은 쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다. 이 포스팅은 제휴마케팅이 포함된 광고로 커미션을 지급 받습니다.</p>}
      <header className={`article-hero article-${article.accent}`}>
        <div className="narrow-container">
          <nav className="breadcrumb" aria-label="현재 위치">
            <Link href="/">홈</Link>
            {breadcrumbs.map((crumb) => <Fragment key={crumb.href}><span>›</span><Link href={crumb.href}>{crumb.name}</Link></Fragment>)}
          </nav>
          <p className="eyebrow">{article.categoryLabel} · {article.keyword}</p>
          <h1>{article.title}</h1>
          <p className="article-deck">{article.description}</p>
          {article.cta && <a className="hero-quote-button" href={trackUrl(article.cta.url)} target="_blank" rel="sponsored nofollow noopener noreferrer">{article.cta.buttonLabel} <span aria-hidden="true">↗</span></a>}
          <div className="article-meta"><span>업데이트 {displayDate(article.updatedAt)}</span>{article.checkedAt && <span>사실 확인 {displayDate(article.checkedAt)}</span>}<span>{article.readingTime}분 읽기</span><span>편집팀</span></div>
          {article.badges && <ul className="article-badges">{article.badges.map((badge) => <li key={badge}>{badge}</li>)}</ul>}
        </div>
      </header>
      <div className="article-layout container">
        <aside className="article-aside">
          <strong>이 글의 핵심</strong><p>{article.intro}</p><span className="aside-line" />
          <nav className="article-toc" aria-label="글 목차"><strong>목차</strong><ol>{article.sections.map((section, index) => <li key={section.heading}><a href={`#section-${index + 1}`}>{section.heading}</a></li>)}</ol></nav>
          {zipdocAside && <TenpingBanner campaign="zipdoc" variant="square" placement={`aside-${article.slug}`} />}
        </aside>
        <div className="article-content">
          <details className="mobile-toc"><summary>이 글의 목차</summary><ol>{article.sections.map((section, index) => <li key={section.heading}><span className="mobile-toc-index" aria-hidden="true">{index + 1}</span><a href={`#section-${index + 1}`}>{section.heading}</a></li>)}</ol></details>
          {article.heroImage && (
            <figure className="article-visual article-visual-hero">
              <img src={article.heroImage.src} alt={article.heroImage.alt} width="1200" height="675" fetchPriority="high" />
              <strong className="article-visual-title">{article.heroImage.title}</strong>
              {article.heroImage.caption && <figcaption>{article.heroImage.caption}</figcaption>}
            </figure>
          )}
          {article.answer && (
            <section className="answer-box" aria-label="핵심 답변">
              <strong className="answer-label">핵심 답변</strong>
              <p>{article.answer}</p>
              {article.keyPoints && article.keyPoints.length > 0 && <ul>{article.keyPoints.map((point) => <li key={point}>{point}</li>)}</ul>}
            </section>
          )}
          {priceInfo && (
            <aside className="price-box" aria-label="가격 참고">
              <strong>{priceInfo.title} 공개 거래 가격</strong>
              <dl>
                <div><dt>최저</dt><dd>{won(priceInfo.min)}</dd></div>
                <div className="price-avg"><dt>평균</dt><dd>{won(priceInfo.avg)}</dd></div>
                <div><dt>최고</dt><dd>{won(priceInfo.max)}</dd></div>
              </dl>
              <p>숨고 가격정보 기준({priceInfo.checked.replaceAll("-", ".")} 확인). 고수가 낸 견적 데이터의 범위라 현장 조건에 따라 달라집니다. <a href={priceInfo.sourceUrl} target="_blank" rel="noopener noreferrer">원본 보기 ↗</a></p>
            </aside>
          )}
          <p className="lead">{article.intro}</p>
          {!article.treeAtBottom && regionTreeBlock}
          {article.sections.map((section, index) => (
            <Fragment key={section.heading}>
              <section id={`section-${index + 1}`}>
                <h2>{section.heading}</h2>
                {section.image && (
                  <figure className="article-visual article-visual-section">
                    <img src={section.image.src} alt={section.image.alt} width="1200" height="675" loading="lazy" />
                    <strong className="article-visual-title">{section.image.title}</strong>
                    {section.image.caption && <figcaption>{section.image.caption}</figcaption>}
                  </figure>
                )}
                {section.paragraphs.map((paragraph) => <p key={paragraph}>{renderInlineLinks(paragraph, (href) => isAvailableHref(href), trackUrl)}</p>)}
                {section.table && (
                  <div className="info-table-wrap">
                    <table className="info-table">
                      {section.table.caption && <caption>{section.table.caption}</caption>}
                      <thead><tr>{section.table.head.map((cell) => <th scope="col" key={cell}>{cell}</th>)}</tr></thead>
                      <tbody>{section.table.rows.map((row) => <tr key={row.join("|")}>{row.map((cell, cellIndex) => cellIndex === 0 ? <th scope="row" key={cell}>{cell}</th> : <td key={`${cellIndex}-${cell}`}>{cell}</td>)}</tr>)}</tbody>
                    </table>
                  </div>
                )}
                {section.steps && <ol className="step-list">{section.steps.map((step) => <li key={step}>{step}</li>)}</ol>}
                {section.materials && <MaterialPicks items={section.materials} />}
                {section.coupangBanner && <CoupangBanner bannerKey={section.coupangBanner} />}
                {section.stopList && <div className="stop-list"><strong>여기서 멈추고 맡기세요</strong><ul>{section.stopList.map((item) => <li key={item}>{item}</li>)}</ul></div>}
                {section.checklist && <div className="checklist"><strong>바로 확인하기</strong><ul>{section.checklist.map((item) => <li key={item}>{item}</li>)}</ul></div>}
              </section>
              {coupangPicks && index === coupangPicksAfter && <CoupangPicks items={coupangPicks.items} />}
              {index % 2 === 0 && index <= 4 && contextualLinks[Math.floor(index / 2)] && (() => {
                const recommendation = contextualLinks[Math.floor(index / 2)];
                return (
                  <aside className="contextual-link" aria-label="연관 글 안내">
                    <span>함께 확인하면 좋은 글</span>
                    <p>{recommendation.reason}</p>
                    <Link href={`/articles/${recommendation.article.slug}`}>{recommendation.anchor} <b aria-hidden="true">→</b></Link>
                    <small>{recommendation.article.description}</small>
                  </aside>
                );
              })()}
              {index === 1 && article.quoteBanner && <QuoteBanner headline={article.quoteBanner.headline} sub={article.quoteBanner.sub} url={trackUrl(article.quoteBanner.url)} />}
              {index === 1 && !article.quoteBanner && movingService && <ServiceCta service={movingService} />}
              {index === zipdocAfter && <TenpingBanner campaign="zipdoc" variant="wide" placement={`${zipdoc === "core" ? "mid" : "end"}-${article.slug}`} lead={zipdoc === "light" ? ZIPDOC_LIGHT_LEAD : undefined} />}
              {cleaning && index === cleaningAfter && <TenpingBanner campaign={cleaning} variant="wide" placement={`pre-conclusion-${article.slug}`} />}
            </Fragment>
          ))}
          {shoppingGuide && <ShoppingPicks guide={shoppingGuide} />}
          {article.treeAtBottom && regionTreeBlock}
          {article.sources && <div className="source-box"><strong>자료 출처</strong><p>금액과 조건은 바뀔 수 있습니다. 결정하기 전에 최신 내용을 확인하세요.</p><ul className="source-list">{article.sources.map((item) => <li key={item.url}><a href={item.url} target="_blank" rel={isAffiliateUrl(item.url) ? "sponsored nofollow noopener noreferrer" : "noopener noreferrer"}>{item.label} ↗</a></li>)}</ul></div>}
          {article.source && <div className="source-box"><strong>공식 자료 확인</strong><p>제도와 조건은 바뀔 수 있습니다. 신청하거나 결정하기 전에 최신 내용을 확인하세요.</p><a href={article.source.url} target="_blank" rel="noopener noreferrer">{article.source.label} ↗</a></div>}
          <section className="faq-section"><p className="eyebrow dark">FAQ</p><h2>자주 묻는 질문</h2>{article.faq.map((item) => <details key={item.question}><summary>{item.question}</summary><p>{item.answer}</p></details>)}</section>
          <div className="editor-note"><strong>편집 원칙</strong><p>{article.editorNote ?? "이 글은 일반적인 정보 제공을 목적으로 합니다. 계약·보증금·행정 절차는 개인 상황에 따라 달라질 수 있으므로 최신 공식 정보와 전문가 상담을 함께 확인하세요."}</p></div>
        </div>
      </div>
      {related.length > 0 && <section className="section related-section"><div className="container"><div className="section-heading"><div><p className="eyebrow dark">RELATED GUIDE</p><h2>이 글과 연결되는 다음 단계</h2></div><p>현재 글과 주제·준비 순서가 가까운 글만 골랐습니다.</p></div><div className="article-grid">{related.map((item) => <ArticleCard key={item.slug} article={item} />)}</div></div></section>}
    </article>
  );
}
