import { useState } from 'react';
import { useSpeciesImage } from '../lib/images';
import { speciesById } from '../data/species';

interface Props {
  speciesId: string;
  src?: string; // explicit user photo
  className?: string;
  alt?: string;
  rounded?: string;
  zoom?: boolean;
}

/** Botanical photo with shimmer while loading and generated artwork if the photo is unavailable. */
export function PlantImage({ speciesId, src, className = '', alt, rounded = 'rounded-3xl', zoom = true }: Props) {
  const species = speciesById(speciesId);
  const resolved = useSpeciesImage(speciesId);
  const url = src || resolved;
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState<string | null>(null);
  const showImg = url && failed !== url;

  return (
    <div className={`group/img relative overflow-hidden bg-forest-100 ${rounded} ${className}`}>
      <FallbackArt speciesId={speciesId} />
      {showImg && (
        <img
          src={url}
          alt={alt ?? species?.name ?? 'Plant'}
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(url)}
          className={`absolute inset-0 h-full w-full object-cover transition duration-700 ${loaded ? 'opacity-100' : 'opacity-0'} ${
            zoom ? 'group-hover/img:scale-[1.04]' : ''
          }`}
        />
      )}
      {showImg && !loaded && (
        <div className="absolute inset-0 overflow-hidden">
          <div className="h-full w-full -translate-x-full animate-shimmer bg-gradient-to-r from-transparent via-white/25 to-transparent" />
        </div>
      )}
    </div>
  );
}

function FallbackArt({ speciesId }: { speciesId: string }) {
  const s = speciesById(speciesId);
  const [a, b] = s?.palette ?? ['#2f7547', '#b0de38'];
  const gid = `g-${speciesId}`;
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={b} stopOpacity="0.85" />
          <stop offset="1" stopColor={a} />
        </linearGradient>
        <radialGradient id={`${gid}-r`} cx="0.7" cy="0.3" r="0.6">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${gid})`} />
      <rect width="400" height="300" fill={`url(#${gid}-r)`} />
      <g fill="none" stroke="#fffdf7" strokeOpacity="0.35" strokeWidth="2">
        <path d="M-20 260 C 80 180, 140 200, 210 110 S 330 40, 420 60" />
        <path d="M60 320 C 90 240, 170 240, 200 170" />
      </g>
      <g fill="#fffdf7" fillOpacity="0.22">
        <path d="M210 110 C 240 60, 300 50, 330 70 C 300 110, 250 125, 210 110 Z" />
        <path d="M150 190 C 120 140, 70 130, 40 150 C 70 190, 120 200, 150 190 Z" />
        <path d="M280 70 C 290 30, 330 10, 360 20 C 350 55, 315 75, 280 70 Z" />
      </g>
      <circle cx="300" cy="190" r="46" fill={a} stroke="#fffdf7" strokeOpacity="0.5" strokeWidth="3" />
      <circle cx="285" cy="175" r="12" fill="#fffdf7" fillOpacity="0.35" />
    </svg>
  );
}
