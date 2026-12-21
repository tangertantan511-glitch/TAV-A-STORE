import Link from 'next/link'; import { pick, t } from '@/lib/i18n'; import WishlistButton from './WishlistButton'; import QuickAdd from './QuickAdd'; import ProductImage from './ProductImage';
export default function ProductCard({ p, l, priority }: any) {
  const tx = t(l); const vs = [...(p.variants || [])].sort((a: any, b: any) => a.price_mad - b.price_mad); const v = vs[0]; const name = pick(l, p.name_fr, p.name_ar);
  const img = [...(p.product_images || [])].sort((a: any, b: any) => a.position - b.position)[0]?.url;
  const sale = v?.compare_at_mad && +v.compare_at_mad > +v.price_mad; const out = !vs.some((x: any) => x.stock > 0);
  return (<div className="card">
    <Link href={`/${l}/product/${p.slug}`} style={{ textDecoration: 'none' }}>
      <div style={{ position: 'relative' }}>{sale && <span className="badge s">{tx.sale} −{Math.round((1 - v.price_mad / v.compare_at_mad) * 100)}%</span>}{!sale && p.is_new && <span className="badge">{tx.isNew}</span>}<ProductImage url={img} alt={name} slug={p.slug} family={p.family} priority={priority} /></div>
      <p className="lbl mut" style={{ marginTop: 12 }}>{(tx as any)[(p.family || '').toLowerCase()] || p.family}{p.is_demo ? ' · ' + tx.demo : ''}</p><p className="serif" style={{ fontSize: 24, lineHeight: 1.2 }}>{name}</p>
      {v && <p style={{ fontSize: 14 }}>{v.volume_ml} ml · <b>{Number(v.price_mad)} MAD</b>{sale ? <> <s className="mut">{Number(v.compare_at_mad)}</s></> : null}{out ? <span className="mut"> · {tx.out}</span> : null}</p>}
    </Link>
    <WishlistButton slug={p.slug} label={tx.wishlist} /><QuickAdd p={p} name={name} image={img} label={tx.quick} />
  </div>);
}
