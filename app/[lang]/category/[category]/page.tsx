import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getArticle } from "@/lib/articles";
import { coreSlugs, hreflangAlternates, isLang, ogLocale, translated, ui } from "@/lib/i18n";
import { CoupangPicks } from "@/components/CoupangPicks";
import { getArticlePicks } from "@/lib/coupang-picks";
export const dynamic="force-dynamic";
const catLabel=(t:Record<string,string>,c:string)=>({planning:t.catPlanning,quotes:t.catQuotes,"repair-install":t.catRepair,admin:t.catAdmin,"home-care":t.catHome,regional:t.catRegional} as Record<string,string>)[c];
const DESC:Record<string,Record<string,string>>={
 en:{planning:"Checklists and preparation steps before moving day in Korea.",quotes:"How to compare moving quotes and choose a moving company.", "repair-install":"Repair and installation guides for your new home.",admin:"Move-in report, address change, utilities and paperwork.", "home-care":"Moving cleaning, organizing and settling in.",regional:"Regional moving guides are currently in Korean. Start with the core guides below, translated for residents in Korea."},
 zh:{planning:"韩国搬家前的清单与准备步骤。",quotes:"如何比较搬家报价并选择搬家公司。","repair-install":"新家维修与安装指南。",admin:"迁入申报、地址变更、水电燃气与行政手续。","home-care":"搬家保洁、整理与入住安顿。",regional:"按地区搬家指南目前为韩语。请先阅读下方为在韩居民翻译的核心指南。"},
 vi:{planning:"Checklist và các bước chuẩn bị trước ngày chuyển nhà tại Hàn Quốc.",quotes:"Cách so sánh báo giá và chọn đơn vị chuyển nhà.","repair-install":"Hướng dẫn sửa chữa và lắp đặt cho nhà mới.",admin:"Khai báo chuyển đến, đổi địa chỉ, điện nước và thủ tục.", "home-care":"Vệ sinh khi chuyển nhà, sắp xếp và ổn định chỗ ở.",regional:"Hướng dẫn theo khu vực hiện bằng tiếng Hàn. Hãy bắt đầu với các bài chính bên dưới, đã dịch cho người sống tại Hàn Quốc."},
};
const COUNT:Record<string,(n:number)=>string>={en:(n)=>`${n} guides`,zh:(n)=>`共 ${n} 篇指南`,vi:(n)=>`${n} bài hướng dẫn`};
export async function generateMetadata({params}:{params:Promise<{lang:string;category:string}>}):Promise<Metadata>{
 const {lang,category}=await params; if(!isLang(lang)||!catLabel(ui[lang],category))return{};
 const path=`/category/${category}`; const title=`${catLabel(ui[lang],category)} | ${ui[lang].siteName}`;
 return {title:{absolute:title},description:DESC[lang][category],alternates:{canonical:`/${lang}${path}`,languages:hreflangAlternates(path)},openGraph:{locale:ogLocale[lang],title,description:DESC[lang][category],url:`/${lang}${path}`,siteName:ui[lang].siteName}};
}
export default async function LangCategory({params}:{params:Promise<{lang:string;category:string}>}){
 const {lang,category}=await params; if(!isLang(lang)||!catLabel(ui[lang],category))notFound();
 const t=ui[lang];
 let slugs=coreSlugs.filter((s)=>getArticle(s)?.category===category);
 const isRegional=category==="regional";
 if(isRegional||slugs.length===0) slugs=coreSlugs;
 const picks=getArticlePicks("packing-vs-half-packing-moving-difference");
 return (<section className="section"><div className="container">
  <p className="top-disclosure">{t.disclosure}</p>
  <nav className="breadcrumb"><Link href={`/${lang}`}>{t.home}</Link><span>›</span><span>{catLabel(t,category)}</span></nav>
  <h1>{catLabel(t,category)}</h1><p>{DESC[lang][category]}</p><p>{COUNT[lang](slugs.length)}</p>
  {picks&&<CoupangPicks items={picks.items.slice(0,1)} lang={lang} />}
  <div className="article-grid">{slugs.map((slug)=>{const a=translated[lang][slug];const ko=getArticle(slug);if(!a)return null;return(
   <article className="article-card" key={slug}>{ko?.heroImage&&<img src={ko.heroImage.src} alt={a.title} loading="lazy" />}
   <h3><Link href={`/${lang}/articles/${slug}`}>{a.title}</Link></h3><p>{a.description}</p></article>);})}
  </div>
  {picks&&<CoupangPicks items={picks.items.slice(1)} lang={lang} />}
 </div></section>);
}
