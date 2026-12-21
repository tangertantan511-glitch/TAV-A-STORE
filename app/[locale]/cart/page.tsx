'use client';
import Link from 'next/link'; import { useEffect, useState } from 'react'; import { useParams } from 'next/navigation'; import { useCart } from '@/components/CartProvider'; import { t } from '@/lib/i18n'; import { db } from '@/lib/supabase'; import Bottle from '@/components/Bottle';
export default function Cart() {
  const { locale } = useParams() as any; const tx: any = t(locale); const { lines, setQty, subtotal } = useCart(); const [free, setFree] = useState<number | null>(null);
  useEffect(() => { db().from('delivery_zones').select('free_over_mad').then(({ data }) => { const v = (data || []).map((z: any) => z.free_over_mad).filter((x: any) => x != null).map(Number); setFree(v.length ? Math.min(...v) : null); }); }, []);
  if (!lines.length) return <section className="wrap" style={{ padding: '72px 0', textAlign: 'center' }}><h1 className="serif" style={{ fontSize: 40 }}>{tx.empty}</h1><Link className="btn" href={`/${locale}/shop`} style={{ marginTop: 20 }}>{tx.shop}</Link></section>;
  return (<section className="wrap" style={{ padding: '48px 0 72px', maxWidth: 760 }}><h1 className="serif" style={{ fontSize: 40, marginBottom: 12 }}>{tx.cart}</h1>
    {free != null && <p className="mut" style={{ marginBottom: 12 }}>{subtotal >= free ? tx.freeOk : `${tx.freeLeft} ${free - subtotal} MAD ${tx.freeLeft2}`} <span style={{ fontSize: 12 }}>({tx.freeAt} {free} MAD)</span></p>}
    {lines.map((x: any) => <div key={x.variantId} className="line"><div className="thumb">{x.image ? <img src={x.image} alt="" style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', display: 'block' }} /> : <div className="ph"><Bottle slug={x.slug} family={x.family} /></div>}</div>
      <div style={{ flex: 1 }}><Link href={`/${locale}/product/${x.slug}`} className="serif" style={{ fontSize: 22, textDecoration: 'none' }}>{x.name}</Link><p className="mut" style={{ fontSize: 13 }}>{x.volume} ml · {x.price} MAD</p></div>
      <div className="qb"><button onClick={() => setQty(x.variantId, x.qty - 1)} aria-label="−">−</button><span>{x.qty}</span><button onClick={() => setQty(x.variantId, x.qty + 1)} aria-label="+">+</button></div>
      <button className="btn o" style={{ minHeight: 44, padding: '8px 12px' }} onClick={() => setQty(x.variantId, 0)} aria-label="×">×</button></div>)}
    <p style={{ margin: '24px 0' }}>{tx.subtotal}: <b>{subtotal} MAD</b> <span className="mut" style={{ fontSize: 13 }}>· {tx.delivery}: {tx.checkout}</span></p>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><Link className="btn" href={`/${locale}/checkout`}>{tx.checkout}</Link><Link className="btn o" href={`/${locale}/shop`}>{tx.cont}</Link></div></section>);
}
