import { shoppingConnectLinks } from "@/lib/shopping-connect";
export function ShoppingConnectPicks({ slug, buttonLabel }: { slug: string; buttonLabel: string }) {
  const items = shoppingConnectLinks[slug];
  if (!items?.length) return null;
  return (<div className="coupang-picks">{items.map((i) => (
    <div className="coupang-pick" key={i.url}><strong>{i.label}</strong>
      <a className="coupang-pick-button" href={i.url} target="_blank" rel="sponsored nofollow noopener">{buttonLabel} <span aria-hidden="true">↗</span></a>
    </div>))}</div>);
}
