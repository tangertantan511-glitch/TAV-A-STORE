export const WA = process.env.NEXT_PUBLIC_WA_NUMBER || '212730547420';
export const waLink = (text?: string) => `https://wa.me/${WA}` + (text ? `?text=${encodeURIComponent(text)}` : '');
