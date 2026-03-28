import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { AppShell } from '@/components/app-shell';

test('renders terminal chrome landmarks and rail labels', () => {
  render(<AppShell>Overview</AppShell>);
  expect(screen.getByRole('banner', { name: /terminal status bar/i })).toBeInTheDocument();
  expect(screen.getByRole('navigation', { name: /primary navigation/i })).toBeInTheDocument();
  expect(screen.getByText('Blotter')).toBeInTheDocument();
  expect(screen.getByText('Analytics')).toBeInTheDocument();
  expect(screen.getByText('Review')).toBeInTheDocument();
  expect(screen.getByText('Positions')).toBeInTheDocument();
});
