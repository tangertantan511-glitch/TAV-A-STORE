'use client';
import { useEffect, useMemo, useState } from 'react'; import { useParams } from 'next/navigation'; import { db } from '@/lib/supabase'; import { t } from '@/lib/i18n'; import ProductCard from '@/components/ProductCard';
export default function Quiz() {
  const { locale } = useParams() as any; const tx: any = t(locale); const [prods, setProds] = useState<any[]>([]); const [step, setStep] = useState(0); const [a, setA] = useState<any>({}); const [ing, setIng] = useState('');
  useEffect(() => { db().from('products').select('*, variants(*), product_images(*)').eq('active', true).then(({ data }) => setProds(data || [])); }, []);
  const F = ['Fresh', 'Woody', 'Floral', 'Oriental', 'Amber', 'Citrus', 'Musky', 'Sweet'];
  const steps: any[] = [
    { k: 'gender', q: tx.qGender, o: [['men', tx.men], ['women', tx.women], ['unisex', tx.unisex], ['', tx.qAny]] },
    { k: 'family', q: tx.qFamily, o: [...F.map((f) => [f, tx[f.toLowerCase()]]), ['', tx.qAny]] },
    { k: 'ing', q: tx.qIng, input: true },
    { k: 'intensity', q: tx.qInt, o: [['light', tx.light], ['moderate', tx.moderate], ['intense', tx.intense], ['', tx.qAny]] },
    { k: 'season', q: tx.qSeason, o: [['spring', tx.spring], ['summer', tx.summer], ['autumn', tx.autumn], ['winter', tx.winter], ['', tx.qAny]] },
    { k: 'occ', q: tx.qOcc, o: [['daily', tx.daily], ['work', tx.work], ['evening', tx.evening], ['special', tx.special], ['', tx.qAny]] },
    { k: 'budget', q: tx.qBudget, o: [['1', tx.bud1], ['2', tx.bud2], ['3', tx.bud3], ['', tx.qAny]] }];
  const results = useMemo(() => {
    if (step < steps.length) return [];
    const minP = (p: any) => Math.min(...p.variants.map((v: any) => +v.price_mad), Infinity); const k = (a.ing || '').trim().toLowerCase();
    const sc = prods.map((p) => { let s = 0;
      if (a.gender && (p.gender === a.gender || p.gender === 'unisex')) s += p.gender === a.gender ? 3 : 1; if (a.family && p.family === a.family) s += 3;
      if (k && [...(p.notes_top || []), ...(p.notes_heart || []), ...(p.notes_base || [])].join(' ').toLowerCase().includes(k)) s += 2;
      if (a.intensity && p.intensity === a.intensity) s += 2; if (a.season && (p.seasons || []).includes(a.season)) s += 1; if (a.occ && (p.occasions || []).includes(a.occ)) s += 1;
      const m = minP(p); if (a.budget === '1' && m < 500) s += 2; if (a.budget === '2' && m >= 500 && m <= 800) s += 2; if (a.budget === '3' && m > 800) s += 2;
      return { p, s }; }).filter((x) => x.s > 0).sort((x, y) => y.s - x.s).slice(0, 3);
    return sc.map((x) => x.p);
  }, [step, prods]);
  const fallback = prods.filter((p) => p.best_seller).slice(0, 3);
  const cur = steps[step];
  return (<section className="wrap" style={{ padding: '56px 0 80px', maxWidth: 720 }}><h1 className="serif" style={{ fontSize: 44, marginBottom: 8 }}>{tx.quiz}</h1>
    {cur ? (<div><p className="lbl mut" style={{ margin: '12px 0' }}>{step + 1} / {steps.length}</p><h2 className="serif" style={{ fontSize: 30, marginBottom: 16 }}>{cur.q}</h2>
      {cur.input ? <input value={ing} onChange={(e) => setIng(e.target.value)} placeholder={tx.qIngPh} aria-label={cur.q} /> : <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{cur.o.map(([v, n]: any) => <button key={v + n} className={'btn' + (a[cur.k] === v ? '' : ' o')} onClick={() => { setA({ ...a, [cur.k]: v }); setStep(step + 1); }}>{n}</button>)}</div>}
      <div style={{ display: 'flex', gap: 8, marginTop: 24 }}>{step > 0 && <button className="btn o" onClick={() => setStep(step - 1)}>{tx.qBack}</button>}{cur.input && <button className="btn" onClick={() => { setA({ ...a, ing }); setStep(step + 1); }}>{tx.qNext}</button>}</div></div>)
      : (<div><h2 className="serif" style={{ fontSize: 30, marginBottom: 12 }}>{tx.qRes}</h2>{!results.length && <p className="mut" style={{ marginBottom: 16 }}>{tx.qNone}</p>}
        <div className="grid">{(results.length ? results : fallback).map((p) => <ProductCard key={p.id} p={p} l={locale} />)}</div><button className="btn o" style={{ marginTop: 24 }} onClick={() => { setStep(0); setA({}); setIng(''); }}>{tx.qAgain}</button></div>)}</section>);
}
