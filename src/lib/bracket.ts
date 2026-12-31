import { cleanName, MAX_TEXT } from "./names";
import { randomInt, shuffle } from "./random";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 64;
/** Con menos, una de las semifinales es un pase libre y no hay quien juegue por el tercer lugar. */
export const MIN_THIRD = 4;
export const MAX_SCORE = 999;

/** Cómo se arman los cruces: por sorteo, en el orden de la lista o con los primeros separados. */
export const PAIRINGS = ["random", "list", "seeds"] as const;
export type Pairing = (typeof PAIRINGS)[number];

export type Side = 0 | 1;
export interface Result {
  winner: Side;
  score: [number, number] | null;
}

/**
 * Llave de eliminación simple. Los partidos se numeran por ronda y de arriba abajo: con 8 lugares,
 * 0 a 3 son la primera ronda, 4 y 5 las semifinales, 6 la final y 7, si se juega, el tercer lugar.
 */
export interface Draw {
  /** Primera ronda, de a dos: posición de cada participante en la lista. `null` es un pase libre. */
  slots: (number | null)[];
  results: (Result | null)[];
}

export interface Tournament<T = string> {
  players: T[];
  pairing: Pairing;
  third: boolean;
  /** `null` mientras se anotan los participantes. */
  draw: Draw | null;
}

type Fill = Parameters<typeof randomInt>[1];
type Pair = [number | null, number | null];

export function bracketSize(count: number): number {
  let size = MIN_PLAYERS;
  while (size < count) size *= 2;
  return size;
}

/** Lugares de la llave según el orden de los mejores: el 1 y el 2 solo se cruzan en la final. */
function seedOrder(size: number): number[] {
  let order = [0];
  while (order.length < size) {
    const last = order.length * 2 - 1;
    order = order.flatMap((seed) => [seed, last - seed]);
  }
  return order;
}

/** Los pases libres quedan repartidos y nunca se enfrentan entre sí. */
export function createDraw(count: number, pairing: Pairing, third: boolean, fill?: Fill): Draw {
  const size = bracketSize(count);
  const seeds = seedOrder(size).map((seed) => (seed < count ? seed : null));
  const list = Array.from({ length: count }, (_, i) => i);
  const order = pairing === "random" ? shuffle(list, fill) : list;
  let next = 0;
  return {
    slots: pairing === "seeds" ? seeds : seeds.map((seed) => (seed === null ? null : order[next++]!)),
    results: Array.from({ length: third && count >= MIN_THIRD ? size : size - 1 }, () => null),
  };
}

/** El partido por el tercer lugar, si se juega. */
export function thirdMatch({ slots, results }: Draw): number | null {
  return results.length === slots.length ? slots.length - 1 : null;
}

/** Partidos de cada ronda, de la primera a la final. No incluye el del tercer lugar. */
export function rounds({ slots }: Draw): number[][] {
  const list: number[][] = [];
  let first = 0;
  for (let count = slots.length / 2; count >= 1; count /= 2) {
    const start = first;
    list.push(Array.from({ length: count }, (_, i) => start + i));
    first += count;
  }
  return list;
}

export function isBye({ slots }: Draw, match: number): boolean {
  return match < slots.length / 2 && slots[match * 2 + 1] === null;
}

/** Quiénes juegan un partido. `null` si todavía no se sabe o si es un pase libre. */
export function entrants(draw: Draw, match: number): Pair {
  const { slots } = draw;
  const half = slots.length / 2;
  if (match < half) return [slots[match * 2]!, slots[match * 2 + 1]!];
  const isThird = match === slots.length - 1;
  const from = isThird ? slots.length - 4 : (match - half) * 2;
  return [leaves(draw, from, !isThird), leaves(draw, from + 1, !isThird)];
}

/** Quién sale de un partido como ganador o, con `won` en `false`, como perdedor. */
function leaves(draw: Draw, match: number, won: boolean): number | null {
  const pair = entrants(draw, match);
  if (isBye(draw, match)) return won ? pair[0] : null;
  const result = draw.results[match];
  if (!result) return null;
  return pair[won ? result.winner : 1 - result.winner]!;
}

/** Si ya se sabe quiénes juegan y se puede anotar el resultado. */
export function isPlayable(draw: Draw, match: number): boolean {
  return entrants(draw, match).every((player) => player !== null);
}

/** Partidos con resultado que dejarían de valer si cambia quién gana este. */
export function dependents(draw: Draw, match: number): number[] {
  const { slots, results } = draw;
  const final = slots.length - 2;
  if (match >= final) return [];
  const next = [slots.length / 2 + Math.floor(match / 2)];
  const third = thirdMatch(draw);
  if (third !== null && match >= slots.length - 4) next.push(third);
  return next.flatMap((id) => (results[id] ? [id, ...dependents(draw, id)] : []));
}

/** Anota, corrige o borra un resultado. Si cambia quién gana, borra los que dependían de él. */
export function setResult(draw: Draw, match: number, result: Result | null): Draw {
  if (!isPlayable(draw, match)) return draw;
  const results = [...draw.results];
  if (results[match]?.winner !== result?.winner) for (const id of dependents(draw, match)) results[id] = null;
  results[match] = result;
  return { ...draw, results };
}

/** Partidos que faltan por jugar, sin contar los pases libres. */
export function pending(draw: Draw): number {
  return draw.results.filter((result, match) => !result && !isBye(draw, match)).length;
}

/** Primer, segundo y tercer lugar. `null` si aún no se sabe o no se juega. */
export function podium(draw: Draw): [number | null, number | null, number | null] {
  const final = draw.slots.length - 2;
  const third = thirdMatch(draw);
  return [leaves(draw, final, true), leaves(draw, final, false), third === null ? null : leaves(draw, third, true)];
}

export function serializeTournament({ players, pairing, third, draw }: Tournament): string {
  return JSON.stringify({
    version: 1,
    format: "single",
    pairing,
    third,
    // Con la llave armada, cada posición de la lista cuenta: no se quita ninguna
    players: draw ? players.map(cleanName) : players.map(cleanName).filter(Boolean),
    slots: draw?.slots,
    results: draw?.results.map((result) => result && [result.winner, ...(result.score ?? [])]),
  });
}

/** Lee un torneo guardado. Devuelve `null` si está dañado: no es de confianza. */
export function readTournament(text: string): Tournament | null {
  if (text.length > MAX_TEXT) return null;
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (typeof data !== "object" || data === null) return null;
  const { version, format, pairing, third, players, slots, results } = data as Record<string, unknown>;
  if (version !== 1 || format !== "single" || typeof third !== "boolean" || !isPairing(pairing)) return null;
  if (!Array.isArray(players) || players.length > MAX_PLAYERS) return null;
  if (!players.every((name): name is string => typeof name === "string")) return null;
  const names = players.map(cleanName);
  if (slots === undefined && results === undefined) {
    return { players: names.filter(Boolean), pairing, third, draw: null };
  }
  const draw = names.every(Boolean) ? readDraw(names.length, slots, results) : null;
  return draw && { players: names, pairing, third, draw };
}

function readDraw(count: number, slots: unknown, results: unknown): Draw | null {
  if (count < MIN_PLAYERS || !Array.isArray(slots) || !Array.isArray(results)) return null;
  const size = bracketSize(count);
  if (slots.length !== size) return null;
  if (results.length !== size - 1 && !(results.length === size && count >= MIN_THIRD)) return null;
  // Cada participante aparece una vez, y un pase libre solo puede ser el segundo del partido
  const seen = new Set<unknown>(slots.filter((slot) => slot !== null));
  if (seen.size !== count || slots.filter((slot) => slot === null).length !== size - count) return null;
  for (let i = 0; i < count; i++) if (!seen.has(i)) return null;
  if (slots.some((slot, i) => slot === null && i % 2 === 0)) return null;

  // Se anotan en orden: un resultado solo vale si ya se sabe quiénes jugaron
  let draw: Draw = { slots, results: results.map(() => null) };
  for (const [match, value] of results.entries()) {
    if (value === null) continue;
    const result = readResult(value);
    if (!result || !isPlayable(draw, match)) return null;
    draw = setResult(draw, match, result);
  }
  return draw;
}

function readResult(value: unknown): Result | null {
  if (!Array.isArray(value) || (value.length !== 1 && value.length !== 3)) return null;
  const [winner, a, b] = value as unknown[];
  if (winner !== 0 && winner !== 1) return null;
  if (value.length === 1) return { winner, score: null };
  return isScore(a) && isScore(b) ? { winner, score: [a, b] } : null;
}

function isScore(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) <= MAX_SCORE;
}

function isPairing(value: unknown): value is Pairing {
  return PAIRINGS.some((pairing) => pairing === value);
}
