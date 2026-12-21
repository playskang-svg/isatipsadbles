"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
const LANGS=[{code:"ko",label:"한국어"},{code:"en",label:"English"},{code:"zh",label:"中文"},{code:"vi",label:"Tiếng Việt"}] as const;
export function LangSwitcher(){
 const pathname=usePathname()||"/"; const seg=pathname.split("/")[1];
 const current=["en","zh","vi"].includes(seg)?seg:"ko";
 const rest=current==="ko"?pathname:pathname.slice(3)||"/";
 const hrefFor=(code:string)=>code==="ko"?rest:`/${code}${rest==="/"?"":rest}`;
 return (<nav className="lang-switcher" aria-label="Language" style={{display:"flex",alignItems:"center",gap:"4px",flexWrap:"wrap",margin:"0 10px"}}>
  {LANGS.map((l,i)=>(<span key={l.code} style={{display:"inline-flex",alignItems:"center",gap:"4px"}}>
   {i>0&&<span aria-hidden="true" style={{opacity:.35}}>|</span>}
   <Link href={hrefFor(l.code)} hrefLang={l.code==="zh"?"zh-CN":l.code} aria-current={current===l.code?"true":undefined}
    style={{padding:"6px 8px",whiteSpace:"nowrap",...(current===l.code?{fontWeight:700,textDecoration:"underline"}:{})}}>{l.label}</Link>
  </span>))}
 </nav>);
}
