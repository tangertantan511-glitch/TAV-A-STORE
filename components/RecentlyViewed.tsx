'use client';
import { useEffect, useMemo, useState } from 'react'; import { useParams } from 'next/navigation'; import { useCart } from './CartProvider'; import { db } from '@/lib/supabase'; import { t } from '@/lib/i18n'; import ProductCard from './ProductCard';
export default function RecentlyViewed({ current }: { current?: string }) {
  const { locale } = useParams() as any; const tx = t(locale); const { recent, pushRecent } = useCart(); const [items, setItems] = useState<any[]>([]); const c = useMemo(() => db(), []);
  useEffect(() => { if (current) pushRecent(current); }, [current]);
  const key = recent.filter((s: string) => s !== current).slice(0, 4).join(',');
  useEffect(() => { if (!key) return setItems([]); c.from('products').select('*, variants(*), product_images(*)').in('slug', key.split(',')).eq('active', true).then(({ data }) => setItems(data || [])); }, [key]);
  if (!items.length) return null;
  return <section className="wrap" style={{ padding: '0 0 72px' }}><h2 className="serif" style={{ fontSize: 32, marginBottom: 20 }}>{tx.recent}</h2><div className="grid">{items.map((p) => <ProductCard key={p.id} p={p} l={locale} />)}</div></section>;
}
