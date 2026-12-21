import { notFound } from 'next/navigation'; import Link from 'next/link'; import { db } from '@/lib/supabase'; import { pick, t } from '@/lib/i18n';
import AddToCart from '@/components/AddToCart'; import ProductCard from '@/components/ProductCard'; import ReviewForm from '@/components/ReviewForm'; import WishlistButton from '@/components/WishlistButton';
import Gallery from '@/components/Gallery'; import ShareButton from '@/components/ShareButton'; import CompareButton from '@/components/CompareButton'; import FbtBox from '@/components/FbtBox'; import RecentlyViewed from '@/components/RecentlyViewed';
const get = (slug: string) => db().from('products').select('*, variants(*), product_images(*)').eq('slug', slug).eq('active', true).maybeSingle();
const imgOf = (p: any) => [...p.product_images].sort((a: any, b: any) => a.position - b.position);
export async function generateMetadata({ params }: any) {
  const { data: p } = await get(params.slug); if (!p) return {}; const l = params.locale; const img = imgOf(p)[0]?.url; const d = (pick(l, p.description_fr, p.description_ar) || '').slice(0, 160);
  return { title: pick(l, p.name_fr, p.name_ar), description: d, alternates: { languages: { fr: `/fr/product/${p.slug}`, ar: `/ar/product/${p.slug}` } }, openGraph: { title: pick(l, p.name_fr, p.name_ar), description: d, images: img ? [img] : undefined }, twitter: { card: 'summary_large_image' } };
}
export default async function Product({ params }: any) {
  const l = params.locale; const tx: any = t(l); const c = db();
  const { data: p } = await get(params.slug); if (!p) notFound();
  const [{ data: rev }, { data: rel }, { data: fbt }] = await Promise.all([
    c.from('reviews').select('*').eq('product_id', p.id).eq('approved', true).order('created_at', { ascending: false }),
    c.from('products').select('*, variants(*), product_images(*)').eq('active', true).neq('id', p.id).or(`family.eq.${p.family || '-'},gender.eq.${p.gender}`).limit(4),
    p.fbt?.length ? c.from('products').select('*, variants(*), product_images(*)').in('slug', p.fbt).eq('active', true) : Promise.resolve({ data: [] as any[] })]);
  const imgs = imgOf(p); const name = pick(l, p.name_fr, p.name_ar);
  const Notes = ({ k, a }: any) => a?.length ? <div className="nt"><span className="mut">{k}</span><span>{a.join(', ')}</span></div> : null;
  const Attr = ({ k, v }: any) => v ? <div className="nt"><span className="mut">{k}</span><span>{v}</span></div> : null;
  const avg = rev?.length ? (rev.reduce((n: number, r: any) => n + r.rating, 0) / rev.length).toFixed(1) : null;
  const tr = (k: string) => tx[k] || k;
  const fbtItems = [{ p, name }, ...(fbt || []).map((x: any) => ({ p: x, name: pick(l, x.name_fr, x.name_ar) }))].map(({ p: x, name: n }) => { const v = [...x.variants].filter((y: any) => y.stock > 0).sort((a: any, b: any) => a.price_mad - b.price_mad)[0]; return v ? { variantId: v.id, slug: x.slug, name: n, volume: v.volume_ml, price: Number(v.price_mad), image: imgOf(x)[0]?.url, family: x.family } : null; }).filter(Boolean);
  const ld = { '@context': 'https://schema.org', '@type': 'Product', name, description: pick(l, p.description_fr, p.description_ar), image: imgs.map((i: any) => i.url), brand: { '@type': 'Brand', name: 'TAVÉA' }, offers: p.variants.map((v: any) => ({ '@type': 'Offer', priceCurrency: 'MAD', price: v.price_mad, availability: v.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' })), ...(avg ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: avg, reviewCount: rev!.length } } : {}) };
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, '\\u003c') }} />
    <section className="wrap" style={{ padding: '32px 0 56px' }}><div className="two">
      <Gallery images={imgs} alt={name} slug={p.slug} family={p.family} zoomLabel={tx.zoom} closeLabel={tx.close} />
      <div><p className="lbl mut">{tr((p.family || '').toLowerCase())}{p.concentration ? ' · ' + p.concentration : ''}{p.is_demo ? ' · ' + tx.demo : ''}</p><h1 className="serif" style={{ fontSize: 46, lineHeight: 1.1 }}>{name}</h1>{avg && <p>★ {avg} ({rev!.length})</p>}
        <AddToCart product={{ slug: p.slug, name }} variants={[...p.variants].sort((a: any, b: any) => a.volume_ml - b.volume_ml)} image={imgs[0]?.url} family={p.family} tx={tx} locale={l} />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '16px 0' }}><WishlistButton slug={p.slug} label={tx.wishlist} inline /><CompareButton slug={p.slug} label={tx.compare} /><ShareButton title={name} label={tx.share} /></div>
        <p style={{ margin: '16px 0 24px', lineHeight: 1.8 }}>{pick(l, p.description_fr, p.description_ar)}</p>
        <Attr k={tx.concentration} v={p.concentration} /><Attr k={tx.family} v={p.family ? tr(p.family.toLowerCase()) : null} /><Attr k={tx.longevity} v={p.longevity} /><Attr k={tx.projection} v={p.projection} />
        <Attr k={tx.season} v={p.seasons?.length ? p.seasons.map(tr).join(', ') : null} /><Attr k={tx.dayNight} v={p.day_night ? tr(p.day_night) : null} /><Attr k={tx.occasions} v={p.occasions?.length ? p.occasions.map(tr).join(', ') : null} />
        {(p.notes_top?.length || p.notes_heart?.length || p.notes_base?.length) ? <div style={{ margin: '28px 0' }}><div className="pyr">{p.notes_top?.length ? <div className="t"><span className="lbl mut">{tx.top}</span><br />{p.notes_top.join(', ')}</div> : null}{p.notes_heart?.length ? <div className="h"><span className="lbl mut">{tx.heart}</span><br />{p.notes_heart.join(', ')}</div> : null}{p.notes_base?.length ? <div className="b"><span className="lbl mut">{tx.base}</span><br />{p.notes_base.join(', ')}</div> : null}</div></div> : null}
        <details style={{ borderTop: '1px solid var(--ink)', padding: '12px 0' }}><summary style={{ cursor: 'pointer' }}>{tx.shipInfo}</summary><p style={{ marginTop: 8 }}>{tx.delivTxt}</p><p style={{ marginTop: 8 }}><Link href={`/${l}/p/shipping`}>{tx.shipping}</Link> · <Link href={`/${l}/p/returns`}>{tx.returns}</Link></p></details>
      </div></div></section>
    {fbtItems.length > 1 && <section className="wrap" style={{ paddingBottom: 56 }}><h2 className="serif" style={{ fontSize: 30, marginBottom: 16 }}>{tx.fbt}</h2><FbtBox items={fbtItems} tx={tx} /></section>}
    <section className="wrap" style={{ paddingBottom: 56 }}><h2 className="serif" style={{ fontSize: 32 }}>{tx.reviews}</h2>{!rev?.length && <p className="mut">{tx.noReviews}</p>}
      {(rev || []).map((r: any) => <div key={r.id} style={{ borderBottom: '1px solid var(--line)', padding: '12px 0' }}><p>{'★'.repeat(r.rating)} <b>{r.author}</b></p><p>{r.body}</p></div>)}<ReviewForm productId={p.id} tx={tx} /></section>
    {rel?.length ? <section className="wrap" style={{ paddingBottom: 64 }}><h2 className="serif" style={{ fontSize: 32, marginBottom: 20 }}>{tx.related}</h2><div className="grid">{rel.map((r: any) => <ProductCard key={r.id} p={r} l={l} />)}</div></section> : null}
    <RecentlyViewed current={p.slug} /></>);
}
