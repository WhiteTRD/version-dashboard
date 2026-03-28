import { beforeEach, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  revalidatePath: vi.fn(),
  setupCreate: vi.fn(),
  setupUpdate: vi.fn(),
}));

vi.mock('next/cache', () => ({
  revalidatePath: mocks.revalidatePath,
}));

vi.mock('@/lib/db', () => ({
  db: {
    setup: {
      create: mocks.setupCreate,
      update: mocks.setupUpdate,
    },
  },
}));

import { saveSetup } from '@/app/actions/save-setup';

beforeEach(() => {
  mocks.revalidatePath.mockReset();
  mocks.setupCreate.mockReset();
  mocks.setupUpdate.mockReset();

  mocks.setupCreate.mockResolvedValue({ id: 2, name: 'Breakout', description: null, coverImage: null });
  mocks.setupUpdate.mockResolvedValue({ id: 7, name: 'Fade', description: 'Countertrend', coverImage: null });
});

test('creates a setup with trimmed fields and null empty optional values', async () => {
  await saveSetup({
    name: '  Breakout  ',
    description: '   ',
    coverImage: '',
  });

  expect(mocks.setupCreate).toHaveBeenCalledWith({
    data: {
      name: 'Breakout',
      description: null,
      coverImage: null,
    },
  });
  expect(mocks.revalidatePath).toHaveBeenCalledWith('/setups');
});

test('updates a setup when an id is provided', async () => {
  await saveSetup({
    id: 7,
    name: '  Fade  ',
    description: ' Countertrend ',
    coverImage: ' https://cdn.example.com/fade.png ',
  });

  expect(mocks.setupUpdate).toHaveBeenCalledWith({
    where: { id: 7 },
    data: {
      name: 'Fade',
      description: 'Countertrend',
      coverImage: 'https://cdn.example.com/fade.png',
    },
  });
  expect(mocks.revalidatePath).toHaveBeenCalledWith('/setups');
});
