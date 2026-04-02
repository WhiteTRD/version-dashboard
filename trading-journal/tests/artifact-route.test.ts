import { expect, test } from 'vitest';

import { nextArtifactSearch, parseArtifactRoute } from '@/lib/artifact-route';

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
  expect(parseArtifactRoute({ createTrade: '1' })).toEqual({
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
  expect(parseArtifactRoute({ createSetup: '1' })).toEqual({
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
  expect(parseArtifactRoute({ createPair: '1' })).toEqual({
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

test('serializes create trade as canonical one flag', () => {
  expect(nextArtifactSearch(new URLSearchParams(), { createTrade: true })).toBe('createTrade=1');
});

test('preserves unrelated params when setting numeric ids', () => {
  expect(nextArtifactSearch(new URLSearchParams('foo=bar'), { tradeId: 123 })).toBe('foo=bar&tradeId=123');
});

test('clears numeric ids from the search string', () => {
  expect(nextArtifactSearch(new URLSearchParams('foo=bar&tradeId=123'), { tradeId: null })).toBe('foo=bar');
});

test('clears canonical boolean flags from the search string', () => {
  expect(nextArtifactSearch(new URLSearchParams('foo=bar&createTrade=1'), { createTrade: false })).toBe('foo=bar');
});
