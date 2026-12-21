'use client';
import { useState } from 'react'; import { useCart } from './CartProvider'; import Bottle from './Bottle';
export default function FbtBox({ items, tx }: any) {
  const { add } = useCart(); const [ok, setOk] = useState(false); const total = items.reduce((n: number, i: any) => n + i.price, 0);
  return (<div style={{ border: '1px solid var(--gold)', padding: 16 }}><div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{items.map((i: any) => <div key={i.variantId} style={{ width: 84 }}><div className="ph">{i.image ? <img src={i.image} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Bottle slug={i.slug} family={i.family} />}</div><p style={{ fontSize: 12 }}>{i.name}<br />{i.price} MAD</p></div>)}</div>
    <button className="btn" style={{ marginTop: 12 }} onClick={() => { items.forEach((i: any) => add({ ...i, qty: 1 }, false)); setOk(true); setTimeout(() => setOk(false), 1500); }}>{ok ? '✓' : `${tx.addAll} · ${total} MAD`}</button></div>);
}
