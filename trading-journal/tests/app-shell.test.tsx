import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { AppShell } from '@/components/app-shell';

test('renders the top shell landmarks and stable route links', () => {
  render(<AppShell>Overview</AppShell>);

  expect(screen.getByRole('banner')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Trading Journal' })).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: /workspace context/i })).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: /primary navigation/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /quick add/i })).toBeInTheDocument();
  expect(screen.getByRole('main')).toBeInTheDocument();

  expect(screen.getByRole('link', { name: 'Blotter' })).toHaveAttribute('href', '/journal');
  expect(screen.getByRole('link', { name: 'Analytics' })).toHaveAttribute('href', '/analytics');
  expect(screen.getByRole('link', { name: 'Setups' })).toHaveAttribute('href', '/setups');
  expect(screen.getByRole('link', { name: 'Pairs' })).toHaveAttribute('href', '/pairs');
  expect(screen.getByRole('link', { name: 'Positions' })).toHaveAttribute('href', '/positions');
});
