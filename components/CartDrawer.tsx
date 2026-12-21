'use client';
import Link from 'next/link'; import { useEffect } from 'react'; import { useParams } from 'next/navigation'; import { useCart } from './CartProvider'; import { t } from '@/lib/i18n'; import Bottle from './Bottle';
export default function CartDrawer() {
  const { locale } = useParams() as any; const tx = t(locale); const { open, setOpen, lines, setQty, subtotal } = useCart();
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false); if (open) { document.addEventListener('keydown', k); document.body.style.overflow = 'hidden'; } return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ''; }; }, [open]);
  if (!open) return null;
  return (<div className="drawer" role="dialog" aria-modal="true" aria-label={tx.cart}><div className="bg" onClick={() => setOpen(false)} />
    <aside><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><h2 className="serif" style={{ fontSize: 30 }}>{tx.cart}</h2><button className="btn o" style={{ minHeight: 44, padding: '8px 16px' }} onClick={() => setOpen(false)} autoFocus>{tx.close}</button></div>
      <div style={{ flex: 1, overflowY: 'auto', margin: '12px 0' }}>{lines.length === 0 ? <p style={{ padding: '32px 0' }}>{tx.empty}</p> : lines.map((x: any) => (
        <div key={x.variantId} className="line"><div className="thumb">{x.image ? <img src={x.image} alt="" style={{ width: '100%', aspectRatio: '3/4', objectFit: 'cover', display: 'block' }} /> : <div className="ph"><Bottle slug={x.slug} family={x.family} /></div>}</div>
          <div style={{ flex: 1 }}><p className="serif" style={{ fontSize: 20 }}>{x.name}</p><p className="mut" style={{ fontSize: 13 }}>{x.volume} ml · {x.price} MAD</p>
            <div className="qb" style={{ marginTop: 6 }}><button onClick={() => setQty(x.variantId, x.qty - 1)} aria-label="−">−</button><span>{x.qty}</span><button onClick={() => setQty(x.variantId, x.qty + 1)} aria-label="+">+</button></div></div></div>))}</div>
      <p style={{ marginBottom: 12 }}>{tx.subtotal}: <b>{subtotal} MAD</b></p>
      <Link className="btn" href={`/${locale}/checkout`} onClick={() => setOpen(false)} aria-disabled={!lines.length} style={lines.length ? {} : { pointerEvents: 'none', opacity: .4 }}>{tx.checkout}</Link>
      <Link className="btn o" href={`/${locale}/cart`} onClick={() => setOpen(false)} style={{ marginTop: 8 }}>{tx.cart}</Link>
      <button className="btn o" style={{ marginTop: 8, border: 0 }} onClick={() => setOpen(false)}>{tx.cont}</button></aside></div>);
}
