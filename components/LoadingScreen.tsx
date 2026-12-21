'use client';
import { useEffect, useState } from 'react'; import Logo from './Logo';
export default function LoadingScreen() {
  const [off, setOff] = useState(false); const [gone, setGone] = useState(false);
  useEffect(() => { const a = setTimeout(() => setOff(true), 700); const b = setTimeout(() => setGone(true), 1400); return () => { clearTimeout(a); clearTimeout(b); }; }, []);
  if (gone) return null;
  return <div className={'load' + (off ? ' off' : '')} aria-hidden="true"><Logo width={200} color="#C6A76A" /></div>;
}
