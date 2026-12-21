import { affiliateTarget } from "@/lib/affiliate";
import type { CoupangPick, CoupangProduct } from "@/lib/coupang-picks";
const T:Record<string,any>={
 ko:{btn:"쿠팡에서 가격 보기",note:"상품 가격과 재고는 쿠팡 판매 페이지에서 최종 확인하세요.",reason:{}},
 en:{btn:"View price on Coupang",note:"Please check the final price and stock on the Coupang product page.",reason:{box:"Split heavy items like books and dishes into small boxes to carry them more easily. Check the box size on the product page.",tape:"Wrap the bottom and opening twice to reduce the chance of boxes opening while moving.",bubble:"If you need cushioning for glass and dishes, check the width and length first.",compress:"Vacuum bags help bulky bedding take up less space. Check the size before ordering.","bath-cleaner":"For bathroom grime, read the usage and mixing warnings on the label first.","mold-spray":"Read the usage and mixing warnings on the label before choosing a mold cleaner."}},
 zh:{btn:"在 Coupang 查看价格",note:"商品价格和库存请在 Coupang 商品页最终确认。",reason:{box:"把书和餐具等重物分装到小箱子里更方便搬运，请在商品页确认尺寸。",tape:"把箱底和开口缠两遍，可减少搬运中打开的情况。",bubble:"需要包裹玻璃和餐具的缓冲材料时，请先确认宽度和长度。",compress:"压缩袋可减少被褥体积，下单前请确认尺寸。","bath-cleaner":"处理浴室污垢前，请先阅读标签上的使用方法和禁止混合提示。","mold-spray":"选择除霉产品前，请先阅读标签上的使用方法和禁止混合提示。"}},
 vi:{btn:"Xem giá trên Coupang",note:"Vui lòng kiểm tra giá và tồn kho cuối cùng trên trang sản phẩm Coupang.",reason:{box:"Chia đồ nặng như sách và bát đĩa vào thùng nhỏ để dễ mang hơn. Kiểm tra kích thước thùng trên trang sản phẩm.",tape:"Quấn đáy và miệng thùng hai lần để giảm nguy cơ bung khi vận chuyển.",bubble:"Nếu cần vật liệu đệm cho đồ thủy tinh và bát đĩa, hãy kiểm tra chiều rộng và chiều dài trước.",compress:"Túi nén giúp chăn ga cồng kềnh gọn hơn. Kiểm tra kích thước trước khi đặt.","bath-cleaner":"Với vết bẩn phòng tắm, hãy đọc hướng dẫn và cảnh báo trộn hóa chất trên nhãn trước.","mold-spray":"Đọc hướng dẫn và cảnh báo trộn hóa chất trên nhãn trước khi chọn sản phẩm tẩy mốc."}},
};
export function CoupangPicks({ items, lang="ko" }: { items: (CoupangPick & CoupangProduct)[]; lang?: string }) {
  const t=T[lang]||T.ko;
  return (<div className="coupang-picks">
    {items.map((item)=>(<div className="coupang-pick" key={item.id}>
      <img src={item.img} alt={item.title} width={212} height={212} loading="lazy" referrerPolicy="no-referrer" />
      <strong>{item.title}</strong><p>{t.reason[item.id]||item.reason}</p>
      <a className="coupang-pick-button" href={item.url} target={affiliateTarget} rel="sponsored nofollow noopener" style={{display:"inline-flex",alignItems:"center",minHeight:"48px",padding:"12px 20px"}}>{t.btn} <span aria-hidden="true">↗</span></a>
    </div>))}
    <small>{t.note}</small></div>);
}
