import { NextResponse } from 'next/server'; import { db } from '@/lib/supabase';
export async function POST(req: Request) {
  const { email } = await req.json().catch(() => ({})); const e = String(email || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) || e.length > 200) return NextResponse.json({ error: 'invalid' }, { status: 400 });
  const { error } = await db().from('subscribers').insert({ email: e });
  if (error && error.code !== '23505') return NextResponse.json({ error: 'server' }, { status: 500 });
  return NextResponse.json({ ok: true });
}
