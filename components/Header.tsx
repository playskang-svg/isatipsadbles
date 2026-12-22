"use client";
import Link from "next/link";
import { useRef } from "react";
import { usePathname } from "next/navigation";
import { navItems, SITE_NAME } from "@/lib/site";
import { consultationUrl } from "@/lib/services";
import { LangSwitcher } from "@/components/LangSwitcher";
import { ui, isLang, type Lang } from "@/lib/i18n";
const T:Record<string,Record<string,string>>={
 en:{quick:"Quick quote",about:"About",partner:"Partnership",menu:"Main menu",open:"Open menu",home:"home",regional:"By region"},
 zh:{quick:"快速报价",about:"关于本站",partner:"合作咨询",menu:"主菜单",open:"打开菜单",home:"首页",regional:"按地区"},
 vi:{quick:"Báo giá nhanh",about:"Giới thiệu",partner:"Hợp tác",menu:"Menu chính",open:"Mở menu",home:"trang chủ",regional:"Theo khu vực"},
};
const CITY:Record<string,Record<string,string>>={en:{"인천 집수리":"Incheon home repair","천안 집수리":"Cheonan home repair","용인 집수리":"Yongin home repair","평택 집수리":"Pyeongtaek home repair"},zh:{"인천 집수리":"仁川家居维修","천안 집수리":"天安家居维修","용인 집수리":"龙仁家居维修","평택 집수리":"平泽家居维修"},vi:{"인천 집수리":"Sửa nhà Incheon","천안 집수리":"Sửa nhà Cheonan","용인 집수리":"Sửa nhà Yongin","평택 집수리":"Sửa nhà Pyeongtaek"}};
const CAT:Record<string,string>={"/category/planning":"catPlanning","/category/quotes":"catQuotes","/category/repair-install":"catRepair","/category/admin":"catAdmin","/category/home-care":"catHome","/category/regional":"catRegional"};
const HEADER_CSS=`
.header-inner{width:min(1400px,calc(100% - 32px));gap:14px}
.brand{font-size:18px;flex:none}
.main-nav{gap:15px;font-size:13px;flex:none}
.main-nav a{white-space:nowrap}
.nav-group{flex:none}
.lang-switcher{margin:0!important;font-size:12.5px;flex-wrap:nowrap!important;flex:none}
.lang-switcher a{padding:6px 5px!important}
.header-cta{padding:9px 14px;font-size:13px;flex:none}
@media(max-width:1500px){html[lang="vi"] .main-nav{display:none}html[lang="vi"] .mobile-menu{display:block;margin-left:auto}}
@media(max-width:1260px){.main-nav{display:none}.mobile-menu{display:block;margin-left:auto}}
@media(max-width:700px){.header-inner{gap:12px}.brand{font-size:16px}}
`;
export function Header(){
 const pathname=usePathname()||"/"; const seg=pathname.split("/")[1];
 const lang:Lang|null=isLang(seg)?seg:null;
 const t=lang?T[lang]:null; const name=lang?ui[lang].siteName:SITE_NAME;
 const label=(href:string,ko:string)=>lang?(CAT[href]?ui[lang][CAT[href]]:(CITY[lang][ko]||ko)):ko;
 const href=(h:string)=>lang?`/${lang}${h}`:h;
 const mobileMenuRef=useRef<HTMLDetailsElement>(null);
 const closeMobileMenu=()=>mobileMenuRef.current?.removeAttribute("open");
 return (<header className="site-header"><style>{HEADER_CSS}</style><div className="container header-inner">
  <Link href={lang?`/${lang}`:"/"} className="brand" aria-label={`${name} ${t?t.home:"홈"}`}><span className="brand-mark" aria-hidden="true">+</span><span>{name}</span></Link>
  <nav className="main-nav" aria-label={t?t.menu:"주요 메뉴"}>
   {navItems.map((item)=>item.children?(
    <div className="nav-group" key={item.href}>
     <Link className="nav-parent" href={href(item.href)}>{label(item.href,item.label)}<span className="nav-chevron" aria-hidden="true">⌄</span></Link>
     <div className="nav-submenu">{item.children.map((child)=>(
      <Link key={child.href} href={lang&&!CAT[child.href]?href(item.href):href(child.href)}>{label(child.href,child.label)}</Link>))}
     </div></div>
   ):(<Link key={item.href} href={href(item.href)}>{label(item.href,item.label)}</Link>))}
  </nav>
  <details className="mobile-menu" ref={mobileMenuRef}>
   <summary aria-label={t?t.open:"메뉴 열기"}><span className="hamburger-lines" aria-hidden="true"><i /><i /><i /></span></summary>
   <nav className="mobile-menu-panel" aria-label={t?t.menu:"모바일 주요 메뉴"}>
    {navItems.map((item)=>(<div className="mobile-nav-group" key={item.href}>
     <Link href={href(item.href)} onClick={closeMobileMenu}>{label(item.href,item.label)}<span aria-hidden="true">→</span></Link>
     {item.children?.map((child)=>(
      <Link className="mobile-submenu-link" key={child.href} href={lang&&!CAT[child.href]?href(item.href):href(child.href)} onClick={closeMobileMenu}><span>{label(child.href,child.label)}</span><span aria-hidden="true">↳</span></Link>))}
    </div>))}
    <Link href="/about" onClick={closeMobileMenu}>{t?t.about:"사이트 소개"}<span aria-hidden="true">→</span></Link>
    <Link href="/partnership" onClick={closeMobileMenu}>{t?t.partner:"제휴·광고 문의"}<span aria-hidden="true">→</span></Link>
   </nav></details>
  <LangSwitcher />
  <a href={consultationUrl} className="header-cta" target="_blank" rel="sponsored noopener noreferrer">{t?t.quick:"빠른견적"} <span aria-hidden="true">↗</span></a>
 </div></header>);
}
