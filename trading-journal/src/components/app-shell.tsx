'use client';

import type { ReactNode } from 'react';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { ThemeToggle } from '@/components/theme-toggle';

const routes = [
  { href: '/journal', label: 'Blotter' },
  { href: '/analytics', label: 'Analytics' },
  { href: '/setups', label: 'Setups' },
  { href: '/pairs', label: 'Pairs' },
  { href: '/positions', label: 'Positions' },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="shell">
      <header className="shell-header">
        <div className="text-meta">Trading Journal / [2026]</div>
        <nav className="shell-nav">
          {routes.map((route) => (
            <Link
              key={route.href}
              href={route.href}
              className={pathname === route.href ? 'active' : ''}
            >
              {route.label.toUpperCase()}
            </Link>
          ))}
        </nav>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <ThemeToggle />
          <button type="button" className="btn btn--sm">
            Desk ↗
          </button>
        </div>
      </header>
      <main className="shell-main">{children}</main>
    </div>
  );
}
