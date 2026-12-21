'use client';
import { useState } from 'react'; import { useCart } from './CartProvider';
export default function QuickAdd({ p, name, image, label }: any) {
  const { add } = useCart(); const [ok, setOk] = useState(false);
  const v = [...(p.variants || [])].filter((x: any) => x.stock > 0).sort((a: any, b: any) => a.price_mad - b.price_mad)[0];
  if (!v) return null;
  return <button className="btn o" style={{ marginTop: 10, minHeight: 44, padding: '10px 18px', width: '100%' }} onClick={() => { add({ variantId: v.id, slug: p.slug, name, volume: v.volume_ml, price: Number(v.price_mad), image, family: p.family, qty: 1 }, false); setOk(true); setTimeout(() => setOk(false), 1200); }}>{ok ? '✓' : label}</button>;
}
