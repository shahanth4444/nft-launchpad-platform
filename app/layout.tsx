import type { Metadata } from 'next';
import { Providers } from '../frontend/components/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: 'NFT Launchpad - Mint Your NFT',
  description: 'Production-grade NFT minting platform with allowlist and reveal mechanism',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
