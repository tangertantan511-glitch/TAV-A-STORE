import { notFound } from 'next/navigation'; import { db } from '@/lib/supabase'; import { t } from '@/lib/i18n';
const OK = ['shipping', 'returns', 'privacy', 'terms', 'about', 'contact', 'faq'];
export default async function Page({ params }: any) {
  if (!OK.includes(params.page)) notFound(); const l = params.locale; const tx: any = t(l);
  const { data } = await db().from('settings').select('value').eq('key', 'page_' + params.page).maybeSingle();
  const body = data?.value?.['long_' + l] || data?.value?.long_fr;
  return (<section className="wrap" style={{ padding: '64px 0', maxWidth: 720 }}><h1 className="serif" style={{ fontSize: 44, marginBottom: 24 }}>{tx[params.page]}</h1><div style={{ whiteSpace: 'pre-wrap', lineHeight: 1.8 }}>{body || <span className="mut">{tx.notProvided}</span>}</div></section>);
}
