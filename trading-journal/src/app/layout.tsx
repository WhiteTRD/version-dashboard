import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: 'Trading Journal',
  description: 'Personal trading journal',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-desk text-desk-ink antialiased">{children}</body>
    </html>
  );
}
