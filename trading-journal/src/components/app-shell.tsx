import type { ReactNode } from 'react';
import Link from 'next/link';

const routes = [
  { href: '/journal', label: 'Blotter' },
  { href: '/pairs', label: 'Pairs' },
  { href: '/analytics', label: 'Analytics' },
  { href: '/setups', label: 'Setups' },
  { href: '/positions', label: 'Positions' },
] as const;

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="terminal-desk">
      <div className="terminal-shell">
        <aside className="terminal-rail">
          <div className="terminal-rail__brand">
            <p className="terminal-kicker">Desk console</p>
            <p className="terminal-rail__title">Trading Journal</p>
            <p className="terminal-rail__meta">Session-linked execution log</p>
          </div>

          <nav aria-label="Primary navigation" className="terminal-nav">
            {routes.map((route) => (
              <Link key={route.href} href={route.href} className="terminal-nav__link">
                <span>{route.label}</span>
                <span className="terminal-nav__glyph" aria-hidden="true">
                  →
                </span>
              </Link>
            ))}
          </nav>
        </aside>

        <div className="terminal-workspace terminal-workspace--bounded">
          <header aria-label="Terminal status bar" className="terminal-status-bar">
            <div className="terminal-status-bar__group">
              <span className="terminal-status-pill">LIVE</span>
              <span className="terminal-status-copy">Trading desk online</span>
            </div>
            <div className="terminal-status-bar__group terminal-status-bar__group--right">
              <span className="terminal-status-copy">Terminal chrome</span>
              <span className="terminal-status-pill terminal-status-pill--muted">SYNCED</span>
            </div>
          </header>

          <main className="terminal-viewport terminal-viewport--scroll">{children}</main>
        </div>
      </div>
    </div>
  );
}
