
'use client';

import Link from 'next/link';
import Logo from './Logo';
import SearchBox from './SearchBox';
import { useCart } from './CartProvider';

export default function Header({ l, tx, other }: any) {
  const { count, wish, setOpen } = useCart();

  return (
    <header className="top wrap lbl">
      <nav className="dnav">
        <Link href={`/${l}/shop`}>{tx.shop}</Link>
        <Link href={`/${l}/shop?gender=men`}>{tx.men}</Link>
        <Link href={`/${l}/shop?gender=women`}>{tx.women}</Link>
        <Link href={`/${l}/shop?gender=unisex`}>{tx.unisex}</Link>
        <Link href={`/${l}/shop?gift=1`}>{tx.gifts}</Link>
        <Link href={`/${l}/quiz`}>{tx.quiz}</Link>
      </nav>

      <Link href={`/${l}`} aria-label="TAVÉA">
        <Logo width={120} color="#F8F5EF" animated />
      </Link>

      <nav>
        <span className="dnav">
          <SearchBox locale={l} label={tx.search} />
        </span>

        <Link className="dnav" href={`/${l}/wishlist`} aria-label={tx.wishlist}>
          ♡ {wish.length}
        </Link>

        <Link
          href={`/${other}`}
          onClick={() => {
            document.cookie = `tv_lang=${other};path=/;max-age=31536000`;
          }}
          lang={other}
        >
          {tx.lang}
        </Link>

        <button onClick={() => setOpen(true)} aria-label={tx.cart}>
          {tx.cart} ({count})
        </button>
      </nav>
    </header>
  );
}
