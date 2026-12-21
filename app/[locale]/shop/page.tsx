import { db } from '@/lib/supabase'; import { pick, t } from '@/lib/i18n'; import ProductCard from '@/components/ProductCard';
export const metadata = { title: 'Boutique' };
export default async function Shop({ params, searchParams }: any) {
  const l = params.locale; const tx: any = t(l); const s = searchParams; const c = db();
  let q = c.from('products').select('*, variants(*), product_images(*)').eq('active', true);
  if (s.gender) q = q.eq('gender', s.gender); if (s.family) q = q.eq('family', s.family); if (s.cat) q = q.eq('category', s.cat);
  if (s.new) q = q.eq('is_new', true); if (s.best) q = q.eq('best_seller', true); if (s.gift) q = q.eq('is_gift_set', true); if (s.season) q = q.contains('seasons', [s.season]);
  if (s.q) { const k = String(s.q).replace(/[%,()]/g, ' ').slice(0, 60); q = q.or(`name_fr.ilike.%${k}%,name_ar.ilike.%${k}%,family.ilike.%${k}%,collection.ilike.%${k}%,description_fr.ilike.%${k}%`); }
  const [{ data }, { data: cats }] = await Promise.all([q.order('created_at', { ascending: false }), c.from('categories').select('*').order('position')]);
  let items: any[] = data || []; const minP = (p: any) => Math.min(...(p.variants || []).map((v: any) => +v.price_mad), Infinity);
  if (s.q) { const k = String(s.q).toLowerCase(); /* also match fragrance notes */ const extra = (await c.from('products').select('*, variants(*), product_images(*)').eq('active', true).limit(200)).data || []; for (const p of extra) if (![...(p.notes_top || []), ...(p.notes_heart || []), ...(p.notes_base || [])].join(' ').toLowerCase().includes(k)) continue; else if (!items.some((x) => x.id === p.id)) items.push(p); }
  if (s.vol) items = items.filter((p) => p.variants.some((v: any) => v.volume_ml === +s.vol));
  if (s.min) items = items.filter((p) => minP(p) >= +s.min); if (s.max) items = items.filter((p) => minP(p) <= +s.max);
  if (s.stock) items = items.filter((p) => p.variants.some((v: any) => v.stock > 0));
  if (s.sale) items = items.filter((p) => p.variants.some((v: any) => v.compare_at_mad && +v.compare_at_mad > +v.price_mad));
  if (s.sort === 'asc') items.sort((a, b) => minP(a) - minP(b)); if (s.sort === 'desc') items.sort((a, b) => minP(b) - minP(a));
  if (s.sort === 'pop') items.sort((a, b) => +b.best_seller - +a.best_seller);
  const F = ['Fresh', 'Woody', 'Floral', 'Oriental', 'Amber', 'Citrus', 'Musky', 'Sweet'];
  return (<section className="wrap" style={{ padding: '40px 0 72px' }}><h1 className="serif" style={{ fontSize: 44, marginBottom: 20 }}>{tx.shop}</h1>
    <form method="get" style={{ display: 'grid', gap: 12, gridTemplateColumns: 'repeat(auto-fit,minmax(150px,1fr))', marginBottom: 32 }}>
      <input name="q" defaultValue={s.q} placeholder={tx.search} aria-label={tx.search} />
      <select name="gender" defaultValue={s.gender || ''} aria-label="Genre"><option value="">{tx.shop}</option><option value="men">{tx.men}</option><option value="women">{tx.women}</option><option value="unisex">{tx.unisex}</option></select>
      <select name="cat" defaultValue={s.cat || ''} aria-label={tx.categories}><option value="">{tx.categories}</option>{(cats || []).map((x: any) => <option key={x.slug} value={x.slug}>{pick(l, x.name_fr, x.name_ar)}</option>)}</select>
      <select name="family" defaultValue={s.family || ''} aria-label={tx.family}><option value="">{tx.family}</option>{F.map((f) => <option key={f} value={f}>{tx[f.toLowerCase()]}</option>)}</select>
      <select name="season" defaultValue={s.season || ''} aria-label={tx.season}><option value="">{tx.season}</option>{['spring', 'summer', 'autumn', 'winter'].map((x) => <option key={x} value={x}>{tx[x]}</option>)}</select>
      <input name="min" type="number" min="0" defaultValue={s.min} placeholder={tx.minP} aria-label={tx.minP} /><input name="max" type="number" min="0" defaultValue={s.max} placeholder={tx.maxP} aria-label={tx.maxP} />
      <select name="vol" defaultValue={s.vol || ''} aria-label={tx.size}><option value="">{tx.size}</option>{[30, 50, 75, 100, 125].map((v) => <option key={v} value={v}>{v} ml</option>)}</select>
      <select name="sort" defaultValue={s.sort || ''} aria-label="Tri"><option value="">{tx.newest}</option><option value="pop">{tx.popular}</option><option value="asc">{tx.priceAsc}</option><option value="desc">{tx.priceDesc}</option></select>
      <label style={{ display: 'flex', gap: 8, alignItems: 'center', margin: 0 }}><input type="checkbox" name="stock" value="1" defaultChecked={!!s.stock} style={{ width: 20, minHeight: 20 }} />{tx.inStockOnly}</label>
      <button className="btn">{tx.apply_f}</button></form>
    {items.length ? <div className="grid">{items.map((p, i) => <ProductCard key={p.id} p={p} l={l} priority={i < 4} />)}</div> : <p>{tx.noRes}</p>}</section>);
}
