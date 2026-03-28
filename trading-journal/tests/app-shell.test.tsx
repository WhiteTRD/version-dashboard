import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { AppShell } from '@/components/app-shell';

test('renders terminal chrome landmarks, links, and a bounded viewport', () => {
  render(<AppShell>Overview</AppShell>);
  expect(screen.getByRole('banner', { name: /terminal status bar/i })).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: /primary navigation/i })).toBeInTheDocument();

  expect(screen.getByRole('link', { name: 'Blotter' })).toHaveAttribute('href', '/journal');
  expect(screen.getByRole('link', { name: 'Pairs' })).toHaveAttribute('href', '/pairs');
  expect(screen.getByRole('link', { name: 'Analytics' })).toHaveAttribute('href', '/analytics');
  expect(screen.getByRole('link', { name: 'Setups' })).toHaveAttribute('href', '/setups');
  expect(screen.getByRole('link', { name: 'Positions' })).toHaveAttribute('href', '/positions');

  expect(document.querySelector('.terminal-workspace')).toHaveClass('terminal-workspace--bounded');
  expect(document.querySelector('.terminal-viewport')).toHaveClass('terminal-viewport--scroll');
});
