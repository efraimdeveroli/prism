'use client';

// Mock wallet connection for the mockup. Front end only: it never touches a real
// wallet extension, never asks for a signature and never calls the network.

import React, { createContext, useCallback, useContext, useRef, useState } from 'react';

export interface MockWallet {
  id: string;
  name: string;
  color: string; // fallback tile colour
  icon?: string; // official icon from the wallet's Solana wallet-adapter package
  padded?: boolean; // icon has a transparent background, so draw it on a tile
  tag?: string;
}

export const WALLETS: MockWallet[] = [
  { id: 'phantom', name: 'Phantom', color: '#AB9FF2', icon: '/wallets/phantom.svg', tag: 'Recommended' },
  { id: 'solflare', name: 'Solflare', color: '#FCEF46', icon: '/wallets/solflare.svg' },
  { id: 'backpack', name: 'Backpack', color: '#1f2430', icon: '/wallets/backpack.png', padded: true },
  { id: 'ledger', name: 'Ledger', color: '#1f2430', icon: '/wallets/ledger.svg', padded: true, tag: 'Hardware' },
];

export type WalletStatus = 'disconnected' | 'connecting' | 'connected';

interface WalletState {
  status: WalletStatus;
  wallet: MockWallet | null;
  address: string | null;
  balanceSol: number;
  error: string | null;
}

interface WalletContextValue extends WalletState {
  modalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  connect: (w: MockWallet) => void;
  cancel: () => void;
  disconnect: () => void;
}

const B58 = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
const randAddr = () => Array.from({ length: 44 }, () => B58[Math.floor(Math.random() * 58)]).join('');

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WalletState>({
    status: 'disconnected',
    wallet: null,
    address: null,
    balanceSol: 0,
    error: null,
  });
  const [modalOpen, setModalOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openModal = useCallback(() => {
    setState((s) => ({ ...s, error: null }));
    setModalOpen(true);
  }, []);

  const cancel = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    setState((s) => ({ ...s, status: 'disconnected', wallet: null, error: null }));
  }, []);

  const closeModal = useCallback(() => {
    setModalOpen(false);
    setState((s) => (s.status === 'connecting' ? { ...s, status: 'disconnected', wallet: null } : s));
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const connect = useCallback((w: MockWallet) => {
    if (timer.current) clearTimeout(timer.current);
    setState((s) => ({ ...s, status: 'connecting', wallet: w, error: null }));
    timer.current = setTimeout(() => {
      // occasional rejection so the team can see the failure path
      if (Math.random() < 0.125) {
        setState((s) => ({ ...s, status: 'disconnected', wallet: null, error: `Connection rejected in ${w.name}. Try again.` }));
        return;
      }
      setState({
        status: 'connected',
        wallet: w,
        address: randAddr(),
        balanceSol: Number((2 + Math.random() * 9).toFixed(2)),
        error: null,
      });
      setModalOpen(false);
    }, 1500);
  }, []);

  const disconnect = useCallback(() => {
    setState({ status: 'disconnected', wallet: null, address: null, balanceSol: 0, error: null });
  }, []);

  return (
    <WalletContext.Provider value={{ ...state, modalOpen, openModal, closeModal, connect, cancel, disconnect }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWallet() {
  const ctx = useContext(WalletContext);
  if (!ctx) throw new Error('useWallet must be used inside WalletProvider');
  return ctx;
}
