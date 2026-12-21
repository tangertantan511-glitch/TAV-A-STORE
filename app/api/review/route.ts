import { NextResponse } from 'next/server'; import { db } from '@/lib/supabase';
export async function POST(req: Request) {
  const b = await req.json().catch(() => ({})); const rating = parseInt(b.rating);
  if (!b.product_id || !(rating >= 1 && rating <= 5) || !String(b.author || '').trim() || !String(b.body || '').trim()) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const { error } = await db().from('reviews').insert({ product_id: b.product_id, rating, author: String(b.author).slice(0, 80), body: String(b.body).slice(0, 1000) });
  return error ? NextResponse.json({ error: 'server' }, { status: 500 }) : NextResponse.json({ ok: true });
}
