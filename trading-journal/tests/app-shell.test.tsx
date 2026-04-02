import { render, screen } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/analytics',
}));

import { AppShell } from '@/components/app-shell';

test('renders the top shell landmarks, active route, and bounded canvas', () => {
  render(<AppShell>Overview</AppShell>);

  const main = screen.getByRole('main');

  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(screen.getByText('Trading Journal / [2026]')).toBeInTheDocument();
  expect(screen.getByRole('navigation')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /switch to dark theme/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /desk/i })).toBeInTheDocument();
  expect(main).toHaveClass('shell-main');
  expect(main).toHaveTextContent('Overview');

  expect(screen.getByRole('link', { name: /blotter/i })).toHaveAttribute('href', '/journal');
  expect(screen.getByRole('link', { name: /analytics/i })).toHaveClass('active');
  expect(screen.getByRole('link', { name: /setups/i })).toHaveAttribute('href', '/setups');
  expect(screen.getByRole('link', { name: /pairs/i })).toHaveAttribute('href', '/pairs');
  expect(screen.getByRole('link', { name: /positions/i })).toHaveAttribute('href', '/positions');
});
