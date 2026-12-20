import Link from 'next/link'; import { pick, t } from '@/lib/i18n'; import WishlistButton from './WishlistButton'; import QuickAdd from './QuickAdd';
export default function ProductCard({ p, l }: any) {
  const tx = t(l); const vs = [...(p.variants || [])].sort((a: any, b: any) => a.price_mad - b.price_mad); const v = vs[0]; const name = pick(l, p.name_fr, p.name_ar);
  const img = [...(p.product_images || [])].sort((a: any, b: any) => a.position - b.position)[0]?.url;
  const sale = v?.compare_at_mad && +v.compare_at_mad > +v.price_mad;
  return (<div style={{ position: 'relative' }}>
    <Link href={`/${l}/product/${p.slug}`} style={{ textDecoration: 'none' }}>
      {img ? <img className="ph" src={img} alt={name} loading="lazy" /> : <div className="ph" />}
      <p className="lbl mut" style={{ marginTop: 12 }}>{p.family}{p.is_demo ? ' · ' + tx.demo : ''}</p>
      <p className="serif" style={{ fontSize: 24 }}>{name}</p>
      {v && <p style={{ fontSize: 14 }}>{v.volume_ml} ml · {Number(v.price_mad)} MAD{sale ? <> <s className="mut">{Number(v.compare_at_mad)}</s> <b>−{Math.round((1 - v.price_mad / v.compare_at_mad) * 100)}%</b></> : null}</p>}
    </Link>
    <WishlistButton slug={p.slug} label="♡" /><QuickAdd p={p} name={name} image={img} label={tx.quick} />
  </div>);
}
