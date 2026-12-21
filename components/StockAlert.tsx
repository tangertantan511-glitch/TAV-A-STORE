'use client';
import { useState } from 'react'; import { db } from '@/lib/supabase';
export default function StockAlert({ variantId, tx }: any) {
  const [c, setC] = useState(''); const [ok, setOk] = useState(false); const [err, setErr] = useState(false);
  async function go(e: any) { e.preventDefault(); const { error } = await db().from('stock_alerts').insert({ variant_id: variantId, contact: c.trim().slice(0, 120) }); setErr(!!error); setOk(!error); }
  if (ok) return <p role="status">{tx.alertOk}</p>;
  return (<form onSubmit={go} style={{ display: 'flex', gap: 8, margin: '12px 0', flexWrap: 'wrap' }}><label htmlFor="sa" className="mut" style={{ width: '100%' }}>{tx.alertT}</label><input id="sa" required value={c} onChange={(e) => setC(e.target.value)} placeholder={tx.alertPh} style={{ flex: 1, minWidth: 160 }} /><button className="btn o">OK</button>{err && <p className="err">{tx.subscribeErr}</p>}</form>);
}
