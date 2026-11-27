import React from 'react';

export function PrismMark({ size = 34, idSuffix = 'nav' }: { size?: number; idSuffix?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 116 104"
      width={size}
      height={Math.round((size * 104) / 116)}
      aria-hidden="true"
      className="prism-mark"
    >
      <defs>
        <linearGradient id={`prism-glass-${idSuffix}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1E293B" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#0B1119" stopOpacity="0.25" />
        </linearGradient>
        <radialGradient id={`prism-strike-${idSuffix}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="45%" stopColor="#5CE1FF" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#5CE1FF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <polygon points="54,10 100,90 8,90" fill={`url(#prism-glass-${idSuffix})`} />
      <polygon points="31,51 74,44 77,50 31,53" fill="#FF5A26" opacity="0.92" />
      <polygon points="31,52 78,52 81,58 31,54" fill="#5CE1FF" opacity="0.95" />
      <polygon points="31,53 82,60 85,66 31,55" fill="#3B6BFF" opacity="0.95" />
      <rect x="74" y="42.5" width="38" height="7" rx="1" fill="#FF5A26" />
      <rect x="78" y="53" width="34" height="7" rx="1" fill="#5CE1FF" />
      <rect x="82" y="63.5" width="30" height="7" rx="1" fill="#3B6BFF" />
      <polygon points="54,10 100,90 8,90" fill="none" stroke="#FFFFFF" strokeWidth="5.2" strokeLinejoin="miter" />
      <polygon points="0,53 33,50.2 33,55.2" fill="#FFFFFF" />
      <circle cx="31" cy="52.5" r="14" fill={`url(#prism-strike-${idSuffix})`} />
    </svg>
  );
}

export function PrismLockup({ height = 28, idSuffix = 'lockup' }: { height?: number; idSuffix?: string }) {
  const width = Math.round((height * 420) / 104);
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 420 104"
      width={width}
      height={height}
      aria-label="PRISM"
      className="prism-lockup"
    >
      <defs>
        <linearGradient id={`lock-glass-${idSuffix}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1E293B" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#0B1119" stopOpacity="0.25" />
        </linearGradient>
        <radialGradient id={`lock-strike-${idSuffix}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="45%" stopColor="#5CE1FF" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#5CE1FF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g transform="translate(4, 0)">
        <polygon points="54,10 100,90 8,90" fill={`url(#lock-glass-${idSuffix})`} />
        <polygon points="31,51 74,44 77,50 31,53" fill="#FF5A26" opacity="0.92" />
        <polygon points="31,52 78,52 81,58 31,54" fill="#5CE1FF" opacity="0.95" />
        <polygon points="31,53 82,60 85,66 31,55" fill="#3B6BFF" opacity="0.95" />
        <rect x="74" y="42.5" width="38" height="7" rx="1" fill="#FF5A26" />
        <rect x="78" y="53" width="34" height="7" rx="1" fill="#5CE1FF" />
        <rect x="82" y="63.5" width="30" height="7" rx="1" fill="#3B6BFF" />
        <polygon points="54,10 100,90 8,90" fill="none" stroke="#FFFFFF" strokeWidth="5.2" strokeLinejoin="miter" />
        <polygon points="0,53 33,50.2 33,55.2" fill="#FFFFFF" />
        <circle cx="31" cy="52.5" r="14" fill={`url(#lock-strike-${idSuffix})`} />
      </g>
      <g transform="translate(144, 25)">
        <path
          d="M0 4H30C41 4 47 10 47 20C47 30 41 36 30 36H13V52H0V4ZM13 15V25H28.5C32.2 25 34.2 23.2 34.2 20C34.2 16.8 32.2 15 28.5 15H13Z"
          fill="#FFFFFF"
        />
        <path
          d="M58 4H89C100 4 106 9.8 106 19.5C106 27.1 102.1 32.2 95.3 34.2L107.5 52H92.8L82.2 35.6H71V52H58V4ZM71 15V25H87.2C91 25 93 23.1 93 19.8C93 16.7 91 15 87.2 15H71Z"
          fill="#FFFFFF"
        />
        <polygon points="71,27 78,27 71,34" fill="#06080D" />
        <polygon points="118,4 131,4 131,11.5 118,22.5" fill="#FFFFFF" />
        <polygon points="118,28.5 131,17.5 131,52 118,52" fill="#FFFFFF" />
        <path
          d="M142 38.5H155.2C155.8 41.8 158.8 43.2 164.8 43.2C170.5 43.2 173.4 41.6 173.4 38.8C173.4 36.2 171.3 35.1 163.8 34.2L157.8 33.4C147.6 32.1 143 27.7 143 19.6C143 10.2 150.3 3.4 164 3.4C177.2 3.4 184.4 9.2 185.3 18.2H172.3C171.7 15.1 168.9 13.6 163.7 13.6C158.6 13.6 156 15.1 156 17.8C156 20.4 158.1 21.5 164.7 22.3L170.7 23.1C181.6 24.4 186.5 28.9 186.5 37.3C186.5 47.4 178.9 53.2 164.5 53.2C150.1 53.2 142.8 47.7 142 38.5Z"
          fill="#FFFFFF"
        />
        <path
          d="M198 4H213.2L225.5 31.8L237.8 4H253V52H240.5V22.5L229.8 46.5H221.2L210.5 22.5V52H198V4Z"
          fill="#FFFFFF"
        />
      </g>
    </svg>
  );
}

export function FlareIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="ico ico-flare">
      <path
        d="M12 2.5C12.3 6.2 15.2 8.7 17.3 11.4C18.5 12.9 19.2 14.5 19.2 16.3C19.2 19.8 16.1 22 12 22C7.9 22 4.8 19.8 4.8 16.3C4.8 13.7 6.3 11.6 8 9.6C8.8 8.6 9.4 7.4 9.4 6C10.8 7 11.7 8.4 12 10C12.7 8.4 12.6 5.6 12 2.5Z"
        fill="#FF5A26"
      />
      <path
        d="M12 21.8C9.8 21.8 8.4 20.4 8.4 18.4C8.4 16.8 9.3 15.7 10.4 14.5C11 13.8 11.4 13 11.6 12.1C13.4 13.2 15.6 15.3 15.6 18.3C15.6 20.4 14.2 21.8 12 21.8Z"
        fill="#FFD2B8"
      />
    </svg>
  );
}

export function ScatterIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="ico ico-scatter">
      <circle cx="12" cy="12" r="2.6" fill="#5CE1FF" />
      <circle cx="5.5" cy="7.5" r="1.7" fill="#B8F3FF" />
      <circle cx="18.5" cy="7" r="1.7" fill="#5CE1FF" />
      <circle cx="19" cy="16.5" r="1.7" fill="#B8F3FF" />
      <circle cx="6" cy="17" r="1.7" fill="#5CE1FF" />
      <path
        d="M12 12L5.5 7.5M12 12L18.5 7M12 12L19 16.5M12 12L6 17"
        stroke="#5CE1FF"
        strokeWidth="1.4"
        strokeOpacity="0.55"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function DepthIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true" className="ico ico-depth">
      <path
        d="M3.5 9.2L12 4.5L20.5 9.2L12 13.9L3.5 9.2Z"
        fill="#789DFF"
        fillOpacity="0.9"
      />
      <path
        d="M3.5 13.6L12 18.3L20.5 13.6"
        stroke="#3B6BFF"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M3.5 17.5L12 22.1L20.5 17.5"
        stroke="#3B6BFF"
        strokeOpacity="0.55"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
