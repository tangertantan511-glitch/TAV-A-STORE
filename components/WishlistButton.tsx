'use client';
import { useCart } from './CartProvider';
export default function WishlistButton({ slug, label, inline }: { slug: string; label: string; inline?: boolean }) {
  const { wish, toggleWish } = useCart(); const on = wish.includes(slug);
  const st: any = inline ? { minHeight: 40, padding: '8px 14px', fontSize: 11 } : { position: 'absolute', top: 8, insetInlineEnd: 8, width: 44, height: 44, border: 0, background: 'rgba(248,245,239,.92)', fontSize: 20, cursor: 'pointer', zIndex: 3 };
  return <button type="button" className={inline ? 'btn o' : ''} onClick={() => toggleWish(slug)} aria-pressed={on} aria-label={label} style={st}>{on ? '♥' : '♡'}{inline ? ' ' + label : ''}</button>;
}
