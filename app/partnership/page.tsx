import type { Metadata } from "next";
import Link from "next/link";
import { PartnershipForm } from "@/components/PartnershipForm";
import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL } from "@/lib/site";

const TITLE = "제휴·광고 문의";
const DESCRIPTION = "이사·입주청소·설치·집수리 업체 소개, 제휴 링크, 콘텐츠 광고와 데이터 협업 문의를 받습니다. 양식을 남기면 영업일 2~3일 안에 이메일로 답합니다.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/partnership" },
  openGraph: { type: "website", title: `${TITLE} | ${SITE_NAME}`, description: DESCRIPTION, url: "/partnership", images: [DEFAULT_OG_IMAGE] },
};

const contactSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  name: `${SITE_NAME} ${TITLE}`,
  url: `${SITE_URL}/partnership`,
  description: DESCRIPTION,
  inLanguage: "ko-KR",
  about: { "@type": "Organization", "@id": `${SITE_URL}/#organization`, name: SITE_NAME, url: SITE_URL },
};

export default function PartnershipPage() {
  return (
    <section className="partner-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }} />
      <div className="container partner-grid">
        <div>
          <p className="eyebrow dark">PARTNERSHIP</p>
          <h1>제휴·광고 문의</h1>
          <p>{SITE_NAME}은 이사를 준비하는 사람이 견적, 청소, 설치, 집수리, 행정 절차를 순서대로 해결하도록 돕는 정보 사이트입니다. 독자에게 실제로 도움이 되는 서비스라면 함께 소개할 방법을 찾습니다.</p>
          <ul className="partner-types">
            <li><b>업체 소개·입점</b>이사·입주청소·에어컨/TV 설치·집수리 업체의 서비스 지역, 작업 범위, 가격 기준을 관련 글에 소개합니다.</li>
            <li><b>제휴 링크(CPA·CPS)</b>견적 신청, 상담 접수, 생활용품 판매처럼 성과 기준 제휴를 검토합니다.</li>
            <li><b>콘텐츠 광고·스폰서 글</b>광고임을 글 첫머리에 밝히고, 확인 가능한 사실만 씁니다.</li>
            <li><b>데이터·콘텐츠 협업</b>가격·절차 데이터, 공동 조사, 체크리스트 제작 협업을 환영합니다.</li>
          </ul>
          <p>광고·제휴 글도 <Link href="/editorial-policy">편집 원칙</Link>을 따릅니다. 과장된 표현, 확인되지 않은 최저가·순위, 가짜 후기는 싣지 않습니다.</p>
        </div>
        <PartnershipForm />
      </div>
    </section>
  );
}
