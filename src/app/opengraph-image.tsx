import { ImageResponse } from 'next/og';

export const alt = 'PRISM — One fee. Refracted three ways.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '64px 72px',
          background: 'linear-gradient(145deg, #0b111d 0%, #06080d 72%)',
          color: '#eef2f7',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Top Brand Row */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <svg width="56" height="50" viewBox="0 0 116 104">
              <polygon points="54,10 100,90 8,90" fill="#131c2c" />
              <polygon points="31,51 74,44 77,50 31,53" fill="#FF5A26" />
              <polygon points="31,52 78,52 81,58 31,54" fill="#5CE1FF" />
              <polygon points="31,53 82,60 85,66 31,55" fill="#3B6BFF" />
              <rect x="74" y="42.5" width="38" height="7" fill="#FF5A26" />
              <rect x="78" y="53" width="34" height="7" fill="#5CE1FF" />
              <rect x="82" y="63.5" width="30" height="7" fill="#3B6BFF" />
              <polygon points="54,10 100,90 8,90" fill="none" stroke="#FFFFFF" strokeWidth="5.2" />
              <polygon points="0,53 33,50.2 33,55.2" fill="#FFFFFF" />
            </svg>
            <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: '0.06em', color: '#FFFFFF' }}>
              PRISM
            </span>
          </div>
          <span style={{ fontSize: 20, color: '#9aa7b8' }}>Solana · Zero Dev Take</span>
        </div>

        {/* Center Headline */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05, letterSpacing: '-0.03em', color: '#FFFFFF' }}>
            One fee. Refracted three ways.
          </div>
          <div style={{ fontSize: 26, color: '#9aa7b8', maxWidth: 920 }}>
            Every trade automatically buys &amp; burns supply, drops to active Solana traders, and
            locks permanent PumpSwap liquidity.
          </div>
        </div>

        {/* Bottom 3-Channel Strip */}
        <div style={{ display: 'flex', gap: 20 }}>
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              padding: '20px 24px',
              borderRadius: 16,
              background: 'rgba(255, 90, 38, 0.1)',
              border: '1px solid rgba(255, 90, 38, 0.35)',
            }}
          >
            <span style={{ fontSize: 22, fontWeight: 700, color: '#ff8a63' }}>FLARE · 33.33%</span>
            <span style={{ fontSize: 18, color: '#eef2f7' }}>Buyback &amp; permanent SPL burn</span>
          </div>
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              padding: '20px 24px',
              borderRadius: 16,
              background: 'rgba(92, 225, 255, 0.1)',
              border: '1px solid rgba(92, 225, 255, 0.35)',
            }}
          >
            <span style={{ fontSize: 22, fontWeight: 700, color: '#9ceeff' }}>SCATTER · 33.34%</span>
            <span style={{ fontSize: 18, color: '#eef2f7' }}>Drops to active Solana traders</span>
          </div>
          <div
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
              padding: '20px 24px',
              borderRadius: 16,
              background: 'rgba(59, 107, 255, 0.12)',
              border: '1px solid rgba(59, 107, 255, 0.4)',
            }}
          >
            <span style={{ fontSize: 22, fontWeight: 700, color: '#789dff' }}>DEPTH · 33.33%</span>
            <span style={{ fontSize: 18, color: '#eef2f7' }}>Locked &amp; burned PumpSwap LP</span>
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
