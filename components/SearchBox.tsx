'use client';
import { useEffect, useMemo, useState } from 'react'; import { useRouter } from 'next/navigation'; import Link from 'next/link'; import { db } from '@/lib/supabase'; import { pick } from '@/lib/i18n';
export default function SearchBox({ locale, label }: { locale: string; label: string }) {
  const r = useRouter(); const c = useMemo(() => db(), []); const [q, setQ] = useState(''); const [res, setRes] = useState<any[]>([]);
  useEffect(() => { const k = q.replace(/[%,()]/g, ' ').trim(); if (k.length < 2) return setRes([]);
    const h = setTimeout(async () => { const { data } = await c.from('products').select('slug,name_fr,name_ar,family').or(`name_fr.ilike.%${k}%,name_ar.ilike.%${k}%,family.ilike.%${k}%,collection.ilike.%${k}%`).limit(5); setRes(data || []); }, 250); return () => clearTimeout(h); }, [q]);
  return (<form role="search" onSubmit={(e) => { e.preventDefault(); r.push(`/${locale}/shop?q=${encodeURIComponent(q)}`); setRes([]); }} style={{ position: 'relative' }}>
    <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={label} aria-label={label} style={{ width: 150, minHeight: 40, padding: '8px 10px' }} />
    {res.length > 0 && <ul style={{ position: 'absolute', zIndex: 5, insetInlineStart: 0, top: 44, margin: 0, padding: 8, listStyle: 'none', background: 'var(--ivory)', border: '1px solid var(--ink)', width: 240 }}>
      {res.map((p) => <li key={p.slug}><Link href={`/${locale}/product/${p.slug}`} onClick={() => setRes([])} style={{ display: 'block', padding: '10px 6px', textTransform: 'none', letterSpacing: 0 }}>{pick(locale, p.name_fr, p.name_ar)} <span className="mut">· {p.family}</span></Link></li>)}</ul>}
  </form>);
}
