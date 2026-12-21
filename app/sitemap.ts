import { db } from '@/lib/supabase';
export default async function sitemap() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'; const { data } = await db().from('products').select('slug').eq('active', true);
  const paths = ['', '/shop', ...(data || []).map((p) => `/product/${p.slug}`)];
  return ['fr', 'ar'].flatMap((l) => paths.map((p) => ({ url: `${base}/${l}${p}` })));
}
