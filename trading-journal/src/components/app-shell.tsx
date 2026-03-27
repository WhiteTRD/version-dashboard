import type { ReactNode } from 'react';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[#f5f6f8] text-slate-950">
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-6 px-6 py-4">
          <div className="text-lg font-semibold tracking-tight">Trading Journal</div>
          <nav className="flex items-center gap-4 text-sm font-medium text-slate-600">
            <a href="/journal" className="text-slate-950">
              Journal
            </a>
            <a href="/analytics">Analytics</a>
            <a href="/setups">Setups</a>
            <a href="/positions">Positions</a>
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-6 py-8">{children}</main>
    </div>
  );
}
