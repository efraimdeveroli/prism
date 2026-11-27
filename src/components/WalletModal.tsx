'use client';

import React, { useEffect, useRef, useState } from 'react';
import { MockWallet, WALLETS, useWallet } from '@/lib/wallet-context';
import { shortAddr } from '@/lib/format';

// Wallet icon: the official icon when we have one, otherwise a tile with the initial.
export function WalletIcon({ wallet, size = 34 }: { wallet: MockWallet; size?: number }) {
  if (wallet.icon) {
    return (
      <span
        className={`wallet-ico wallet-ico-img${wallet.padded ? ' padded' : ''}`}
        aria-hidden="true"
        style={{
          width: size,
          height: size,
          padding: wallet.padded ? Math.round(size * 0.18) : 0,
          background: wallet.padded ? wallet.color : 'transparent',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={wallet.icon} alt="" width={size} height={size} />
      </span>
    );
  }
  return (
    <span
      className="wallet-ico"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.45,
        background: `linear-gradient(145deg, ${wallet.color}, ${wallet.color}b3)`,
      }}
    >
      {wallet.name[0]}
    </span>
  );
}

export function WalletModal() {
  const { modalOpen, closeModal, connect, cancel, status, wallet, error } = useWallet();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    lastFocus.current = document.activeElement as HTMLElement;
    const el = dialogRef.current;
    el?.querySelector<HTMLElement>('button')?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'Tab' && el) {
        const items = Array.from(el.querySelectorAll<HTMLElement>('button, a[href]'));
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      lastFocus.current?.focus?.();
    };
  }, [modalOpen, closeModal]);

  if (!modalOpen) return null;

  return (
    <div className="wm-backdrop" onMouseDown={(e) => e.target === e.currentTarget && closeModal()}>
      <div className="wm-modal" role="dialog" aria-modal="true" aria-labelledby="wm-title" ref={dialogRef}>
        <button type="button" className="wm-x" aria-label="Close" onClick={closeModal}>
          ×
        </button>

        {status === 'connecting' && wallet ? (
          <div className="wm-connecting">
            <div className="wm-connect-ico">
              <WalletIcon wallet={wallet} size={56} />
              <span className="wm-spinner" aria-hidden="true" />
            </div>
            <h2 id="wm-title" className="h2">
              Opening {wallet.name}
            </h2>
            <p className="muted">Approve the connection in {wallet.name} to continue.</p>
            <button type="button" className="wm-link" onClick={cancel}>
              Cancel
            </button>
          </div>
        ) : (
          <>
            <h2 id="wm-title" className="h2">
              Connect a wallet
            </h2>
            <p className="muted wm-sub">Pick the wallet you&apos;ll launch from.</p>
            <div className="wm-list">
              {WALLETS.map((w) => (
                <button key={w.id} type="button" className="wm-opt" onClick={() => connect(w)}>
                  <WalletIcon wallet={w} />
                  <span>{w.name}</span>
                  {w.tag ? <span className={`wm-tag${w.tag === 'Recommended' ? ' rec' : ''}`}>{w.tag}</span> : null}
                </button>
              ))}
              <button type="button" className="wm-opt wm-more" onClick={() => undefined}>
                <span className="wallet-ico wallet-ico-more" aria-hidden="true">
                  ···
                </span>
                <span>More wallets</span>
              </button>
            </div>
            {error ? <p className="wm-error">{error}</p> : null}
            <p className="wm-foot">
              New to Solana wallets? <a href="https://solana.com/solana-wallets" target="_blank" rel="noreferrer">Learn more ↗</a>
            </p>
          </>
        )}
      </div>
    </div>
  );
}

// Connect button / connected pill with an account menu.
export function WalletButton({ full = false }: { full?: boolean }) {
  const { status, wallet, address, balanceSol, openModal, disconnect } = useWallet();
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!menu) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setMenu(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [menu]);

  if (status !== 'connected' || !wallet || !address) {
    return (
      <button type="button" className={`btn btn-subtle${full ? ' btn-full' : ''}`} onClick={openModal}>
        {status === 'connecting' ? 'Connecting…' : 'Connect wallet'}
      </button>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      /* mockup: ignore */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className={`wallet-pill-wrap${full ? ' full' : ''}`} ref={wrapRef}>
      <button type="button" className="wallet-pill" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
        <WalletIcon wallet={wallet} size={22} />
        <span className="num">{shortAddr(address, 4, 4)}</span>
        <span className="wallet-chev" aria-hidden="true">
          ▾
        </span>
      </button>
      {menu ? (
        <div className="wallet-menu" role="menu">
          <div className="wallet-menu-row">
            <span className="muted">Wallet</span>
            <strong>{wallet.name}</strong>
          </div>
          <div className="wallet-menu-row">
            <span className="muted">Address</span>
            <button type="button" className="wm-link num" onClick={copy}>
              {copied ? 'Copied ✓' : `${shortAddr(address, 6, 6)} ⧉`}
            </button>
          </div>
          <div className="wallet-menu-row">
            <span className="muted">Balance</span>
            <strong className="num">{balanceSol.toFixed(2)} SOL</strong>
          </div>
          <div className="wallet-menu-row">
            <span className="muted">Network</span>
            <span className="wm-chip">Demo network</span>
          </div>
          <button
            type="button"
            className="wallet-menu-item"
            onClick={() => {
              setMenu(false);
              disconnect();
            }}
          >
            Disconnect
          </button>
        </div>
      ) : null}
    </div>
  );
}
