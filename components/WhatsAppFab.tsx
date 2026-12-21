import { waLink } from '@/lib/config';
export default function WhatsAppFab({ label }: { label: string }) {
  return (<a className="fab" href={waLink('Bonjour TAVÉA, j’ai une question.')} target="_blank" rel="noopener" aria-label={label}>
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true"><path d="M4 20l1.4-4.3A8.5 8.5 0 1 1 8.3 18.7L4 20Z" /><path d="M9 8.5c0 3.5 3 6.500 6.500 6.500l1-1.500-2-1-1 .8c-1-.4-2-1.400-2.400-2.400l.8-1-1-2L9 8.500Z" fill="currentColor" stroke="none" /></svg></a>);
}
