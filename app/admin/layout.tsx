import '../globals.css'; import { Inter, Instrument_Serif } from 'next/font/google'; import AdminShell from '@/components/AdminShell';
const sans = Inter({ subsets: ['latin'], variable: '--sans' }); const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', variable: '--serif' });
export const metadata = { title: 'TAVÉA Admin', robots: { index: false } };
export default function L({ children }: { children: React.ReactNode }) { return <html lang="fr"><body className={`${sans.variable} ${serif.variable} adm`}><AdminShell>{children}</AdminShell></body></html>; }
