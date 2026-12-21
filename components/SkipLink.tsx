"use client";
import { usePathname } from "next/navigation";
const T:Record<string,string>={en:"Skip to content",zh:"跳到正文",vi:"Bỏ qua đến nội dung"};
export function SkipLink(){const seg=(usePathname()||"/").split("/")[1];return <a className="skip-link" href="#main-content">{T[seg]||"본문 바로가기"}</a>;}
