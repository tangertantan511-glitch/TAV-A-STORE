'use client';
import { useEffect, useState } from 'react'; import { sb, fmt } from '@/lib/adminClient';
export default function Dash() {
  const [o, setO] = useState<any[]>([]);
  useEffect(() => { sb.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }).limit(3000).then(({ data }) => setO(data || [])); }, []);
  const ok = o.filter((x) => x.status !== 'cancelled'); const sales = ok.reduce((n, x) => n + +x.total, 0);
  const months: Record<string, number> = {}; ok.forEach((x) => { const k = x.created_at.slice(0, 7); months[k] = (months[k] || 0) + +x.total; });
  const ms = Object.entries(months).sort().slice(-12); const mx = Math.max(1, ...ms.map((m) => m[1]));
  const best: Record<string, number> = {}; ok.forEach((x) => x.order_items.forEach((i: any) => { best[i.product_name] = (best[i.product_name] || 0) + i.qty; }));
  return (<div><h1 className="serif" style={{ fontSize: 40 }}>Analyses</h1>
    <div className="cards" style={{ marginTop: 16 }}>
      <div className="card">Ventes totales<b>{fmt(sales)}</b></div><div className="card">Commandes<b>{ok.length}</b></div>
      <div className="card">Panier moyen<b>{fmt(ok.length ? sales / ok.length : 0)}</b></div><div className="card">En attente<b>{o.filter((x) => x.status === 'pending').length}</b></div></div>
    <h2 className="serif">Ventes par mois</h2>
    {ms.length ? <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end', height: 180 }}>{ms.map(([k, v]) => <div key={k} style={{ flex: 1, textAlign: 'center', fontSize: 11 }}><div title={fmt(v)} style={{ height: Math.max(4, (v / mx) * 140), background: 'var(--ink)' }} />{k.slice(2)}</div>)}</div> : <p className="mut">Aucune vente pour l'instant.</p>}
    <h2 className="serif">Meilleures ventes</h2>
    <div className="scroll"><table><tbody>{Object.entries(best).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([n, q]) => <tr key={n}><td>{n}</td><td>{q}</td></tr>)}</tbody></table></div></div>);
}
