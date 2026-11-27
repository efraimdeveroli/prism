import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { Space_Grotesk, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { EngineProvider } from '@/lib/engine-context';
import { WalletProvider } from '@/lib/wallet-context';
import { WalletModal } from '@/components/WalletModal';
import { AppShell } from '@/components/AppShell';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'PRISM — One fee. Refracted three ways.',
  description:
    'No dev wallet. Every $PRISM trading fee is split three ways: a third buys and burns $PRISM, a third gives it to new holders, and a third locks liquidity forever.',
  icons: {
    icon: '/icon.svg',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${spaceGrotesk.variable} ${jetbrainsMono.variable}`}>
      <body>
        <EngineProvider>
          <WalletProvider>
            <Suspense fallback={null}>
              <AppShell>{children}</AppShell>
            </Suspense>
            <WalletModal />
          </WalletProvider>
        </EngineProvider>
      </body>
    </html>
  );
}
