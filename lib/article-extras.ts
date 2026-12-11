import priceData from "@/data/soomgo-prices.json";
import priceLinks from "@/data/soomgo-price-links.json";
import extraPicks from "@/data/coupang-picks-extra.json";
import { getLink } from "@/lib/affiliate";
import type { Article } from "@/lib/articles";
import type { MovingService } from "@/lib/services";

export type PriceInfo = { key: string; title: string; min: number; avg: number; max: number; checked: string; sourceUrl: string; quoteUrl?: string };

const prices = (priceData as { checked: string; prices: Record<string, { title: string; min: number; avg: number; max: number }> });
const priceLinkMap = priceLinks as Record<string, string>;

/** 숨고 가격정보(공개 거래 데이터) 요약. 키가 없으면 undefined. */
export function getPriceInfo(key?: string): PriceInfo | undefined {
  if (!key) return undefined;
  const item = prices.prices[key];
  if (!item) return undefined;
  return { key, ...item, checked: prices.checked, sourceUrl: `https://soomgo.com/prices/${encodeURIComponent(key)}`, quoteUrl: priceLinkMap[key] };
}

export function won(value: number) {
  if (value >= 10000) {
    const man = value / 10000;
    return `${Number.isInteger(man) ? man : man.toFixed(1)}만 원`;
  }
  return `${value.toLocaleString("ko-KR")}원`;
}

/** 글에 지정한 제휴 키·가격 키로 글 중간 견적 안내를 만든다(기존 매칭이 없을 때만 쓴다). */
export function getExtraService(article: Article): MovingService | undefined {
  if (article.ctaKey) {
    try {
      const link = getLink(article.ctaKey);
      return {
        eyebrow: "QUOTE CHECK",
        title: `${article.keyword}, 같은 조건으로 견적을 비교해 보세요`,
        description: "현장 사진과 원하는 작업 범위를 같은 내용으로 보내면 업체별 금액 차이가 어디서 생기는지 바로 보입니다. 금액과 조건은 업체 답변으로 최종 확인하세요.",
        buttonLabel: link.cta || `${link.label} 견적 비교`,
        url: link.url,
      };
    } catch {
      // 사용 중단된 키는 건너뛴다.
    }
  }
  const price = getPriceInfo(article.priceKey);
  if (price?.quoteUrl) {
    return {
      eyebrow: "PRICE CHECK",
      title: `${price.title} 가격, 내 조건으로 다시 받아 보세요`,
      description: `공개 거래 기준 평균은 ${won(price.avg)}이지만 현장 조건에 따라 달라집니다. 사진과 작업 범위를 같은 내용으로 보내 2~3곳 견적을 비교해 보세요.`,
      buttonLabel: `${price.title} 견적 비교`,
      url: price.quoteUrl,
    };
  }
  return undefined;
}

type ExtraPick = { after: number; items: { id: string; reason: string; title: string; img: string; url: string; topic?: string }[] };

/** 신규 글 쿠팡 상품 카드(운영자가 발급한 AF8819972 단축링크만 넣는다). */
export function getExtraPicks(slug: string) {
  const pick = (extraPicks as Record<string, ExtraPick>)[slug];
  if (!pick || !pick.items.length) return undefined;
  return { after: pick.after, items: pick.items.map((item) => ({ ...item, topic: item.topic ?? "" })) };
}

/** 날짜만 있는 값을 한국 시간 ISO 8601 로 바꾼다(구조화 데이터용). */
export function isoKst(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T09:00:00+09:00`;
  return value;
}
