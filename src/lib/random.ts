type FillRandom = (target: Uint32Array<ArrayBuffer>) => unknown;

const RANGE = 2 ** 32;
const secure: FillRandom = (target) => crypto.getRandomValues(target);

/**
 * Entero al azar entre 0 y `max - 1`, todos con la misma probabilidad. Descarta los
 * valores que sobran al dividir el rango: con solo `% max`, los primeros saldrían más.
 */
export function randomInt(max: number, fill: FillRandom = secure): number {
  if (!Number.isInteger(max) || max < 1 || max > RANGE) {
    throw new RangeError(`max fuera de rango: ${max}`);
  }
  const limit = RANGE - (RANGE % max);
  const value = new Uint32Array(1);
  do {
    fill(value);
  } while (value[0]! >= limit);
  return value[0]! % max;
}

/** Posición al azar: con peso 2 hay el doble de opciones que con peso 1. Los pesos son enteros. */
export function randomIndex(weights: readonly number[], fill?: FillRandom): number {
  let left = randomInt(weights.reduce((sum, weight) => sum + weight, 0), fill);
  return weights.findIndex((weight) => (left -= weight) < 0);
}

/** Copia mezclada (Fisher-Yates): todos los órdenes tienen la misma probabilidad. */
export function shuffle<T>(list: readonly T[], fill?: FillRandom): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randomInt(i + 1, fill);
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}
