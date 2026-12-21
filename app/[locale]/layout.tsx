import '../globals.css'; import Link from 'next/link';
import { Inter, Instrument_Serif, Noto_Naskh_Arabic } from 'next/font/google';
import CartProvider from '@/components/CartProvider'; import Header from '@/components/Header'; import BottomNav from '@/components/BottomNav'; import CartDrawer from '@/components/CartDrawer';
import WhatsAppFab from '@/components/WhatsAppFab'; import LoadingScreen from '@/components/LoadingScreen'; import Logo from '@/components/Logo'; import { dir, t } from '@/lib/i18n'; import { db } from '@/lib/supabase';
const sans = Inter({ subsets: ['latin'], variable: '--sans' }); const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', variable: '--serif' });
const ar = Noto_Naskh_Arabic({ subsets: ['arabic'], variable: '--ar' });
export const metadata = {
  title: {
    default: 'TAVÉA -- Maison de parfums',
    template: '%s -- TAVÉA',
  },
  description: 'Parfums de luxe au Maroc. Paiement à la livraison.',
  openGraph: {
    siteName: 'TAVÉA',
    type: 'website',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};
export default async function Layout({ children, params }: { children: React.ReactNode; params: { locale: string } }) {
  const l = params.locale; const tx = t(l); const other = l === 'ar' ? 'fr' : 'ar';
  const { data } = await db().from('settings').select('key,value').in('key', ['announcement', 'contact']);
  const msg = data?.find((x) => x.key === 'announcement')?.value?.[l]; const c = data?.find((x) => x.key === 'contact')?.value || {};
  const https = (u: string) => (u && u.startsWith('https://') ? u : null);
  return (<html lang={l} dir={dir(l)} className={`${sans.variable} ${serif.variable} ${ar.variable}`}><body><CartProvider>
    <LoadingScreen /><a className="skip" href="#main">{tx.skip}</a>
    {msg && <div className="ann">{msg}</div>}
    <Header l={l} tx={tx} other={other} />
    <main id="main">{children}</main>
    <footer className="dark wrap" style={{ padding: '64px 0 40px', marginTop: 0 }}><div style={{ display: 'grid', gap: 32, gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', fontSize: 14, lineHeight: 2.1 }}>
      <div><Logo width={140} color="#F8F5EF" /><p className="mut" style={{ marginTop: 12 }}>{c.address}<br />{c.phone}<br />{c.email}</p></div>
      <div><p className="lbl" style={{ color: 'var(--gold)' }}>{tx.shop}</p><Link href={`/${l}/shop?gender=men`}>{tx.men}</Link><br /><Link href={`/${l}/shop?gender=women`}>{tx.women}</Link><br /><Link href={`/${l}/shop?gender=unisex`}>{tx.unisex}</Link><br /><Link href={`/${l}/shop?gift=1`}>{tx.gifts}</Link></div>
      <div><p className="lbl" style={{ color: 'var(--gold)' }}>{tx.service}</p>{['shipping', 'returns', 'faq', 'contact'].map((p) => <span key={p}><Link href={`/${l}/p/${p}`}>{(tx as any)[p]}</Link><br /></span>)}</div>
      <div><p className="lbl" style={{ color: 'var(--gold)' }}>{tx.legal}</p>{['about', 'privacy', 'terms'].map((p) => <span key={p}><Link href={`/${l}/p/${p}`}>{(tx as any)[p]}</Link><br /></span>)}{https(c.instagram) && <a href={c.instagram} rel="noopener">Instagram</a>} {https(c.facebook) && <a href={c.facebook} rel="noopener">Facebook</a>}</div></div>
      <p className="mut" style={{ marginTop: 32, fontSize: 12 }}>© TAVÉA · {tx.cod}</p></footer>
    <WhatsAppFab label={tx.wa} /><BottomNav /><CartDrawer />
  </CartProvider></body></html>);
}
