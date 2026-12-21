'use client';
import { waLink } from '@/lib/config';
export default function ShareButton({ title, label }: { title: string; label: string }) {
  async function go() { const url = location.href; if (navigator.share) { try { await navigator.share({ title, url }); return; } catch { return; } } window.open(waLink(`${title} — ${url}`), '_blank', 'noopener'); }
  return <button type="button" className="btn o" style={{ minHeight: 40, padding: '8px 14px', fontSize: 11 }} onClick={go}>{label}</button>;
}
