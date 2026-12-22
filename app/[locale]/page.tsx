import Link from 'next/link'; import Image from 'next/image';
import { t, pick } from '@/lib/i18n'; import { waLink } from '@/lib/config';
import ProductCard from '@/components/ProductCard'; import Newsletter from '@/components/Newsletter'; import Bottle from '@/components/Bottle'; import RecentlyViewed from '@/components/RecentlyViewed';
import { db } from '@/lib/supabase';
export const revalidate = 60;

const CSS = `
.hm{--b:#E9E2D4;--i:#F2EDE0;--k:#171717;--g:#C6A76A;--m:#615B4E;--l:#D9D1BF;background:var(--i);color:var(--k)}
.hm-in{animation:hmIn .9s cubic-bezier(.2,.6,.2,1) both}@keyframes hmIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
.hm-hero{display:grid;gap:36px;padding:40px clamp(16px,4vw,56px) 72px;align-items:center}
.hm-eyebrow{display:flex;align-items:center;gap:12px;font-size:11px;letter-spacing:.18em;text-transform:uppercase;margin-bottom:24px}
.hm-eyebrow::before{content:"";width:32px;height:1px;background:var(--g)}
.hm-h1{font-family:var(--serif),serif;font-weight:400;font-size:clamp(46px,9vw,104px);line-height:.98;letter-spacing:-.015em;margin:0}
.hm-sub{color:var(--m);font-size:16px;line-height:1.7;max-width:420px;margin:22px 0 32px}
.hm-actions{display:flex;gap:28px;align-items:center;flex-wrap:wrap}
.hm-link{font-size:11px;letter-spacing:.16em;text-transform:uppercase;text-decoration:none;border-bottom:1px solid var(--g);padding-bottom:3px;white-space:nowrap;color:inherit}
.hm-art{position:relative;aspect-ratio:4/5;background:var(--b)}
.hm-art::after{content:"";position:absolute;inset:14px;border:1px solid var(--g);pointer-events:none}
.hm-img{position:absolute;inset:0}.hm-img svg{width:100%;height:100%;display:block}
.hm-strip{display:grid;border-top:1px solid var(--k);border-bottom:1px solid var(--l);margin:0 clamp(16px,4vw,56px) 88px}
.hm-strip div{padding:16px 0;font-size:11px;letter-spacing:.16em;text-transform:uppercase;text-align:center;border-bottom:1px solid var(--l)}.hm-strip div:last-child{border-bottom:0}
.hm-sec{padding:0 clamp(16px,4vw,56px) 96px}
.hm-hd{display:flex;align-items:baseline;justify-content:space-between;gap:16px;border-top:1px solid var(--k);padding-top:20px;margin-bottom:36px}
.hm-h2{font-family:var(--serif),serif;font-weight:400;font-size:clamp(30px,4.5vw,50px);line-height:1.08;margin:0}
.hm-cols{display:grid;gap:0}
.hm-col{display:grid;grid-template-columns:92px minmax(0,1fr);gap:18px;align-items:center;border-top:1px solid var(--l);padding:14px 0;text-decoration:none;color:inherit}
.hm-colimg{position:relative;aspect-ratio:1;background:var(--b)}
.hm-num{font-size:11px;letter-spacing:.16em;color:var(--m)}
.hm-colname{font-family:var(--serif),serif;font-size:30px;line-height:1.1;display:block;margin-top:4px}
.hm-arrow{font-size:11px;letter-spacing:.16em;text-transform:uppercase;margin-top:10px;display:inline-block;border-bottom:1px solid var(--g);padding-bottom:2px}
.hm-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:32px 12px}
.hm-story{display:grid;gap:44px;padding:88px clamp(16px,4vw,56px);background:var(--b);margin-bottom:96px;align-items:center}
.hm-story p.hm-p{line-height:1.9;max-width:480px;margin:20px 0 28px;font-size:16px}
.hm-fam{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));border-top:1px solid var(--k);border-inline-start:1px solid var(--l)}
.hm-fam a{padding:22px 16px 26px;border-bottom:1px solid var(--l);border-inline-end:1px solid var(--l);text-decoration:none;color:inherit;transition:background .3s,color .3s;display:block}
.hm-fam a:hover{background:var(--k);color:var(--i)}.hm-fam a:hover .hm-num{color:var(--g)}
.hm-fam .hm-colname{font-size:26px;margin-top:18px}
.hm-promo{display:grid;gap:16px;padding:0 clamp(16px,4vw,56px) 96px}
.hm-pn{padding:40px 28px;display:flex;flex-direction:column;justify-content:space-between;gap:28px;min-height:300px}
.hm-pn .hm-h2{font-size:clamp(28px,3.6vw,40px)}.hm-pn p{line-height:1.7;max-width:380px;margin:14px 0 0}
.hm-svc{display:grid;gap:0;padding:0 clamp(16px,4vw,56px) 96px}
.hm-svc div{padding:24px 0;border-top:1px solid var(--l)}.hm-svc h3{font-family:var(--serif),serif;font-size:24px;font-weight:400}.hm-svc p{color:var(--m);font-size:14px;line-height:1.7;margin-top:8px;max-width:320px}
.hm-q{margin:0;border-top:1px solid var(--k);padding-top:22px}
.hm-q p.hm-qt{font-family:var(--serif),serif;font-size:24px;line-height:1.35}
.hm-banner{display:block;border:1px solid var(--g);padding:56px 24px;text-align:center;font-family:var(--serif),serif;font-size:clamp(26px,4vw,40px);text-decoration:none;color:inherit}
[dir=rtl] .hm-h1,[dir=rtl] .hm-h2,[dir=rtl] .hm-colname,[dir=rtl] .hm-q p.hm-qt,[dir=rtl] .hm-svc h3,[dir=rtl] .hm-banner{font-family:var(--ar),serif;letter-spacing:0}
[dir=rtl] .hm-h1{line-height:1.3}[dir=rtl] .hm-eyebrow,[dir=rtl] .hm-link,[dir=rtl] .hm-arrow,[dir=rtl] .hm-strip div,[dir=rtl] .hm-num{letter-spacing:0;font-size:13px}
@media (min-width:760px){
.hm-strip{grid-template-columns:repeat(3,minmax(0,1fr))}.hm-strip div{border-bottom:0;border-inline-end:1px solid var(--l)}.hm-strip div:last-child{border-inline-end:0}
.hm-cols{grid-template-columns:repeat(3,minmax(0,1fr));gap:28px}
.hm-col{display:block;border-top:0;padding:0}.hm-colimg{aspect-ratio:3/4}.hm-colname{font-size:36px;margin-top:6px}
.hm-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:44px 24px}
.hm-fam{grid-template-columns:repeat(4,minmax(0,1fr))}
.hm-promo{grid-template-columns:repeat(2,minmax(0,1fr))}.hm-pn{padding:56px 44px;min-height:380px}
.hm-svc{grid-template-columns:repeat(3,minmax(0,1fr));gap:40px}
}
@media (min-width:900px){
.hm-hero{grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:80px;padding-block:80px 104px}
.hm-story{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr);gap:96px;padding-block:112px}
}
`;

const COPY: any = {
  fr: { eyebrow: 'Maison de parfums · Tanger', phil: 'Notre philosophie', quizT: 'Trouvez le parfum qui vous ressemble', quizP: 'Quelques questions, puis trois recommandations issues de notre catalogue.', conT: 'Conseil personnalisé', conP: 'Une question sur un parfum ou une commande ? Écrivez-nous sur WhatsApp.', codP: 'Réglez en espèces à la réception.', retP: 'Conditions détaillées sur la page Retours.', discover: 'Découvrir' },
  ar: { eyebrow: 'دار عطور · طنجة', phil: 'فلسفتنا', quizT: 'اعثر على العطر الذي يشبهك', quizP: 'بضعة أسئلة، ثم ثلاث توصيات من كتالوجنا.', conT: 'نصيحة شخصية', conP: 'سؤال عن عطر أو طلب؟ راسلنا عبر واتساب.', codP: 'ادفع نقدًا عند الاستلام.', retP: 'الشروط التفصيلية في صفحة الإرجاع.', discover: 'اكتشف' },
};

export default async function Home({ params }: { params: { locale: string } }) {
  const l = params.locale; const tx: any = t(l); const c = db(); const k = COPY[l === 'ar' ? 'ar' : 'fr']; const arrow = l === 'ar' ? '←' : '→';
  const [{ data: prods }, { data: st }, { data: revs }] = await Promise.all([
    c.from('products').select('*, variants(*), product_images(*)').eq('active', true).order('created_at', { ascending: false }).limit(120),
    c.from('settings').select('key,value').in('key', ['banner', 'hero', 'contact']),
    c.from('reviews').select('*, products(name_fr,name_ar)').eq('approved', true).order('created_at', { ascending: false }).limit(3)]);
  const all = prods || []; const S = (key: string) => st?.find((x) => x.key === key)?.value; const hero = S('hero'); const ban = S('banner'); const insta = S('contact')?.instagram;
  const firstImg = (p: any) => [...(p.product_images || [])].sort((a: any, b: any) => a.position - b.position)[0]?.url;
  const photos: string[] = all.map(firstImg).filter(Boolean);
  const heroImg = hero?.image || photos[0]; const storyImg = photos[1];
  const sale = (p: any) => p.variants.some((v: any) => v.compare_at_mad && +v.compare_at_mad > +v.price_mad);
  const Art = ({ url, slug, family, alt, sizes, priority }: any) => <div className="hm-img">{url ? <Image src={url} alt={alt} fill sizes={sizes} priority={priority} style={{ objectFit: 'cover' }} /> : <Bottle slug={slug} family={family} alt={alt} />}</div>;
  const Row = ({ title, items, href }: any) => items.length ? <section className="hm-sec"><div className="hm-hd"><h2 className="hm-h2">{title}</h2><Link href={href} className="hm-link">{tx.all}</Link></div><div className="hm-grid">{items.slice(0, 4).map((p: any) => <ProductCard key={p.id} p={p} l={l} />)}</div></section> : null;
  const cols = [['men', tx.men, 'woody'], ['women', tx.women, 'floral'], ['unisex', tx.unisex, 'amber']];
  const fams = ['Fresh', 'Woody', 'Floral', 'Oriental', 'Amber', 'Citrus', 'Musky', 'Sweet'];
  return (<div className="hm">
    <style dangerouslySetInnerHTML={{ __html: CSS }} />
    <section className="hm-hero">
      <div className="hm-in"><p className="hm-eyebrow">{k.eyebrow}</p><h1 className="hm-h1">{pick(l, hero?.fr, hero?.ar) || tx.hero}</h1><p className="hm-sub">{tx.heroSub}</p>
        <div className="hm-actions"><Link className="btn" href={`/${l}/shop`}>{tx.explore}</Link><Link className="hm-link" href={`/${l}/quiz`}>{tx.quiz}</Link></div></div>
      <div className="hm-art hm-in" style={{ animationDelay: '.15s' }}><Art url={heroImg} slug="hero" family="amber" alt="TAVÉA" sizes="(max-width:900px) 100vw, 45vw" priority /></div>
    </section>
    <div className="hm-strip"><div>{tx.cod}</div><div>{tx.delivInfo}</div><div>{tx.wa}</div></div>

    <section className="hm-sec"><div className="hm-hd"><h2 className="hm-h2">{tx.collections}</h2></div>
      <div className="hm-cols">{cols.map(([g, n, f], i) => { const p = all.find((x) => x.gender === g && firstImg(x)); return (
        <Link key={g} href={`/${l}/shop?gender=${g}`} className="hm-col"><div className="hm-colimg"><Art url={p ? firstImg(p) : undefined} slug={g} family={f} alt={n} sizes="(max-width:760px) 92px, 30vw" /></div>
          <div><span className="hm-num">0{i + 1}</span><span className="hm-colname">{n}</span><span className="hm-arrow">{k.discover} {arrow}</span></div></Link>); })}</div></section>

    <Row title={tx.best} items={all.filter((p) => p.best_seller)} href={`/${l}/shop?best=1`} />
    <Row title={tx.newArr} items={all.filter((p) => p.is_new)} href={`/${l}/shop?new=1`} />

    <section className="hm-story"><div className="hm-art" style={{ aspectRatio: '4/5' }}><Art url={storyImg} slug="story" family="woody" alt="TAVÉA" sizes="(max-width:900px) 100vw, 40vw" /></div>
      <div><p className="hm-eyebrow">{k.phil}</p><h2 className="hm-h1" style={{ fontSize: 'clamp(38px,6vw,72px)' }}>{tx.storyT}</h2><p className="hm-p">{tx.storyP}</p><Link className="btn o" href={`/${l}/p/about`}>{tx.about}</Link></div></section>

    <Row title={tx.offers} items={all.filter(sale)} href={`/${l}/shop?sale=1`} />
    <Row title={tx.gifts} items={all.filter((p) => p.is_gift_set)} href={`/${l}/shop?gift=1`} />

    <section className="hm-sec"><div className="hm-hd"><h2 className="hm-h2">{tx.discover}</h2></div>
      <div className="hm-fam">{fams.map((f, i) => <Link key={f} href={`/${l}/shop?family=${f}`}><span className="hm-num">0{i + 1}</span><span className="hm-colname">{tx[f.toLowerCase()]}</span></Link>)}</div></section>

    <section className="hm-promo">
      <div className="hm-pn" style={{ background: 'var(--b)' }}><div><h2 className="hm-h2">{k.quizT}</h2><p>{k.quizP}</p></div><div><Link className="btn" href={`/${l}/quiz`}>{tx.quiz}</Link></div></div>
      <div className="hm-pn" style={{ background: 'var(--k)', color: 'var(--i)' }}><div><h2 className="hm-h2">{k.conT}</h2><p style={{ color: '#CFC8B8' }}>{k.conP}</p></div><div><a className="btn g" href={waLink('Bonjour TAVÉA, j’ai une question.')} target="_blank" rel="noopener">{tx.wa}</a></div></div>
    </section>
    {ban && (ban[l] || ban.fr) && <section className="hm-sec"><Link href={ban.href && ban.href.startsWith('/') && !ban.href.startsWith('//') ? ban.href : `/${l}/shop`} className="hm-banner">{ban[l] || ban.fr}</Link></section>}

    {revs?.length ? <section className="hm-sec"><div className="hm-hd"><h2 className="hm-h2">{tx.reviewsT}</h2></div>
      <div className="hm-grid" style={{ gap: 32 }}>{revs.map((r: any) => <blockquote key={r.id} className="hm-q"><p style={{ color: 'var(--g)', letterSpacing: '.2em' }}>{'★'.repeat(r.rating)}</p><p className="hm-qt" style={{ margin: '10px 0 16px' }}>{r.body}</p><p className="hm-num" style={{ textTransform: 'uppercase' }}>{r.author} · {pick(l, r.products?.name_fr, r.products?.name_ar)}</p></blockquote>)}</div></section> : null}

    <section className="hm-svc">
      <div><h3>{tx.cod}</h3><p>{k.codP}</p></div><div><h3>{tx.delivInfo}</h3><p>{tx.delivTxt}</p></div><div><h3>{tx.returns}</h3><p>{k.retP}</p><Link href={`/${l}/p/returns`} className="hm-link" style={{ display: 'inline-block', marginTop: 12 }}>{tx.returns}</Link></div></section>
    {insta && insta.startsWith('https://') && <section className="hm-sec"><div className="hm-hd"><h2 className="hm-h2">{tx.instaT}</h2><a className="hm-link" href={insta} rel="noopener">{tx.insta}</a></div></section>}
    <RecentlyViewed />
    <section className="dark" style={{ padding: '96px 16px', textAlign: 'center' }}><h2 className="serif" style={{ fontSize: 'clamp(30px,5vw,48px)', marginBottom: 28 }}>{tx.newsT}</h2><Newsletter tx={tx} /></section>
  </div>);
}