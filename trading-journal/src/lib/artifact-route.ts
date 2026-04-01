export type ArtifactRouteState = {
  tradeId: number | null;
  createTrade: boolean;
  setupId: number | null;
  createSetup: boolean;
  pairId: number | null;
  createPair: boolean;
};

const emptyArtifactRouteState: ArtifactRouteState = {
  tradeId: null,
  createTrade: false,
  setupId: null,
  createSetup: false,
  pairId: null,
  createPair: false,
};

const numericParamKeys = ['tradeId', 'setupId', 'pairId'] as const;
const booleanParamKeys = ['createTrade', 'createSetup', 'createPair'] as const;

const firstSearchParamValue = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value[0] : value;

const parseNumericId = (value: string | string[] | undefined) => {
  const firstValue = firstSearchParamValue(value);

  if (firstValue === undefined) {
    return null;
  }

  if (!/^[1-9]\d*$/.test(firstValue)) {
    return null;
  }

  return Number(firstValue);
};

const parseBooleanFlag = (value: string | string[] | undefined) => {
  const firstValue = firstSearchParamValue(value);
  return firstValue === '1' || firstValue === 'true';
};

export function parseArtifactRoute(
  searchParams: Record<string, string | string[] | undefined>,
): ArtifactRouteState {
  return {
    tradeId: parseNumericId(searchParams.tradeId),
    createTrade: parseBooleanFlag(searchParams.createTrade),
    setupId: parseNumericId(searchParams.setupId),
    createSetup: parseBooleanFlag(searchParams.createSetup),
    pairId: parseNumericId(searchParams.pairId),
    createPair: parseBooleanFlag(searchParams.createPair),
  };
}

export function nextArtifactSearch(
  current: URLSearchParams,
  patch: Partial<Record<keyof ArtifactRouteState, string | number | boolean | null>>,
): string {
  const next = new URLSearchParams(current);

  for (const key of [...numericParamKeys, ...booleanParamKeys]) {
    if (!(key in patch)) {
      continue;
    }

    const value = patch[key];

    if (value === null || value === false) {
      next.delete(key);
      continue;
    }

    if (value === true) {
      next.set(key, '1');
      continue;
    }

    next.set(key, String(value));
  }

  return next.toString();
}
