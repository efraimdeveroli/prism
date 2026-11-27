'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { DepthIcon, FlareIcon, PrismLockup, ScatterIcon } from './PrismLogo';
import { CopyCA } from './CopyCA';
import { WalletButton } from './WalletModal';
import { useEngine } from '@/lib/engine-context';
import { IS_LIVE, SITE } from '@/lib/site';

function NavIcon({ type }: { type: 'home' | 'launch' | 'coins' | 'transparency' | 'how' }) {
  if (type === 'home') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 11.2 12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19Z" />
        <path d="M9.5 20.5v-5.5h5v5.5" />
      </svg>
    );
  }
  if (type === 'launch') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 8v8M8 12h8" />
      </svg>
    );
  }
  if (type === 'coins') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true">
        <circle cx="9.5" cy="9.5" r="5" />
        <path d="M14.2 6.8a5 5 0 1 1-4.1 9.8" />
      </svg>
    );
  }
  if (type === 'transparency') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <rect x="4.5" y="4.5" width="15" height="15" rx="2.5" />
        <path d="M8.5 9.5h7M8.5 13h7M8.5 16.5h4.5" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9.5 9.5a2.6 2.6 0 1 1 4.2 2c-.9.7-1.7 1.2-1.7 2.4" />
      <circle cx="12" cy="17.2" r="0.7" fill="currentColor" stroke="none" />
    </svg>
  );
}

const PROTOCOL_NAV = [
  { href: '/', label: 'Overview', kind: 'home' as const },
  { href: '/flare', label: 'Flare', kind: 'flare' as const, badge: '1/3' },
  { href: '/scatter', label: 'Scatter', kind: 'scatter' as const, badge: '1/3' },
  { href: '/depth', label: 'Depth', kind: 'depth' as const, badge: '1/3' },
];

const ECOSYSTEM_NAV = [
  { href: '/launch', label: 'Launch a coin', kind: 'launch' as const },
  { href: '/coins', label: 'Coins', kind: 'coins' as const },
  { href: '/transparency', label: 'Transparency', kind: 'transparency' as const },
  { href: '/how', label: 'How it works', kind: 'how' as const },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { snapshot } = useEngine();

  const renderLink = (item: { href: string; label: string; kind: 'home' | 'flare' | 'scatter' | 'depth' | 'launch' | 'coins' | 'transparency' | 'how'; badge?: string }) => {
    const active =
      item.href === '/'
        ? pathname === '/'
        : pathname === item.href || pathname.startsWith(`${item.href}/`);
    return (
      <Link
        key={item.href}
        href={item.href}
        onClick={() => setOpen(false)}
        className={`side-link${active ? ' active' : ''}${
          item.kind === 'flare' || item.kind === 'scatter' || item.kind === 'depth'
            ? ` link-${item.kind}`
            : ''
        }`}
      >
        <span className="side-ico">
          {item.kind === 'flare' ? (
            <FlareIcon size={17} />
          ) : item.kind === 'scatter' ? (
            <ScatterIcon size={17} />
          ) : item.kind === 'depth' ? (
            <DepthIcon size={17} />
          ) : (
            <NavIcon type={item.kind} />
          )}
        </span>
        <span className="side-label">{item.label}</span>
        {item.badge ? <span className="side-pct num">{item.badge}</span> : null}
      </Link>
    );
  };

  return (
    <div className="shell">
      {/* Mobile Topbar */}
      <header className="topbar">
        <Link href="/" className="brand-link" onClick={() => setOpen(false)}>
          <PrismLockup height={24} idSuffix="mobile" />
        </Link>
        <button
          type="button"
          className={`burger${open ? ' open' : ''}`}
          aria-label="Toggle navigation"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
        </button>
      </header>

      {/* Mobile Scrim */}
      <div
        className={`scrim${open ? ' open' : ''}`}
        aria-hidden="true"
        onClick={() => setOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar${open ? ' open' : ''}`}>
        <div className="side-top">
          <Link href="/" className="brand-link side-brand" onClick={() => setOpen(false)}>
            <PrismLockup height={25} idSuffix="side" />
          </Link>

          <nav className="side-nav" aria-label="Main navigation">
            <span className="side-section">Protocol</span>
            {PROTOCOL_NAV.map(renderLink)}
            <span className="side-section">Ecosystem</span>
            {ECOSYSTEM_NAV.map(renderLink)}
          </nav>
        </div>

        <div className="side-foot">
          <WalletButton full />
          {IS_LIVE ? (
            <>
              <CopyCA ca={snapshot.mint} compact />
              <a
                href={`https://pump.fun/coin/${snapshot.mint}`}
                target="_blank"
                rel="noreferrer"
                className="btn btn-primary btn-full"
              >
                Buy $PRISM ↗
              </a>
            </>
          ) : (
            <>
              <span className="side-soon">
                <span className="live-dot" /> Launching soon
              </span>
              <Link href="/launch" className="btn btn-primary btn-full" onClick={() => setOpen(false)}>
                Be the first to launch
              </Link>
            </>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main className="main">
        {children}
        <footer className="site-footer">
          <div className="footer-left">
            <span className="num">PRISM Protocol</span>
            <span className="footer-sep">·</span>
            <span>{IS_LIVE ? 'Solana Mainnet' : 'Launching soon on Solana'}</span>
          </div>
          <nav className="footer-links" aria-label="Footer">
            <Link href="/transparency">Transparency</Link>
            <Link href="/how">How it works</Link>
            <Link href="/launch">Launch</Link>
            {IS_LIVE ? (
              <a href={`https://solscan.io/token/${snapshot.mint}`} target="_blank" rel="noreferrer">
                Solscan ↗
              </a>
            ) : null}
            {SITE.xUrl ? (
              <a href={SITE.xUrl} target="_blank" rel="noreferrer">
                X ↗
              </a>
            ) : null}
            {SITE.telegramUrl ? (
              <a href={SITE.telegramUrl} target="_blank" rel="noreferrer">
                Telegram ↗
              </a>
            ) : null}
          </nav>
        </footer>
      </main>
    </div>
  );
}
