import type { Article } from "./articles";

// 텐핑 배너(components/TenpingBanner.tsx)를 어느 글에 어떤 캠페인으로 넣을지 정한다.
type Fit = Pick<Article, "category" | "keyword" | "title" | "slug">;
const text = (a: Fit) => `${a.title} ${a.keyword} ${a.slug}`;

const INTERIOR_PATTERN = /인테리어|리모델링|리폼|도배|장판|바닥|마루|욕실|화장실|주방|싱크|타일|줄눈|샷시|창호|몰딩|도장|페인트|필름|시공|수리|보수|교체|설치|누수|결로|곰팡이|단열|구축|노후|하자|공사/;

/**
 * 집닥 배너 강도.
 * core: 인테리어·수리 글 → 본문 중간 wide (+ 청소 배너가 없으면 사이드바 square)
 * light: 일반 이사 준비·견적·지역 글 → 결론 뒤 wide 1개 (이사 전 인테리어 맥락 문구)
 * none: 행정·공과금 글
 */
export function zipdocFit(article: Fit): "core" | "light" | "none" {
  if (article.category === "home-care" || article.category === "repair-install") return "core";
  if (/interior|remodel|repair|reform/.test(article.slug) || INTERIOR_PATTERN.test(text(article))) return "core";
  if (article.category === "admin") return "none";
  return "light";
}

export const ZIPDOC_LIGHT_LEAD = "이사 전에 도배·바닥·욕실 같은 인테리어 공사를 계획하고 있다면, 입주 날짜에 맞춰 집닥에서 시공비를 확인하고 무료 비교견적을 받아 두세요.";

const CLEANING_PATTERN = /청소|입주|이사\s*당일|당일|체크리스트|준비물|이사\s*준비|cleaning|checklist|move-in/i;
// 클린데이즈 서비스 지역 밖(부산·대구 제외 경상, 전라, 강원, 제주)
const CLEANDAYS_EXCLUDED = /제주|서귀포|강원|춘천|원주|강릉|속초|동해|삼척|태백|전라|전남|전북|광주|전주|군산|익산|여수|순천|목포|광양|경상|경남|경북|울산|창원|마산|진주|김해|양산|거제|통영|포항|구미|경주|안동|김천|영주|상주|경산|jeju|gangwon|jeolla|gwangju|jeonju|ulsan|changwon|pohang|gimhae/i;

/** 청소 배너를 넣을 글이면 캠페인을, 아니면 null. 한 페이지엔 하나만, slug 해시로 번갈아 고른다. */
export function cleaningCampaign(article: Fit): "cleandays" | "cleanmania" | null {
  if (article.category === "admin") return null;
  if (!CLEANING_PATTERN.test(text(article))) return null;
  if (CLEANDAYS_EXCLUDED.test(text(article))) return "cleanmania";
  let h = 0;
  for (const ch of article.slug) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % 2 === 0 ? "cleandays" : "cleanmania";
}
