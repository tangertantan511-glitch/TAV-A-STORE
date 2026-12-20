'use client';
import { createContext, useContext, useEffect, useState } from 'react';
export type Line = { variantId: string; slug: string; name: string; volume: number; price: number; image?: string; qty: number };
const Ctx = createContext<any>(null);
export const useCart = () => useContext(Ctx);
export default function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]); const [wish, setWish] = useState<string[]>([]); const [ready, setReady] = useState(false);
  useEffect(() => { try { setLines(JSON.parse(localStorage.getItem('tavea_cart') || '[]')); setWish(JSON.parse(localStorage.getItem('tavea_wish') || '[]')); } catch {} setReady(true); }, []);
  useEffect(() => { if (ready) { localStorage.setItem('tavea_cart', JSON.stringify(lines)); localStorage.setItem('tavea_wish', JSON.stringify(wish)); } }, [lines, wish, ready]);
  const add = (l: Line) => setLines((p) => p.some((x) => x.variantId === l.variantId) ? p.map((x) => x.variantId === l.variantId ? { ...x, qty: x.qty + l.qty } : x) : [...p, l]);
  const setQty = (id: string, q: number) => setLines((p) => q < 1 ? p.filter((x) => x.variantId !== id) : p.map((x) => x.variantId === id ? { ...x, qty: q } : x));
  const toggleWish = (slug: string) => setWish((w) => w.includes(slug) ? w.filter((s) => s !== slug) : [...w, slug]);
  const clear = () => setLines([]);
  const count = lines.reduce((n, l) => n + l.qty, 0); const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0);
  return <Ctx.Provider value={{ lines, add, setQty, clear, count, subtotal, wish, toggleWish }}>{children}</Ctx.Provider>;
}
