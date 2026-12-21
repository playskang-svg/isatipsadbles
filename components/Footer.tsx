"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { navItems, SITE_NAME } from "@/lib/site";
import { ui, isLang, type Lang } from "@/lib/i18n";
const T:Record<string,any>={
 en:{desc:"From one month before moving until your new home is settled, we guide you through easy-to-miss tasks in a simple order.",topics:"Browse topics",info:"Information",about:"About",policy:"Editorial policy",partner:"Partnership",more:"More helpful sites",note:"Contracts, deposits and administrative procedures vary by situation, so please check again with official agencies.",disc:"Some links on this site (moving quote comparison, Soomgo, Coupang Partners, etc.) are affiliate links. If you use them, the site operator may receive a commission. Content and recommendations are written regardless of commissions.",links:[["Appliance guide · choosing moving appliances","https://gajun.kr/"],["Repair wiki · home repair & install","https://suriwiki.com/"],["Gift journal · housewarming gifts","https://present.tipspedia.kr/"],["TipsPedia · life tips","https://tipspedia.kr/"]]},
 zh:{desc:"从搬家前一个月到新家整理完成，按简单顺序 안내容易遗漏的事项。".replace("안내","提示"),topics:"按主题浏览",info:"信息",about:"关于本站",policy:"编辑原则",partner:"合作咨询",more:"更多实用网站",note:"合同、押金和行政程序因个人情况而异，请向官方机构再次确认。",disc:"本站部分链接（搬家报价比较、Soomgo、Coupang Partners 等）为联盟链接。您通过链接使用时，站长可能获得佣金。内容与推荐标准与佣金无关。",links:[["家电指南 · 搬家家电选购","https://gajun.kr/"],["维修百科 · 家居维修安装","https://suriwiki.com/"],["礼物期刊 · 乔迁礼物","https://present.tipspedia.kr/"],["TipsPedia · 生活技巧","https://tipspedia.kr/"]]},
 vi:{desc:"Từ một tháng trước khi chuyển nhà đến khi nhà mới ổn định, chúng tôi hướng dẫn những việc dễ bỏ sót theo thứ tự dễ hiểu.",topics:"Xem theo chủ đề",info:"Thông tin",about:"Giới thiệu",policy:"Nguyên tắc biên tập",partner:"Hợp tác",more:"Trang hữu ích khác",note:"Hợp đồng, tiền đặt cọc và thủ tục hành chính khác nhau theo hoàn cảnh, hãy kiểm tra lại với cơ quan chính thức.",disc:"Một số liên kết trên trang này (so sánh báo giá chuyển nhà, Soomgo, Coupang Partners, v.v.) là liên kết tiếp thị. Khi bạn sử dụng, chủ trang có thể nhận hoa hồng. Nội dung và tiêu chí giới thiệu không phụ thuộc vào hoa hồng.",links:[["Hướng dẫn gia dụng · chọn đồ khi chuyển nhà","https://gajun.kr/"],["Wiki sửa chữa · sửa & lắp đặt nhà","https://suriwiki.com/"],["Tạp chí quà tặng · quà tân gia","https://present.tipspedia.kr/"],["TipsPedia · mẹo cuộc sống","https://tipspedia.kr/"]]},
};
const CITY:Record<string,Record<string,string>>={en:{"인천 집수리":"Incheon home repair","천안 집수리":"Cheonan home repair","용인 집수리":"Yongin home repair","평택 집수리":"Pyeongtaek home repair"},zh:{"인천 집수리":"仁川家居维修","천안 집수리":"天安家居维修","용인 집수리":"龙仁家居维修","평택 집수리":"平泽家居维修"},vi:{"인천 집수리":"Sửa nhà Incheon","천안 집수리":"Sửa nhà Cheonan","용인 집수리":"Sửa nhà Yongin","평택 집수리":"Sửa nhà Pyeongtaek"}};
const CAT:Record<string,string>={"/category/planning":"catPlanning","/category/quotes":"catQuotes","/category/repair-install":"catRepair","/category/admin":"catAdmin","/category/home-care":"catHome","/category/regional":"catRegional"};
export function Footer(){
 const pathname=usePathname()||"/"; const seg=pathname.split("/")[1];
 const lang:Lang|null=isLang(seg)?seg:null; const t=lang?T[lang]:null;
 const name=lang?ui[lang].siteName:SITE_NAME;
 const items=navItems.flatMap((item)=>[item,...(item.children??[])]);
 const label=(href:string,ko:string)=>lang?(CAT[href]?ui[lang][CAT[href]]:(CITY[lang][ko]||ko)):ko;
 const href=(h:string)=>lang?`/${lang}${h}`:h;
 const ext=t?t.links:[["가전비교연구소 · 이사 가전 고르기","https://gajun.kr/"],["수리위키 · 집 수리·설치","https://suriwiki.com/"],["선물저널 · 집들이 선물","https://present.tipspedia.kr/"],["팁스피디아 · 생활꿀팁","https://tipspedia.kr/"]];
 return (<footer className="site-footer"><div className="container footer-grid">
  <div><div className="brand footer-brand"><span className="brand-mark">+</span>{name}</div>
  <p>{t?t.desc:"이사 전 한 달부터 새집 정리가 끝날 때까지, 빠뜨리기 쉬운 일을 쉬운 순서로 안내합니다."}</p></div>
  <div><strong>{t?t.topics:"주제별 보기"}</strong>
  <div className="footer-links">{items.map((item)=><Link key={item.href} href={CAT[item.href]?href(item.href):item.href}>{label(item.href,item.label)}</Link>)}</div></div>
  <div><strong>{t?t.info:"안내"}</strong>
  <div className="footer-links"><Link href="/about">{t?t.about:"사이트 소개"}</Link><Link href="/editorial-policy">{t?t.policy:"편집 원칙"}</Link><Link href="/partnership">{t?t.partner:"제휴·광고 문의"}</Link></div></div>
  <div><strong>{t?t.more:"함께 보면 좋은 정보"}</strong>
  <div className="footer-links">{ext.map(([label,url]:any)=><a key={url} href={url}>{label}</a>)}</div></div>
 </div>
 <div className="container footer-bottom">
  <span>© 2026 {name}</span>
  <span>{t?t.note:"계약·보증금·행정 절차는 개인 상황에 따라 달라질 수 있으므로 공식 기관에서 다시 확인하세요."}</span>
  <span className="footer-disclosure">{t?t.disc:"이 사이트의 일부 링크(이사 견적 비교, 숨고, 쿠팡 파트너스 등)는 제휴 링크이며, 링크를 통해 이용하시면 사이트 운영자가 소정의 수수료를 받을 수 있습니다. 글의 내용과 추천 기준은 수수료와 무관하게 작성합니다."}</span>
 </div></footer>);
}
