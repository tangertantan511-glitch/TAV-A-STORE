'use client';
import { useEffect, useState } from 'react'; import Image from 'next/image'; import Bottle from './Bottle';
export default function Gallery({ images, alt, slug, family, zoomLabel, closeLabel }: any) {
  const [i, setI] = useState(0); const [lb, setLb] = useState(false); const [z, setZ] = useState<any>(null);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === 'Escape' && setLb(false); if (lb) { document.addEventListener('keydown', k); document.body.style.overflow = 'hidden'; } return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ''; }; }, [lb]);
  if (!images.length) return <div className="ph" style={{ aspectRatio: '4/5' }}><Bottle slug={slug} family={family} alt={alt} /></div>;
  const cur = images[i];
  return (<div>
    <button type="button" onClick={() => { setLb(true); setZ(null); }} aria-label={zoomLabel} style={{ display: 'block', width: '100%', border: 0, padding: 0, cursor: 'zoom-in', background: 'none' }}><div className="ph" style={{ aspectRatio: '4/5' }}><Image src={cur.url} alt={alt} fill priority sizes="(max-width:800px) 100vw, 50vw" style={{ objectFit: 'cover' }} /></div></button>
    {images.length > 1 && <div style={{ display: 'flex', gap: 8, marginTop: 8, overflowX: 'auto' }}>{images.map((im: any, n: number) => <button key={im.id || n} onClick={() => setI(n)} aria-label={`${alt} ${n + 1}`} aria-current={n === i} style={{ width: 64, flex: 'none', padding: 0, border: n === i ? '2px solid var(--gold)' : '1px solid var(--line)', background: 'none', cursor: 'pointer' }}><div className="ph" style={{ aspectRatio: '1' }}><Image src={im.url} alt="" fill sizes="64px" style={{ objectFit: 'cover' }} /></div></button>)}</div>}
    {lb && <div className="lb" role="dialog" aria-modal="true" aria-label={alt} onClick={() => setLb(false)}><button className="btn g" style={{ position: 'absolute', top: 16, insetInlineEnd: 16, zIndex: 2 }} onClick={() => setLb(false)} autoFocus>{closeLabel}</button>
      <div style={{ width: 'min(92vw,720px)', height: '86vh', position: 'relative', overflow: 'hidden', cursor: z ? 'zoom-out' : 'zoom-in' }} onClick={(e) => { e.stopPropagation(); const r = e.currentTarget.getBoundingClientRect(); setZ(z ? null : { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}>
        <img src={cur.url} alt={alt} style={{ width: '100%', height: '100%', objectFit: 'contain', transform: z ? 'scale(2.2)' : 'none', transformOrigin: z ? `${z.x}% ${z.y}%` : 'center', transition: 'transform .3s' }} /></div></div>}
  </div>);
}
