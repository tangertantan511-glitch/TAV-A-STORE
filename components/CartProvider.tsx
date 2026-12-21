'use client';
import { createContext, useContext, useEffect, useState } from 'react';
export type Line = { variantId: string; slug: string; name: string; volume: number; price: number; image?: string; family?: string; qty: number };
const Ctx = createContext<any>(null);
export const useCart = () => useContext(Ctx);
const load = (k: string) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch { return []; } };
export default function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]); const [wish, setWish] = useState<string[]>([]); const [compare, setCompare] = useState<string[]>([]); const [recent, setRecent] = useState<string[]>([]);
  const [open, setOpen] = useState(false); const [ready, setReady] = useState(false);
  useEffect(() => { setLines(load('tavea_cart')); setWish(load('tavea_wish')); setCompare(load('tavea_cmp')); setRecent(load('tavea_recent')); setReady(true); }, []);
  useEffect(() => { if (!ready) return; try { localStorage.setItem('tavea_cart', JSON.stringify(lines)); localStorage.setItem('tavea_wish', JSON.stringify(wish)); localStorage.setItem('tavea_cmp', JSON.stringify(compare)); localStorage.setItem('tavea_recent', JSON.stringify(recent)); } catch {} }, [lines, wish, compare, recent, ready]);
  const add = (l: Line, openDrawer = true) => { setLines((p) => p.some((x) => x.variantId === l.variantId) ? p.map((x) => x.variantId === l.variantId ? { ...x, qty: x.qty + l.qty } : x) : [...p, l]); if (openDrawer) setOpen(true); };
  const setQty = (id: string, q: number) => setLines((p) => q < 1 ? p.filter((x) => x.variantId !== id) : p.map((x) => x.variantId === id ? { ...x, qty: q } : x));
  const toggleWish = (s: string) => setWish((w) => w.includes(s) ? w.filter((x) => x !== s) : [...w, s]);
  const toggleCompare = (s: string) => setCompare((w) => w.includes(s) ? w.filter((x) => x !== s) : [...w, s].slice(-3));
  const pushRecent = (s: string) => setRecent((w) => [s, ...w.filter((x) => x !== s)].slice(0, 8));
  const clear = () => setLines([]);
  const count = lines.reduce((n, l) => n + l.qty, 0); const subtotal = lines.reduce((n, l) => n + l.qty * l.price, 0);
  return <Ctx.Provider value={{ lines, add, setQty, clear, count, subtotal, wish, toggleWish, compare, toggleCompare, recent, pushRecent, open, setOpen }}>{children}</Ctx.Provider>;
}
