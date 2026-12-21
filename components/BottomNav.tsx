'use client';
import Link from 'next/link'; import { useParams } from 'next/navigation'; import { useCart } from './CartProvider'; import { t } from '@/lib/i18n';
export default function BottomNav() {
  const { locale } = useParams() as any; const tx = t(locale); const { count, wish, setOpen } = useCart();
  return (<nav className="bnav" aria-label="Navigation"><Link href={`/${locale}`}><span aria-hidden>⌂</span>{tx.home}</Link><Link href={`/${locale}/shop`}><span aria-hidden>◇</span>{tx.shop}</Link><Link href={`/${locale}/quiz`}><span aria-hidden>✦</span>{tx.quiz.split(' ')[0]}</Link><Link href={`/${locale}/wishlist`}><span aria-hidden>♡</span>{wish.length}</Link><button onClick={() => setOpen(true)}><span aria-hidden>▢</span>{tx.cart} ({count})</button></nav>);
}
