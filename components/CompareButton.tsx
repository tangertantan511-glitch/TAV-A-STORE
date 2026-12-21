'use client';
import { useCart } from './CartProvider';
export default function CompareButton({ slug, label }: { slug: string; label: string }) {
  const { compare, toggleCompare } = useCart(); const on = compare.includes(slug);
  return <button type="button" onClick={() => toggleCompare(slug)} aria-pressed={on} className="btn o" style={{ minHeight: 40, padding: '8px 14px', fontSize: 11 }}>{on ? '✓ ' : ''}{label}</button>;
}
