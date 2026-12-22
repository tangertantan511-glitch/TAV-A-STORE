'use client';

import { useEffect, useId, useState } from 'react';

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
  const id = useId().replace(/:/g, '');
  const clipId = `tv-band-${id}`;

  useEffect(() => {
    if (!animated) return;

    try {
      const key = 'tavea-logo-intro-played';
      if (sessionStorage.getItem(key)) return;

      sessionStorage.setItem(key, '1');
      setPlay(true);
    } catch {
      setPlay(true);
    }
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
      className={active ? 'tv-logo tv-logo-intro' : 'tv-logo'}
      style={{ display: 'block', height: 'auto' }}
    >
      <defs>
        <clipPath id={clipId}>
          <rect x="-60" y="120" width="780" height="120" />
        </clipPath>
      </defs>

      <style>{`
        @keyframes tv-logo-enter {
          from { opacity: 0; transform: scale(.985); }
          to { opacity: 1; transform: scale(1); }
        }

        @keyframes tv-letter-enter {
          from { opacity: 0; transform: translateY(5px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes tv-line-enter {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .tv-logo-intro {
          animation: tv-logo-enter 450ms ease-out both;
          transform-origin: center;
        }

        .tv-logo-intro .tv-letter {
          animation: tv-letter-enter 420ms cubic-bezier(.22,1,.36,1) both;
        }

        .tv-logo-intro .tv-line {
          animation: tv-line-enter 500ms ease both;
          animation-delay: 550ms;
        }

        @media (prefers-reduced-motion: reduce) {
          .tv-logo-intro,
          .tv-logo-intro .tv-letter,
          .tv-logo-intro .tv-line {
            animation: none !important;
            opacity: 1 !important;
            transform: none !important;
          }
        }
      `}</style>

      <g strokeWidth="10" clipPath={`url(#${clipId})`}>
        <path className={active ? 'tv-letter' : ''} style={{ animationDelay: '120ms' }} d="M0 125H96M48 110V250" />
        <path className={active ? 'tv-letter' : ''} style={{ animationDelay: '205ms' }} d="M100 255L166 105L232 255" />
        <path className={active ? 'tv-letter' : ''} style={{ animationDelay: '290ms' }} d="M204 105L270 255L336 105" />
        <path className={active ? 'tv-letter' : ''} style={{ animationDelay: '375ms' }} d="M363 110V250M358 125H426M358 235H428" />
        <path className={active ? 'tv-letter' : ''} style={{ animationDelay: '460ms' }} d="M446 255L512 105L578 255" />
      </g>

      <path
        className={active ? 'tv-letter' : ''}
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
    </svg>
  );
}
