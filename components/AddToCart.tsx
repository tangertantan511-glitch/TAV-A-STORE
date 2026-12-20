'use client';
import { useState } from 'react'; import { useRouter } from 'next/navigation'; import { useCart } from './CartProvider';
export default function AddToCart({ product, variants, image, tx, locale }: any) {
  const { add } = useCart(); const r = useRouter(); const first = variants.find((v: any) => v.stock > 0) || variants[0];
  const [vid, setVid] = useState(first?.id); const [qty, setQty] = useState(1); const [done, setDone] = useState(false);
  const v = variants.find((x: any) => x.id === vid); if (!v) return null;
  const line = { variantId: v.id, slug: product.slug, name: product.name, volume: v.volume_ml, price: Number(v.price_mad), image, qty };
  return (<div>
    <p className="lbl mut" style={{ margin: '16px 0 8px' }}>{tx.size}</p>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{variants.map((x: any) => <button key={x.id} className={'btn' + (x.id === vid ? '' : ' o')} disabled={x.stock < 1} onClick={() => setVid(x.id)}>{x.volume_ml} ml</button>)}</div>
    <p style={{ margin: '16px 0' }}>{Number(v.price_mad)} MAD {v.compare_at_mad ? <s className="mut">{Number(v.compare_at_mad)}</s> : null} · <span className="mut">{v.stock > 0 ? tx.inStock : tx.out}</span></p>
    <div style={{ display: 'flex', gap: 8 }}>
      <input type="number" min={1} max={Math.max(1, v.stock)} value={qty} aria-label={tx.qty} onChange={(e) => setQty(Math.max(1, Math.min(v.stock || 1, +e.target.value || 1)))} style={{ width: 90 }} />
      <button className="btn" style={{ flex: 1 }} disabled={v.stock < 1} onClick={() => { add(line); setDone(true); setTimeout(() => setDone(false), 1500); }}>{done ? '✓' : tx.add}</button>
    </div>
    <button className="btn o" style={{ width: '100%', marginTop: 8 }} disabled={v.stock < 1} onClick={() => { add(line); r.push(`/${locale}/checkout`); }}>{tx.buyNow}</button>
  </div>);
}
