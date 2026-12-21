'use client';
import { useState } from 'react'; import { useRouter } from 'next/navigation'; import { useCart } from './CartProvider'; import StockAlert from './StockAlert';
export default function AddToCart({ product, variants, image, family, tx, locale }: any) {
  const { add } = useCart(); const r = useRouter(); const first = variants.find((v: any) => v.stock > 0) || variants[0];
  const [vid, setVid] = useState(first?.id); const [qty, setQty] = useState(1); const [done, setDone] = useState(false);
  const v = variants.find((x: any) => x.id === vid); if (!v) return null;
  const sale = v.compare_at_mad && +v.compare_at_mad > +v.price_mad;
  const line = { variantId: v.id, slug: product.slug, name: product.name, volume: v.volume_ml, price: Number(v.price_mad), image, family, qty };
  const addNow = () => { add(line); setDone(true); setTimeout(() => setDone(false), 1200); };
  return (<div>
    <p className="lbl mut" style={{ margin: '16px 0 8px' }}>{tx.size}</p>
    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{variants.map((x: any) => <button key={x.id} className={'btn' + (x.id === vid ? '' : ' o')} disabled={x.stock < 1} onClick={() => { setVid(x.id); setQty(1); }}>{x.volume_ml} ml · {Number(x.price_mad)} MAD</button>)}</div>
    <p style={{ margin: '16px 0', fontSize: 18 }}><b>{Number(v.price_mad)} MAD</b> {sale ? <s className="mut">{Number(v.compare_at_mad)} MAD</s> : null} · <span className="mut">{v.stock < 1 ? tx.out : v.stock <= 3 ? tx.stockLow : tx.inStock}</span></p>
    {v.stock < 1 ? <StockAlert variantId={v.id} tx={tx} /> : (<>
      <div style={{ display: 'flex', gap: 8 }}><div className="qb" role="group" aria-label={tx.qty}><button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="−">−</button><span>{qty}</span><button onClick={() => setQty(Math.min(v.stock, qty + 1))} aria-label="+">+</button></div>
        <button className="btn" style={{ flex: 1 }} onClick={addNow}>{done ? '✓' : tx.add}</button></div>
      <button className="btn o" style={{ width: '100%', marginTop: 8 }} onClick={() => { add(line, false); r.push(`/${locale}/checkout`); }}>{tx.buyNow}</button>
      <div className="only-m"><b style={{ flex: 1 }}>{Number(v.price_mad) * qty} MAD</b><button className="btn" style={{ flex: 2 }} onClick={addNow}>{done ? '✓' : tx.add}</button></div></>)}
  </div>);
}
