// 제휴·광고 문의 접수: 구글 설문지(psaksg 계정 '이사준비백서 제휴·광고 문의', 새 응답 이메일 알림 켜짐)로 전달한다.
export const dynamic = "force-dynamic";

const FORM_ACTION = "https://docs.google.com/forms/d/e/1FAIpQLSffU54U3_KEYWGVfql2UTAHErJhtnHs4ZIBN09tbzwnxzT6Kg/formResponse";
const ENTRY = {
  company: "entry.1030462689",
  name: "entry.2048230114",
  email: "entry.486892463",
  type: "entry.1064123673",
  area: "entry.770079456",
  message: "entry.671391790",
  phone: "entry.2123274657",
  page: "entry.1785857358",
} as const;

const NOINDEX = { "X-Robots-Tag": "noindex", "Cache-Control": "no-store" };
const clip = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && !/^https:\/\/isatips\.adbles\.com$|^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return Response.json({ error: "허용되지 않은 요청이에요." }, { status: 403, headers: NOINDEX });
  }
  let body: Record<string, unknown>;
  try {
    const raw = await request.text();
    if (raw.length > 8000) return Response.json({ error: "문의 내용이 너무 길어요." }, { status: 413, headers: NOINDEX });
    body = JSON.parse(raw);
  } catch {
    return Response.json({ error: "요청 형식을 확인해 주세요." }, { status: 400, headers: NOINDEX });
  }
  if (clip(body.website, 100)) return Response.json({ ok: true }, { headers: NOINDEX }); // 봇용 숨김 칸
  const email = clip(body.email, 120);
  const company = clip(body.company, 80);
  const message = clip(body.message, 2000);
  if (!company) return Response.json({ error: "업체·기관명을 적어 주세요." }, { status: 400, headers: NOINDEX });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return Response.json({ error: "답장 받을 이메일을 정확히 적어 주세요." }, { status: 400, headers: NOINDEX });
  if (message.length < 10) return Response.json({ error: "문의 내용을 10자 이상 적어 주세요." }, { status: 400, headers: NOINDEX });
  if (body.agree !== true) return Response.json({ error: "개인정보 수집·이용에 동의해 주세요." }, { status: 400, headers: NOINDEX });

  const form = new URLSearchParams();
  form.set(ENTRY.company, company);
  form.set(ENTRY.name, clip(body.name, 40));
  form.set(ENTRY.email, email);
  form.set(ENTRY.type, clip(body.type, 40));
  form.set(ENTRY.area, clip(body.area, 120));
  form.set(ENTRY.message, message);
  form.set(ENTRY.phone, clip(body.phone, 30));
  form.set(ENTRY.page, clip(body.page, 300));
  try {
    const res = await fetch(FORM_ACTION, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: form.toString(), redirect: "manual" });
    if (res.status >= 400) throw new Error(`form ${res.status}`);
  } catch (error) {
    console.error("partnership form", error);
    return Response.json({ error: "접수 중 문제가 생겼어요. 잠시 뒤 다시 시도하거나 이메일로 보내 주세요." }, { status: 502, headers: NOINDEX });
  }
  return Response.json({ ok: true }, { headers: NOINDEX });
}
