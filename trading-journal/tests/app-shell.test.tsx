import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/analytics',
}));

import { AppShell } from '@/components/app-shell';

test('renders the top shell landmarks, active route, and bounded canvas', () => {
  render(<AppShell>Overview</AppShell>);

  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Trading Journal' })).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: /workspace context/i })).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: /primary navigation/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /quick add/i })).toBeDisabled();
  expect(screen.getByRole('button', { name: /sync ledger/i })).toBeDisabled();
  expect(screen.getByRole('main')).toBeInTheDocument();
  expect(screen.getByRole('main')).toHaveClass('app-shell__content');
  expect(document.querySelector('.app-shell__canvas')).toHaveClass('app-shell__canvas');

  expect(screen.getByRole('link', { name: 'Blotter' })).toHaveAttribute('href', '/journal');
  expect(screen.getByRole('link', { name: 'Analytics' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: 'Setups' })).toHaveAttribute('href', '/setups');
  expect(screen.getByRole('link', { name: 'Pairs' })).toHaveAttribute('href', '/pairs');
  expect(screen.getByRole('link', { name: 'Positions' })).toHaveAttribute('href', '/positions');
});
