import { enArticles } from "./i18n-en";
import { zhArticles } from "./i18n-zh";
import { viArticles } from "./i18n-vi";

export type Lang = "en" | "zh" | "vi";
export const LANGS: Lang[] = ["en", "zh", "vi"];
export const isLang = (v: string): v is Lang => (LANGS as string[]).includes(v);

export type TranslatedArticle = {
  title: string; description: string; intro: string;
  points: string[]; checklist: string[]; faq: { q: string; a: string }[];
};

export const translated: Record<Lang, Record<string, TranslatedArticle>> = {
  en: enArticles, zh: zhArticles, vi: viArticles,
};
export const coreSlugs = Object.keys(enArticles);

export const ui: Record<Lang, Record<string, string>> = {
  en: {
    siteName: "Moving Guide Korea", home: "Home", start: "Start moving checklist", core: "Core guides",
    heroTitle: "Moving in Korea, step by step", heroDesc: "Quotes, packing, cleaning, move-in report and deposits — practical moving information for residents in Korea, in one place.",
    latest: "Read these first", checklist: "Checklist", points: "Key points", faq: "FAQ", related: "More guides",
    disclosure: "This page contains Coupang Partners and Naver Shopping Connect affiliate links. A commission may be paid on purchases, at no extra cost to you.", shopButton: "View on Naver Shopping",
    updated: "Updated", checked: "Facts checked", readMin: "min read", editorial: "Editorial team",
    categories: "Browse by stage", notTranslated: "This guide is not translated yet.",
    catPlanning: "Planning", catQuotes: "Quotes & movers", catRepair: "Repair & install", catAdmin: "Admin & bills", catHome: "Cleaning & living", catRegional: "By region",
  },
  zh: {
    siteName: "韩国搬家指南", home: "首页", start: "开始搬家清单", core: "核心指南",
    heroTitle: "在韩国搬家，按顺序来", heroDesc: "报价、打包、保洁、迁入申报和押金——为在韩居民整理的实用搬家信息，一处看全。",
    latest: "先读这些", checklist: "清单", points: "要点", faq: "常见问题", related: "更多指南",
    disclosure: "本页包含 Coupang Partners 和 Naver Shopping Connect 联盟链接。通过链接购买时我们可能获得佣金，不会增加您的费用。", shopButton: "在 Naver 购物查看",
    updated: "更新", checked: "事实核查", readMin: "分钟阅读", editorial: "编辑团队",
    categories: "按阶段浏览", notTranslated: "本指南尚未翻译。",
    catPlanning: "搬家准备", catQuotes: "报价与搬家公司", catRepair: "维修与安装", catAdmin: "行政与费用", catHome: "保洁与整理", catRegional: "按地区",
  },
  vi: {
    siteName: "Hướng dẫn chuyển nhà Hàn Quốc", home: "Trang chủ", start: "Bắt đầu checklist", core: "Bài hướng dẫn chính",
    heroTitle: "Chuyển nhà ở Hàn Quốc, từng bước một", heroDesc: "Báo giá, đóng gói, vệ sinh, khai báo chuyển đến và tiền đặt cọc — thông tin chuyển nhà thực tế cho người sống tại Hàn Quốc.",
    latest: "Đọc trước những bài này", checklist: "Checklist", points: "Điểm chính", faq: "Câu hỏi thường gặp", related: "Bài khác",
    disclosure: "Trang này có liên kết tiếp thị Coupang Partners và Naver Shopping Connect. Chúng tôi có thể nhận hoa hồng khi bạn mua hàng, không làm tăng chi phí của bạn.", shopButton: "Xem trên Naver Shopping",
    updated: "Cập nhật", checked: "Kiểm chứng", readMin: "phút đọc", editorial: "Ban biên tập",
    categories: "Xem theo giai đoạn", notTranslated: "Bài này chưa được dịch.",
    catPlanning: "Chuẩn bị", catQuotes: "Báo giá & đơn vị chuyển nhà", catRepair: "Sửa chữa & lắp đặt", catAdmin: "Hành chính & hóa đơn", catHome: "Vệ sinh & sắp xếp", catRegional: "Theo khu vực",
  },
};

export const hreflangAlternates = (path: string) => ({
  ko: path,
  en: `/en${path === "/" ? "" : path}`,
  "zh-CN": `/zh${path === "/" ? "" : path}`,
  vi: `/vi${path === "/" ? "" : path}`,
  "x-default": path,
});
export const ogLocale: Record<Lang, string> = { en: "en_US", zh: "zh_CN", vi: "vi_VN" };
export const htmlLang: Record<Lang, string> = { en: "en", zh: "zh-CN", vi: "vi" };
