"use client";

import { useState, type FormEvent } from "react";

const TYPES = ["업체 소개·입점(이사·청소·설치·수리)", "제휴 링크·CPA/CPS", "콘텐츠 광고·스폰서 글", "배너·광고 게재", "데이터·콘텐츠 협업", "기타"];

export function PartnershipForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setMessage("");
    try {
      const res = await fetch("/api/partnership", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          company: data.get("company"),
          name: data.get("name"),
          email: data.get("email"),
          phone: data.get("phone"),
          type: data.get("type"),
          area: data.get("area"),
          message: data.get("message"),
          agree: data.get("agree") === "on",
          website: data.get("website"),
          page: typeof document !== "undefined" ? `${location.href} | ref: ${document.referrer || "-"}` : "",
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || "접수 중 문제가 생겼어요.");
      setStatus("done");
      setMessage("접수됐습니다. 영업일 기준 2~3일 안에 적어 주신 이메일로 답장드립니다.");
      form.reset();
      if (typeof window !== "undefined" && "gtag" in window) (window as unknown as { gtag: (...args: unknown[]) => void }).gtag("event", "generate_lead", { form: "partnership" });
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "접수 중 문제가 생겼어요.");
    }
  }

  return (
    <form className="partner-form" onSubmit={onSubmit} noValidate>
      <label>업체·기관명 *<input name="company" required maxLength={80} autoComplete="organization" /></label>
      <label>담당자 이름<input name="name" maxLength={40} autoComplete="name" /></label>
      <label>답장 받을 이메일 *<input name="email" type="email" required maxLength={120} autoComplete="email" /></label>
      <label>연락처(선택)<input name="phone" type="tel" maxLength={30} autoComplete="tel" /></label>
      <label>제휴 유형
        <select name="type" defaultValue={TYPES[0]}>{TYPES.map((type) => <option key={type}>{type}</option>)}</select>
      </label>
      <label>서비스 지역·분야<input name="area" maxLength={120} placeholder="예: 천안·아산 입주청소, 수도권 포장이사" /></label>
      <label>문의 내용 *<textarea name="message" required minLength={10} maxLength={2000} placeholder="제안 내용, 원하는 노출 방식, 일정과 예산 범위를 적어 주세요." /></label>
      <span className="hp" aria-hidden="true"><label>웹사이트<input name="website" tabIndex={-1} autoComplete="off" /></label></span>
      <label className="agree"><input type="checkbox" name="agree" required />문의 답변을 위해 업체명·담당자·이메일·연락처를 수집하며, 답변 완료 후 1년 뒤 파기합니다. 동의하지 않으면 접수할 수 없습니다.</label>
      <button type="submit" disabled={status === "sending"}>{status === "sending" ? "보내는 중…" : "제휴 문의 보내기"}</button>
      {message && <p className="form-status" role="status" style={{ color: status === "done" ? "#1d6b46" : "#b3261e" }}>{message}</p>}
    </form>
  );
}
