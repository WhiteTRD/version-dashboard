'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from './blocks/breadcrumb';
import { Button, buttonVariants } from './blocks/button';
import { Separator } from './blocks/separator';
import { cn } from './blocks/utils';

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
    <div className="app-shell">
      <div className="app-shell__frame">
        <header className="app-shell__header" aria-label="Trading journal header">
          <div className="app-shell__brand">
            <p className="app-shell__eyebrow">Shadcnblocks shell</p>
            <h1 className="app-shell__title">Trading Journal</h1>
            <p className="app-shell__description">
              Top-bar workspace for blotter, analytics, setups, pairs, and positions.
            </p>
          </div>

          <div className="app-shell__header-meta">
            <Breadcrumb aria-label="Workspace context" className="app-shell__breadcrumb">
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Desk</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator>/</BreadcrumbSeparator>
                <BreadcrumbItem>
                  <BreadcrumbPage>Live journal</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="app-shell__actions" aria-label="Shell actions">
              <Button size="sm" variant="outline" disabled>
                Quick add
              </Button>
              <Button size="sm" disabled>
                Sync ledger
              </Button>
            </div>
          </div>
        </header>

        <Separator className="app-shell__divider" />

        <div className="app-shell__nav-row">
          <nav aria-label="Primary navigation" className="app-shell__nav">
            {routes.map((route) => (
              <Link
                key={route.href}
                href={route.href}
                aria-current={pathname === route.href ? 'page' : undefined}
                className={cn(buttonVariants({ variant: 'ghost', size: 'sm' }), 'app-shell__nav-link')}
              >
                {route.label}
              </Link>
            ))}
          </nav>

          <p className="app-shell__nav-note">Journal-linked route switcher</p>
        </div>

        <main className="app-shell__content">
          <div className="app-shell__canvas app-shell__canvas--scroll">{children}</div>
        </main>
      </div>
    </div>
  );
}
