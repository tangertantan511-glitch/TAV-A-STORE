'use client';
import { useEffect, useState } from 'react'; import { useParams } from 'next/navigation'; import { useCart } from '@/components/CartProvider'; import { db } from '@/lib/supabase'; import { t } from '@/lib/i18n'; import ProductCard from '@/components/ProductCard';
export default function Wish() {
  const { locale } = useParams() as any; const tx = t(locale); const { wish } = useCart(); const [items, setItems] = useState<any[]>([]);
  useEffect(() => { if (!wish.length) return setItems([]); db().from('products').select('*, variants(*), product_images(*)').in('slug', wish).eq('active', true).then(({ data }) => setItems(data || [])); }, [wish.join(',')]);
  return (<section className="wrap" style={{ padding: '48px 0' }}><h1 className="serif" style={{ fontSize: 40, marginBottom: 24 }}>{tx.wishlist}</h1>{items.length ? <div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} l={locale} />)}</div> : <p>{tx.noWish}</p>}</section>);
}
