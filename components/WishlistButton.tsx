'use client';
import { useCart } from './CartProvider';
export default function WishlistButton({ slug, label }: { slug: string; label: string }) {
  const { wish, toggleWish } = useCart(); const on = wish.includes(slug);
  return <button type="button" onClick={() => toggleWish(slug)} aria-pressed={on} aria-label={label} style={{ position: 'absolute', top: 8, insetInlineEnd: 8, width: 44, height: 44, border: 0, background: 'rgba(247,245,240,.9)', fontSize: 20, cursor: 'pointer' }}>{on ? '♥' : '♡'}</button>;
}
