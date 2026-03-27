import { render, screen } from '@testing-library/react';
import { expect, test } from 'vitest';
import { AppShell } from '@/components/app-shell';

test('renders primary navigation items', () => {
  render(<AppShell>Overview</AppShell>);
  expect(screen.getByText('Journal')).toBeInTheDocument();
  expect(screen.getByText('Analytics')).toBeInTheDocument();
  expect(screen.getByText('Setups')).toBeInTheDocument();
  expect(screen.getByText('Positions')).toBeInTheDocument();
});
