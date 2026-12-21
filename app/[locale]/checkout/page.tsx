'use client';
import { useEffect, useRef, useState } from 'react'; import { useParams, useRouter } from 'next/navigation';
import { useCart } from '@/components/CartProvider'; import { t } from '@/lib/i18n'; import { normalizePhone } from '@/lib/validate'; import { db } from '@/lib/supabase';
export default function Checkout() {
  const { locale } = useParams() as any; const tx: any = t(locale); const r = useRouter(); const { lines, subtotal, clear } = useCart();
  const ref = useRef<string>(''); if (!ref.current && typeof crypto !== 'undefined') ref.current = crypto.randomUUID();
  const [zones, setZones] = useState<any[]>([]); const [f, setF] = useState<any>({ city: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [q, setQ] = useState<any>(null); const [codeMsg, setCodeMsg] = useState(''); const [step, setStep] = useState<'form' | 'review'>('form');
  useEffect(() => { db().from('delivery_zones').select('*').order('city').then(({ data }) => setZones(data || [])); }, []);
  const items = lines.map((x: any) => ({ variant_id: x.variantId, qty: x.qty }));
  async function quote(code = f.code) {
    if (!f.city || !items.length) return setQ(null);
    const res = await fetch('/api/quote', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ city: f.city, code, items }) }); const j = await res.json();
    if (!res.ok) { setErr(j.error); return setQ(null); } setErr(''); setQ(j); setCodeMsg(code ? (j.code_ok ? '✓' : tx.badCode) : '');
  }
  useEffect(() => { quote(); }, [f.city, lines.length]);
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  function verify(e: any) { e.preventDefault(); setErr(''); if (!normalizePhone(f.phone)) return setErr(tx.badPhone); if (!q) return setErr(tx.req); setStep('review'); window.scrollTo(0, 0); }
  async function confirm() {
    if (busy) return; setBusy(true); setErr('');
    const res = await fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...f, locale, items, client_ref: ref.current }) });
    const j = await res.json(); if (!res.ok) { setBusy(false); return setErr(j.error || 'Error'); }
    sessionStorage.setItem('tavea_last', JSON.stringify({ ...j, customer: { name: f.name, phone: normalizePhone(f.phone), city: f.city, address: f.address, notes: f.notes || '' }, lines })); clear(); r.push(`/${locale}/order/${j.number}`);
  }
  if (!lines.length) return <section className="wrap" style={{ padding: 64 }}>{tx.empty}</section>;
  const Sum = () => <div style={{ borderTop: '1px solid var(--ink)', paddingTop: 12, lineHeight: 1.9 }}><p>{tx.subtotal}: {q ? q.subtotal : subtotal} MAD</p>{q && +q.discount > 0 && <p>{tx.discount}: −{q.discount} MAD</p>}<p>{tx.delivery}: {q ? (+q.delivery === 0 ? tx.free : q.delivery + ' MAD') : '—'}</p><p><b>{tx.total}: {q ? q.total : '—'} MAD</b></p><p className="mut">{tx.payment}: {tx.cod}</p></div>;
  if (step === 'review') return (<section className="wrap" style={{ padding: '48px 0 72px', maxWidth: 560 }}><h1 className="serif" style={{ fontSize: 38, marginBottom: 16 }}>{tx.confirmTitle}</h1>
    {lines.map((x: any) => <p key={x.variantId} style={{ padding: '6px 0', borderBottom: '1px solid var(--line)' }}>{x.qty} × {x.name} · {x.volume} ml — {x.price * x.qty} MAD</p>)}
    <div style={{ margin: '16px 0', lineHeight: 1.8 }}><p>{f.name} · {normalizePhone(f.phone)}</p><p>{f.city} — {f.address}</p>{f.notes && <p className="mut">{f.notes}</p>}</div><Sum />
    {err && <p className="err" role="alert">{err}</p>}
    <div style={{ display: 'flex', gap: 8, marginTop: 16 }}><button className="btn o" onClick={() => setStep('form')} disabled={busy}>{tx.edit}</button><button className="btn" style={{ flex: 1 }} onClick={confirm} disabled={busy}>{busy ? tx.sending : tx.confirmBtn}</button></div></section>);
  return (<form onSubmit={verify} className="wrap" style={{ padding: '48px 0 72px', maxWidth: 560 }} noValidate>
    <h1 className="serif" style={{ fontSize: 38, marginBottom: 20 }}>{tx.checkout}</h1>
    <div className="row"><label htmlFor="n">{tx.name}</label><input id="n" required autoComplete="name" value={f.name || ''} onChange={set('name')} /></div>
    <div className="row"><label htmlFor="p">{tx.phone}</label><input id="p" required inputMode="tel" autoComplete="tel" value={f.phone || ''} onChange={set('phone')} /></div>
    <div className="row"><label htmlFor="c">{tx.city}</label><select id="c" required value={f.city} onChange={set('city')}><option value="" />{zones.map((x) => <option key={x.city}>{x.city}</option>)}</select></div>
    <div className="row"><label htmlFor="a">{tx.address}</label><textarea id="a" required rows={3} autoComplete="street-address" value={f.address || ''} onChange={set('address')} /></div>
    <div className="row"><label htmlFor="o">{tx.notes}</label><textarea id="o" rows={2} value={f.notes || ''} onChange={set('notes')} /></div>
    <div className="row"><label htmlFor="d">{tx.code}</label><div style={{ display: 'flex', gap: 8 }}><input id="d" onChange={set('code')} /><button type="button" className="btn o" onClick={() => quote()}>{tx.apply}</button></div>{codeMsg && <p style={{ fontSize: 13, marginTop: 4 }}>{codeMsg}</p>}</div>
    <Sum />{err && <p className="err" role="alert">{err}</p>}
    <button className="btn" style={{ marginTop: 16, width: '100%' }}>{tx.verify}</button></form>);
}
