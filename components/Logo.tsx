export default function Logo({ width = 150, color = '#3B1219' }: { width?: number; color?: string }) {
  return (<svg viewBox="-34 72 700 176" width={width} fill="none" stroke={color} strokeMiterlimit={10} role="img" aria-label="TAVÉA" style={{ display: 'block', height: 'auto' }}>
    <defs><clipPath id="tv-band"><rect x="-60" y="120" width="780" height="120" /></clipPath></defs>
    <g strokeWidth={10} clipPath="url(#tv-band)"><path d="M0 125H96M48 110V250" /><path d="M100 255L166 105L232 255" /><path d="M204 105L270 255L336 105" /><path d="M363 110V250M358 125H426M358 235H428" /><path d="M446 255L512 105L578 255" /></g>
    <path d="M394 108L414 80" strokeWidth={5} /><path d="M-30 180H626A20 20 0 0 1 646 200V230.5" strokeWidth={1.5} /><circle cx="646" cy="235" r="4.5" strokeWidth={1.5} />
  </svg>);
}
