'use client';
import { createClient } from '@supabase/supabase-js';
export const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: true } });
export const fmt = (n: any) => new Intl.NumberFormat('fr-MA', { maximumFractionDigits: 2 }).format(Number(n || 0)) + ' MAD';
