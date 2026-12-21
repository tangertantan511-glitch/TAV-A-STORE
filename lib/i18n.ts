import fr from '../messages/fr.json'; import ar from '../messages/ar.json';
export const locales = ['fr', 'ar'] as const; export type Locale = (typeof locales)[number];
export const t = (l: string) => (l === 'ar' ? ar : fr) as typeof fr;
export const dir = (l: string) => (l === 'ar' ? 'rtl' : 'ltr');
export const pick = (l: string, fr_: any, ar_: any) => (l === 'ar' && ar_ ? ar_ : fr_);
