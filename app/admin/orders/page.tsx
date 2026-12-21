'use client';
import { useEffect, useState } from 'react'; import { sb, fmt } from '@/lib/adminClient';
const S = ['pending', 'confirmed', 'preparing', 'shipped', 'delivered', 'cancelled'];
const q = (v: any) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
export default function Orders() {
  const [o, setO] = useState<any[]>([]); const [f, setF] = useState('');
  const load = () => sb.from('orders').select('*, order_items(*)').order('created_at', { ascending: false }).limit(300).then(({ data }) => setO(data || []));
  useEffect(() => { load(); }, []);
  function csv() { const rows = [['numero','date','statut','client','telephone','ville','adresse','produits','sous_total','remise','livraison','total','notes'], ...o.map((x) => [x.number, x.created_at, x.status, x.customer_name, x.phone, x.city, x.address, x.order_items.map((i: any) => `${i.qty}x ${i.product_name} ${i.volume_ml}ml`).join(' | '), x.subtotal, x.discount, x.delivery, x.total, x.notes])]; const b = new Blob(['\ufeff' + rows.map((r) => r.map(q).join(',')).join('\n')], { type: 'text/csv;charset=utf-8' }); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'commandes.csv'; a.click(); }
  async function set(id: string, status: string) { if (status === 'cancelled' && !confirm('Annuler la commande ? Le stock sera restitué.')) return; await sb.from('orders').update({ status }).eq('id', id); load(); }
  return (<div><h1 className="serif" style={{ fontSize: 40 }}>Commandes</h1>
    <select value={f} onChange={(e) => setF(e.target.value)} style={{ maxWidth: 220, margin: '16px 0' }} aria-label="Filtrer"><option value="">Tous les statuts</option>{S.map((s) => <option key={s}>{s}</option>)}</select> <button className="btn o" style={{ minHeight: 44 }} onClick={csv}>Exporter CSV</button>
    <div className="scroll"><table><thead><tr><th>N°</th><th>Date</th><th>Client</th><th>Total</th><th>Statut</th></tr></thead><tbody>
      {o.filter((x) => !f || x.status === f).map((x) => (<tr key={x.id}><td colSpan={5} style={{ padding: 0 }}><details><summary style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1.5fr 1fr 1fr', gap: 8, padding: '10px 8px', cursor: 'pointer' }}><span>{x.number}</span><span>{x.created_at.slice(0, 10)}</span><span>{x.customer_name}</span><span>{fmt(x.total)}</span><span>{x.status}</span></summary>
        <div style={{ padding: '8px 8px 20px' }}><p>{x.customer_name} · <a href={`tel:${x.phone}`}>{x.phone}</a> {x.email && '· ' + x.email}</p><p>{x.city} — {x.address}</p>{x.notes && <p className="mut">{x.notes}</p>}
          <ul>{x.order_items.map((i: any) => <li key={i.id}>{i.qty} × {i.product_name} {i.volume_ml} ml — {fmt(i.unit_price)}</li>)}</ul>
          <p>Sous-total {fmt(x.subtotal)} · Remise {fmt(x.discount)} · Livraison {fmt(x.delivery)} · <b>Total {fmt(x.total)}</b> · {x.payment_method.toUpperCase()}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>{S.map((s) => <button key={s} className={'btn' + (x.status === s ? '' : ' o')} style={{ minHeight: 40, padding: '8px 14px' }} onClick={() => set(x.id, s)}>{s}</button>)}</div></div></details></td></tr>))}
    </tbody></table></div></div>);
}
