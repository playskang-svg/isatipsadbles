
/**
 * 텐핑 소문내기 캠페인 배너. 링크는 모두 이사팁스 전용 추적 URL, 이미지는 텐핑 제공 크리에이티브만 쓴다.
 * - 집닥(2023112116490001): A/S 기간 언급 금지, 집닥 직원 사칭 금지, 무료체험 오인 문구 금지.
 * - 클린데이즈: 수도권·부산·대구·충청만. 제주·강원·전라·경상(부산·대구 제외) 글엔 넣지 않는다. 부분청소 유도·A/S 언급 금지.
 * - 청소매니아: 경쟁사명 언급 금지(클린데이즈와 같은 블록·위치에 나란히 두지 않음), '가사도우미' 단어 금지.
 */
const DISCLOSURE = "이 배너는 텐핑 소문내기 활동으로, 상담 신청 시 운영자가 광고업체로부터 경제적 대가를 받습니다.";

type Img = { src: string; width: number; height: number };
type Campaign = {
  url: string;
  label: string;
  alt: string;
  button: string;
  lead: string;
  images: { wide: Img; square: Img; vertical?: Img };
};

export const CAMPAIGNS = {
  zipdoc: {
    url: "https://Athog.me/t8hhpisbzf",
    label: "집닥 인테리어 비교견적 광고",
    alt: "집닥 인테리어 무료 비교견적",
    button: "인테리어 비교견적 상담 신청",
    lead: "인테리어·리모델링을 앞두고 있다면 집닥에서 시공비를 확인하고 여러 업체의 무료 비교견적을 받아 보세요.",
    images: {
      wide: { src: "/img/ad/zipdoc-1200x628.jpg", width: 1200, height: 628 },
      square: { src: "/img/ad/zipdoc-538.jpg", width: 538, height: 538 },
      vertical: { src: "/img/ad/zipdoc-300x600.jpg", width: 300, height: 600 },
    },
  },
  cleandays: {
    url: "https://Athog.me/t8hhpitej5",
    label: "클린데이즈 입주·이사 청소 견적 광고",
    alt: "클린데이즈 입주·이사 청소 견적",
    button: "입주·이사 청소 견적 받기",
    lead: "입주 전 청소, 업체마다 견적 차이가 커요. 집 전체 청소 견적을 비교해 보고 정하세요. 공간살균 무상 시공 혜택도 함께 확인해 보세요.",
    images: {
      wide: { src: "/img/ad/cleandays-1200x628.jpg", width: 1200, height: 628 },
      square: { src: "/img/ad/cleandays-538.jpg", width: 538, height: 538 },
    },
  },
  cleanmania: {
    url: "https://Athog.me/t8hhpitej6",
    label: "청소매니아 입주·이사 청소 비교견적 광고",
    alt: "청소매니아 입주·이사 청소 비교견적",
    button: "청소 비교견적 받아 보기",
    lead: "입주 전 청소, 업체마다 견적 차이가 커요. 이사 날짜가 정해졌다면 비교견적부터 받아 보세요.",
    images: {
      wide: { src: "/img/ad/cleanmania-1200x628.jpg", width: 1200, height: 628 },
      square: { src: "/img/ad/cleanmania-538.jpg", width: 538, height: 538 },
    },
  },
} satisfies Record<string, Campaign>;

export type CampaignKey = keyof typeof CAMPAIGNS;
export type BannerVariant = "wide" | "square" | "vertical";

export function TenpingBanner({
  campaign,
  variant = "wide",
  placement,
  lead,
}: {
  campaign: CampaignKey;
  variant?: BannerVariant;
  placement: string;
  lead?: string;
}) {
  const c: Campaign = CAMPAIGNS[campaign];
  const img = c.images[variant] ?? c.images.wide;
  const tag = `${campaign}:${placement}`;
  return (
    <aside className={`tenping-banner tenping-${variant} tenping-${campaign}`} aria-label={c.label}>
      <small className="tenping-disclosure"><span>AD</span>{DISCLOSURE}</small>
      <a href={c.url} target="_blank" rel="sponsored nofollow noopener" className="tenping-image" data-ad-placement={tag}>
        <img src={img.src} width={img.width} height={img.height} loading="lazy" decoding="async" alt={c.alt} />
      </a>
      {variant !== "vertical" && (
        <div className="tenping-copy">
          <p>{lead ?? c.lead}</p>
          <a href={c.url} target="_blank" rel="sponsored nofollow noopener" className="tenping-button" data-ad-placement={`${tag}-button`}>
            {c.button} <span aria-hidden="true">↗</span>
          </a>
        </div>
      )}
    </aside>
  );
}

export { ZIPDOC_LIGHT_LEAD, cleaningCampaign, zipdocFit } from "@/lib/tenping";
