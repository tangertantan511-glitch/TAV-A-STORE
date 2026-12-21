import { NextResponse } from 'next/server';  import { admin } from '@/lib/supabaseAdmin'; import { buildPayload, rpcError } from '@/lib/order';
export async function POST(req: Request) {
  const b = await req.json().catch(() => null); const r: any = buildPayload(b);
  if (r.error) return NextResponse.json({ error: r.error }, { status: 400 });
  const ref = String(b.client_ref || ''); if (!/^[0-9a-f-]{36}$/i.test(ref)) return NextResponse.json({ error: 'Requête invalide' }, { status: 400 });
  const a = admin();
  // Duplicate-submission guard: one client_ref = one order, even if the button is tapped twice.
  const ins = await a.from('order_requests').insert({ client_ref: ref });
  if (ins.error) {
    if (ins.error.code === '23505') { const { data } = await a.from('order_requests').select('result').eq('client_ref', ref).maybeSingle(); return data?.result ? NextResponse.json(data.result) : NextResponse.json({ error: 'Commande en cours de traitement…' }, { status: 409 }); }
    return NextResponse.json({ error: 'Erreur serveur' }, { status: 500 });
  }
  const { data, error } = await a.rpc('place_order', { p: r.payload });
  if (error) { await a.from('order_requests').delete().eq('client_ref', ref); const m = rpcError(error.message); return NextResponse.json({ error: m }, { status: m === 'Erreur serveur' ? 500 : 409 }); }
  await a.from('order_requests').update({ result: data }).eq('client_ref', ref);
  if (process.env.RESEND_API_KEY && process.env.ORDER_EMAIL_FROM) {
    const to = [r.payload.email, process.env.ORDER_EMAIL_OWNER].filter(Boolean);
    if (to.length) fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' }, body: JSON.stringify({ from: process.env.ORDER_EMAIL_FROM, to, subject: `TAVÉA — commande ${data.number}`, text: `Commande ${data.number}. Total: ${data.total} MAD. Paiement à la livraison.` }) }).catch(() => {});
  }
  return NextResponse.json(data);
}
