const COL: any = { fresh: '#9FC2BA', woody: '#8A6A48', floral: '#D7A3AC', oriental: '#8A4A3B', amber: '#C58B3C', citrus: '#E0C357', musky: '#CBBFAE', sweet: '#DDAE9C' };
const hash = (s: string) => [...s].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
// Locally generated bottle illustration, used until a real photo is uploaded in the admin.
export default function Bottle({ slug = '', family = '', alt = 'TAVÉA' }: { slug?: string; family?: string; alt?: string }) {
  const c = COL[(family || '').toLowerCase()] || '#B9B0A0'; const v = hash(slug) % 3; const id = 'bt' + hash(slug + family);
  const body = v === 0 ? { x: 92, y: 170, w: 116, h: 170, r: 6 } : v === 1 ? { x: 96, y: 175, w: 108, h: 165, r: 28 } : { x: 105, y: 150, w: 90, h: 190, r: 3 };
  return (<svg viewBox="0 0 300 400" role="img" aria-label={alt} preserveAspectRatio="xMidYMid slice">
    <rect width="300" height="400" fill="#EFEAE0" /><rect y="340" width="300" height="60" fill="#E6DFD1" />
    <defs><clipPath id={id}><rect x={body.x} y={body.y} width={body.w} height={body.h} rx={body.r} /></clipPath></defs>
    <rect x={body.x} y={body.y} width={body.w} height={body.h} rx={body.r} fill="#FFFFFF" stroke="#1C1C1C" strokeWidth="1.5" />
    <g clipPath={`url(#${id})`}><rect x={body.x} y={body.y + 38} width={body.w} height={body.h - 38} fill={c} /><rect x={body.x + 10} y={body.y} width="12" height={body.h} fill="#fff" opacity=".35" /></g>
    <rect x="135" y={body.y - 22} width="30" height="24" fill="#1C1C1C" /><rect x="123" y={body.y - 66} width="54" height="46" rx="2" fill="#C6A76A" />
    <rect x={body.x + body.w / 2 - 34} y={body.y + body.h - 92} width="68" height="58" fill="#F8F5EF" /><text x="150" y={body.y + body.h - 62} textAnchor="middle" fontSize="11" letterSpacing="3" fill="#101010" fontFamily="sans-serif">TAVÉA</text>
    <line x1={body.x + body.w / 2 - 14} x2={body.x + body.w / 2 + 14} y1={body.y + body.h - 50} y2={body.y + body.h - 50} stroke="#C6A76A" />
  </svg>);
}
