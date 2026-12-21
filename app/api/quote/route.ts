import { NextResponse } from 'next/server'; import { admin } from '@/lib/supabaseAdmin'; import { buildPayload, rpcError } from '@/lib/order';
export async function POST(req: Request) {
  const b = await req.json().catch(() => null); const r: any = buildPayload(b, true);
  if (r.error) return NextResponse.json({ error: r.error }, { status: 400 });
  const { data, error } = await admin().rpc('place_order', { p: r.payload });
  if (error) return NextResponse.json({ error: rpcError(error.message) }, { status: 409 });
  return NextResponse.json(data);
}
