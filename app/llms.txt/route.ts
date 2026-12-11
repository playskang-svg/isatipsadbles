import { categoryMeta, getPublishedArticles } from "@/lib/articles";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-dynamic";

// AI 검색·답변 엔진용 안내 파일(llms.txt). 지역 조합 페이지는 빼고 주제별 가이드만 싣는다.
export function GET() {
  const articles = getPublishedArticles().filter((article) => article.category !== "regional" && !article.googleNoindex);
  const lines: string[] = [
    `# ${SITE_NAME}`,
    "",
    `> ${SITE_DESCRIPTION}`,
    "",
    "이사 전 한 달부터 입주·정착까지 생기는 문제(견적, 비용, 청소, 설치, 집수리, 행정 절차)를 한 가지씩 해결하는 한국어 실용 가이드입니다. 가격은 공개 거래 자료(숨고 가격정보 등)와 확인 날짜를, 제도는 정부24·국가법령정보센터 등 공식 출처를 함께 적습니다.",
    "",
    "## 안내",
    `- [사이트 소개](${SITE_URL}/about): 운영 목적과 다루는 주제`,
    `- [편집 원칙](${SITE_URL}/editorial-policy): 출처 확인, 광고·제휴 표시 기준`,
    `- [제휴·광고 문의](${SITE_URL}/partnership): 업체 소개, 제휴 링크, 콘텐츠 협업 문의`,
    `- [이사 비용 계산기](${SITE_URL}/tools/moving-cost/): 집 크기·날짜별 이사 비용과 D-Day 체크리스트`,
    "",
  ];
  for (const [category, meta] of Object.entries(categoryMeta)) {
    if (category === "regional") continue;
    const list = articles.filter((article) => article.category === category);
    if (!list.length) continue;
    lines.push(`## ${meta.label}`, `${meta.description}`, `- [${meta.label} 전체](${SITE_URL}/category/${category})`);
    for (const article of list) lines.push(`- [${article.title}](${SITE_URL}/articles/${encodeURI(article.slug)}): ${article.description}`);
    lines.push("");
  }
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, max-age=600, s-maxage=3600, stale-while-revalidate=86400" },
  });
}
