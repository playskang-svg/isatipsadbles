"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LANGS = [
  { code: "ko", label: "한국어" },
  { code: "en", label: "English" },
  { code: "zh", label: "中文" },
  { code: "vi", label: "Tiếng Việt" },
] as const;

export function LangSwitcher() {
  const pathname = usePathname() || "/";
  const seg = pathname.split("/")[1];
  const current = ["en", "zh", "vi"].includes(seg) ? seg : "ko";
  const rest = current === "ko" ? pathname : pathname.slice(3) || "/";
  const hrefFor = (code: string) => (code === "ko" ? rest : `/${code}${rest === "/" ? "" : rest}`);
  return (
    <nav className="lang-switcher" aria-label="Language">
      {LANGS.map((l) => (
        <Link key={l.code} href={hrefFor(l.code)} hrefLang={l.code === "zh" ? "zh-CN" : l.code}
          aria-current={current === l.code ? "true" : undefined}
          style={current === l.code ? { fontWeight: 700, textDecoration: "underline" } : undefined}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
