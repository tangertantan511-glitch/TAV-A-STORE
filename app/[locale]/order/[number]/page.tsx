'use client';
import { useEffect, useState } from 'react'; import Link from 'next/link'; import { useParams } from 'next/navigation'; import { t } from '@/lib/i18n'; import { orderMessage } from '@/lib/whatsapp'; import { waLink } from '@/lib/config';
export default function Done() {
  const { locale, number } = useParams() as any; const tx: any = t(locale); const [o, setO] = useState<any>(null);
  useEffect(() => { try { const j = JSON.parse(sessionStorage.getItem('tavea_last') || 'null'); if (j?.number === number) setO(j); } catch {} }, [number]);
  return (<section className="wrap" style={{ padding: '72px 0', maxWidth: 600 }}><p className="lbl" style={{ color: 'var(--gold)' }}>✓</p><h1 className="serif" style={{ fontSize: 44 }}>{tx.saved}</h1>
    <p style={{ margin: '14px 0' }}>{tx.orderNo}: <b>{number}</b></p>
    {o ? (<><div style={{ borderTop: '1px solid var(--ink)', paddingTop: 12, lineHeight: 1.9 }}><p className="lbl mut">{tx.summary}</p>
      <p>{o.customer.name} · {o.customer.phone}</p><p>{o.customer.city} — {o.customer.address}</p>{o.customer.notes && <p className="mut">{o.customer.notes}</p>}
      {o.lines.map((x: any) => <p key={x.variantId}>{x.qty} × {x.name} · {x.volume} ml · {x.price} MAD = {x.price * x.qty} MAD</p>)}
      <p>{tx.subtotal}: {o.subtotal} MAD</p>{+o.discount > 0 && <p>{tx.discount}: −{o.discount} MAD</p>}<p>{tx.delivery}: {+o.delivery === 0 ? tx.free : o.delivery + ' MAD'}</p><p><b>{tx.total}: {o.total} MAD</b></p><p>{tx.payment}: {tx.cod}</p></div>
      <p className="mut" style={{ margin: '16px 0' }}>{tx.savedNote}</p><a className="btn g" style={{ display: 'block' }} href={orderMessage(o)} target="_blank" rel="noopener">{tx.waBtn}</a></>)
      : <><p className="mut" style={{ margin: '12px 0' }}>{tx.lostOrder}</p><a className="btn g" href={waLink(`Bonjour TAVÉA, ma commande ${number}.`)} target="_blank" rel="noopener">{tx.waBtn}</a></>}
    <Link className="btn o" href={`/${locale}/shop`} style={{ marginTop: 16, display: 'block' }}>{tx.cont}</Link></section>);
}
