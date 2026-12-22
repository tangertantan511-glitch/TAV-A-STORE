
'use client';

import { useEffect, useState } from 'react';

export default function Logo({
  width = 150,
  color = '#3B1219',
  animated = false,
}: {
  width?: number;
  color?: string;
  animated?: boolean;
}) {
  const [play, setPlay] = useState(false);

  useEffect(() => {
    if (!animated) return;

    const key = 'tavea-logo-intro-played';

    if (sessionStorage.getItem(key)) return;

    sessionStorage.setItem(key, '1');
    setPlay(true);
  }, [animated]);

  const active = animated && play;

  return (
    <svg
      viewBox="-34 72 700 176"
      width={width}
      fill="none"
      stroke={color}
      strokeMiterlimit={10}
      role="img"
      aria-label="TAVÉA"
      style={{
        display: 'block',
        height: 'auto',
        overflow: 'visible',
        opacity: active ? 0 : 1,
        animation: active
          ? 'tavea-enter 450ms cubic-bezier(0.22,1,0.36,1) forwards'
          : 'none',
      }}
    >
      <defs>
        <clipPath id="tv-band">
          <rect x="-60" y="120" width="780" height="120" />
        </clipPath>

        <linearGradient id="tv-gold">
          <stop offset="0%" stopColor={color} />
          <stop offset="45%" stopColor="#F7E7BE" />
          <stop offset="55%" stopColor="#C9A25A" />
          <stop offset="100%" stopColor={color} />
        </linearGradient>

        <mask id="tv-shine-mask">
          <rect x="-34" y="72" width="700" height="176" fill="black" />
          <g stroke="white" strokeWidth="10" clipPath="url(#tv-band)">
            <path d="M0 125H96M48 110V250" />
            <path d="M100 255L166 105L232 255" />
            <path d="M204 105L270 255L336 105" />
            <path d="M363 110V250M358 125H426M358 235H428" />
            <path d="M446 255L512 105L578 255" />
          </g>
          <path d="M394 108L414 80" stroke="white" strokeWidth="5" />
          <path
            d="M-30 180H626A20 20 0 0 1 646 200V230.5"
            stroke="white"
            strokeWidth="1.5"
          />
          <circle cx="646" cy="235" r="4.5" stroke="white" strokeWidth="1.5" />
        </mask>
      </defs>

      <style>{`
        @keyframes tavea-enter {
          from { opacity: 0; transform: scale(.985); }
          to { opacity: 1; transform: scale(1); }
        }

        @keyframes tavea-glyph {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes tavea-line {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes tavea-sweep {
          from { transform: translateX(-750px); }
          to { transform: translateX(750px); }
        }

        .tv-glyph {
          animation: tavea-glyph 420ms cubic-bezier(.22,1,.36,1) both;
        }

        .tv-line {
          animation: tavea-line 650ms ease both;
        }

        .tv-shine {
          animation: tavea-sweep 700ms ease-in-out 850ms both;
        }

        @media (prefers-reduced-motion: reduce) {
          .tv-glyph, .tv-line, .tv-shine {
            animation: none !important;
          }
          svg {
            opacity: 1 !important;
          }
        }
      `}</style>

      <g strokeWidth="10" clipPath="url(#tv-band)">
        <path className={active ? 'tv-glyph' : ''} style={{ animationDelay: '120ms' }} d="M0 125H96M48 110V250" />
        <path className={active ? 'tv-glyph' : ''} style={{ animationDelay: '205ms' }} d="M100 255L166 105L232 255" />
        <path className={active ? 'tv-glyph' : ''} style={{ animationDelay: '290ms' }} d="M204 105L270 255L336 105" />
        <path className={active ? 'tv-glyph' : ''} style={{ animationDelay: '375ms' }} d="M363 110V250M358 125H426M358 235H428" />
        <path className={active ? 'tv-glyph' : ''} style={{ animationDelay: '460ms' }} d="M446 255L512 105L578 255" />
      </g>

      <path
        className={active ? 'tv-glyph' : ''}
        style={{ animationDelay: '375ms' }}
        d="M394 108L414 80"
        strokeWidth="5"
      />

      <g className={active ? 'tv-line' : ''}>
        <path
          d="M-30 180H626A20 20 0 0 1 646 200V230.5"
          strokeWidth="1.5"
        />
        <circle cx="646" cy="235" r="4.5" strokeWidth="1.5" />
      </g>

      {active && (
        <rect
          x="-34"
          y="72"
          width="700"
          height="176"
          fill="url(#tv-gold)"
          mask="url(#tv-shine-mask)"
          className="tv-shine"
          stroke="none"
        />
      )}
    </svg>
  );
}
