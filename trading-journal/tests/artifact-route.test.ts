import { expect, test } from 'vitest';

import { parseArtifactRoute } from '@/lib/artifact-route';

test('parses trade id into artifact route state', () => {
  expect(parseArtifactRoute({ tradeId: '123' })).toEqual({
    tradeId: 123,
    createTrade: false,
    setupId: null,
    createSetup: false,
    pairId: null,
    createPair: false,
  });
});

test('parses create trade into artifact route state', () => {
  expect(parseArtifactRoute({ createTrade: 'true' })).toEqual({
    tradeId: null,
    createTrade: true,
    setupId: null,
    createSetup: false,
    pairId: null,
    createPair: false,
  });
});

test('parses setup id into artifact route state', () => {
  expect(parseArtifactRoute({ setupId: '42' })).toEqual({
    tradeId: null,
    createTrade: false,
    setupId: 42,
    createSetup: false,
    pairId: null,
    createPair: false,
  });
});

test('parses create setup into artifact route state', () => {
  expect(parseArtifactRoute({ createSetup: 'true' })).toEqual({
    tradeId: null,
    createTrade: false,
    setupId: null,
    createSetup: true,
    pairId: null,
    createPair: false,
  });
});

test('parses pair id into artifact route state', () => {
  expect(parseArtifactRoute({ pairId: '7' })).toEqual({
    tradeId: null,
    createTrade: false,
    setupId: null,
    createSetup: false,
    pairId: 7,
    createPair: false,
  });
});

test('parses create pair into artifact route state', () => {
  expect(parseArtifactRoute({ createPair: 'true' })).toEqual({
    tradeId: null,
    createTrade: false,
    setupId: null,
    createSetup: false,
    pairId: null,
    createPair: true,
  });
});

test('falls back to null for invalid ids', () => {
  expect(parseArtifactRoute({ tradeId: 'abc', setupId: '', pairId: '12.5' })).toEqual({
    tradeId: null,
    createTrade: false,
    setupId: null,
    createSetup: false,
    pairId: null,
    createPair: false,
  });
});
