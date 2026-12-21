'use client';
import { useState } from 'react';
export default function ReviewForm({ productId, tx }: any) {
  const [f, setF] = useState<any>({ rating: 5 }); const [s, setS] = useState('');
  async function go(e: any) { e.preventDefault(); const r = await fetch('/api/review', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ...f, product_id: productId }) }); setS(r.ok ? tx.reviewSent : tx.subscribeErr); }
  return (<form onSubmit={go} style={{ maxWidth: 480, marginTop: 16 }}>
    <div className="row"><label htmlFor="rn">{tx.name}</label><input id="rn" required onChange={(e) => setF({ ...f, author: e.target.value })} /></div>
    <div className="row"><label htmlFor="rr">★</label><select id="rr" value={f.rating} onChange={(e) => setF({ ...f, rating: +e.target.value })}>{[5, 4, 3, 2, 1].map((n) => <option key={n}>{n}</option>)}</select></div>
    <div className="row"><label htmlFor="rb">{tx.review}</label><textarea id="rb" required rows={3} onChange={(e) => setF({ ...f, body: e.target.value })} /></div>
    <button className="btn o">{tx.sendReview}</button>{s && <p role="status" style={{ marginTop: 8 }}>{s}</p>}</form>);
}
