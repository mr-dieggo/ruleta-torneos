import { decodeNames, fromCode, toCode } from "./link";
import { cleanName, MAX_TEXT } from "./names";
import { randomInt, shuffle } from "./random";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 64;
/** Con menos, una de las semifinales es un pase libre y no hay quien juegue por el tercer lugar. */
export const MIN_THIRD = 4;
export const MAX_SCORE = 999;

/** Eliminación simple, doble eliminación o liga de todos contra todos. */
export const FORMATS = ["single", "double", "league"] as const;
export type Format = (typeof FORMATS)[number];

/** Cómo se arman los cruces: por sorteo, en el orden de la lista o con los primeros separados. */
export const PAIRINGS = ["random", "list", "seeds"] as const;
export type Pairing = (typeof PAIRINGS)[number];

export type Side = 0 | 1;
export interface Result {
  /** `null` es un empate, que solo vale en la liga. */
  winner: Side | null;
  score: [number, number] | null;
}

/**
 * Los partidos de un torneo. Se numeran de modo que cada uno va después de los que definen quién lo
 * juega. En eliminación simple con 8 lugares, 0 a 3 son la primera ronda, 4 y 5 las semifinales, 6 la
 * final y 7, si se juega, el tercer lugar.
 */
export interface Draw {
  format: Format;
  /**
   * Posición de cada participante en la lista. En una llave van de a dos, en el orden de la primera
   * ronda, y `null` es un pase libre. En la liga dan el orden del calendario.
   */
  slots: (number | null)[];
  results: (Result | null)[];
}

export interface Options {
  format: Format;
  pairing: Pairing;
  /** Partido por el tercer lugar. Solo en eliminación simple. */
  third: boolean;
}

export interface Tournament<T = string> extends Options {
  players: T[];
  /** `null` mientras se anotan los participantes. */
  draw: Draw | null;
}

/** `losers` es la llave de perdedores, y `final` la gran final de la doble eliminación. */
export type Part = "main" | "losers" | "final";
export interface Round {
  part: Part;
  matches: number[];
}

/** De dónde sale quien juega: de un lugar del sorteo, o de otro partido como ganador o perdedor. */
type Source = { slot: number } | { match: number; won: boolean };
interface Plan {
  matches: [Source, Source][];
  rounds: Round[];
  /** Partidos a los que va cada ganador y cada perdedor. */
  next: number[][];
  third: number | null;
  /** Segundo partido de la gran final. */
  extra: number | null;
}

type Fill = Parameters<typeof randomInt>[1];
type Pair = [number | null, number | null];

/** Lugar en el que nunca habrá nadie. Se distingue de `null`: todavía no se sabe quién. */
const NOBODY = -1;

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

const won = (match: number): Source => ({ match, won: true });
const lost = (match: number): Source => ({ match, won: false });
const pairs = <T>(list: T[]): [T, T][] =>
  Array.from({ length: list.length / 2 }, (_, i) => [list[i * 2]!, list[i * 2 + 1]!]);

function buildPlan(format: Format, size: number, third: boolean): Plan {
  const matches: Plan["matches"] = [];
  const rounds: Round[] = [];
  const add = (part: Part, list: Plan["matches"]): number[] => {
    const ids = list.map((match) => matches.push(match) - 1);
    rounds.push({ part, matches: ids });
    return ids;
  };
  const plan: Plan = { matches, rounds, next: [], third: null, extra: null };

  if (format === "league") {
    for (const round of calendar(size)) add("main", round.map(([a, b]) => [{ slot: a }, { slot: b }]));
  } else {
    const main = [add("main", pairs(Array.from({ length: size }, (_, slot) => ({ slot }))))];
    while (main.at(-1)!.length > 1) main.push(add("main", pairs(main.at(-1)!.map(won))));
    const final = main.at(-1)![0]!;
    if (third) plan.third = matches.push([lost(final - 2), lost(final - 1)]) - 1;
    if (format === "double") {
      let rival = lost(final);
      if (main.length > 1) {
        let alive = add("losers", pairs(main[0]!.map(lost)));
        for (const [i, round] of main.slice(1).entries()) {
          if (i > 0) alive = add("losers", pairs(alive.map(won)));
          // Quienes bajan entran en orden inverso, ronda por medio, para no repetir rival tan pronto
          const down = i % 2 === 0 ? [...round].reverse() : round;
          alive = add("losers", alive.map((match, j) => [won(match), lost(down[j]!)]));
        }
        rival = won(alive[0]!);
      }
      const [grand] = add("final", [[won(final), rival]]) as [number];
      // Los mismos dos: solo se juega si ganó quien venía de la llave de perdedores
      plan.extra = matches.push([lost(grand), won(grand)]) - 1;
    }
  }
  plan.next = matches.map(() => []);
  for (const [match, sources] of matches.entries()) {
    for (const source of sources) if ("match" in source) plan.next[source.match]!.push(match);
  }
  return plan;
}

/** Todos contra todos: uno queda fijo y el resto rota. Si son impares, descansa uno por ronda. */
function calendar(count: number): [number, number][][] {
  const seats = count + (count % 2);
  // Con este orden, en la primera ronda juegan el 1 con el 2, el 3 con el 4…
  const [fixed, ...turning] = Array.from({ length: seats }, (_, i) =>
    i < seats / 2 ? i * 2 : (seats - i) * 2 - 1,
  ) as [number, ...number[]];
  return Array.from({ length: seats - 1 }, (_, round) => {
    const row = [fixed, ...turning.slice(round), ...turning.slice(0, round)];
    return Array.from({ length: seats / 2 }, (_, i): [number, number] => [row[i]!, row[seats - 1 - i]!]).filter(
      (pair) => Math.max(...pair) < count,
    );
  });
}

const plans = new Map<string, Plan>();
function planFor(format: Format, size: number, third: boolean): Plan {
  const key = `${format} ${size} ${third}`;
  let plan = plans.get(key);
  if (!plan) plans.set(key, (plan = buildPlan(format, size, third)));
  return plan;
}

const planOf = ({ format, slots, results }: Draw) =>
  planFor(format, slots.length, format === "single" && results.length === slots.length);

/** Quiénes juegan un partido, si ya se resolvieron los anteriores. Un pase libre va siempre segundo. */
function solve(plan: Plan, { slots, results }: Pick<Draw, "slots" | "results">, before: Pair[], match: number): Pair {
  const sources = plan.matches[match]!;
  if (match === plan.extra) {
    const [grand] = sources as [{ match: number }, Source];
    if (results[grand.match]?.winner !== 1) return [NOBODY, NOBODY];
  }
  const [a, b] = sources.map((source) => {
    if ("slot" in source) return slots[source.slot] ?? NOBODY;
    const pair = before[source.match]!;
    if (pair[1] === NOBODY) return source.won ? pair[0] : NOBODY;
    const winner = results[source.match]?.winner ?? null;
    return winner === null ? null : pair[source.won ? winner : 1 - winner]!;
  }) as Pair;
  return a === NOBODY ? [b, a] : [a, b];
}

const solved = new WeakMap<Draw, Pair[]>();
function solveAll(draw: Draw): Pair[] {
  let list = solved.get(draw);
  if (!list) {
    list = [];
    for (let match = 0; match < draw.results.length; match++) list.push(solve(planOf(draw), draw, list, match));
    solved.set(draw, list);
  }
  return list;
}

/** En una llave, los pases libres quedan repartidos y nunca se enfrentan en la primera ronda. */
export function createDraw(count: number, { format, pairing, third }: Options, fill?: Fill): Draw {
  const list = Array.from({ length: count }, (_, i) => i);
  const order = pairing === "random" ? shuffle(list, fill) : list;
  let slots: Draw["slots"] = order;
  if (format !== "league") {
    const seeds = seedOrder(bracketSize(count)).map((seed) => (seed < count ? seed : null));
    let next = 0;
    slots = pairing === "seeds" ? seeds : seeds.map((seed) => (seed === null ? null : order[next++]!));
  }
  const plan = planFor(format, slots.length, format === "single" && third && count >= MIN_THIRD);
  return { format, slots, results: plan.matches.map(() => null) };
}

/** El partido por el tercer lugar, si se juega. */
export function thirdMatch(draw: Draw): number | null {
  return planOf(draw).third;
}

/** El segundo partido de la gran final, solo si hace falta jugarlo. */
export function extraMatch(draw: Draw): number | null {
  const { extra } = planOf(draw);
  return extra !== null && !isEmpty(draw, extra) ? extra : null;
}

/**
 * Las rondas en las que se juega algo, en orden. No incluyen el partido por el tercer lugar ni el
 * segundo de la gran final.
 */
export function rounds(draw: Draw): Round[] {
  return planOf(draw).rounds.filter(({ matches }) => matches.some((match) => !isBye(draw, match) && !isEmpty(draw, match)));
}

/** Si uno pasa sin jugar porque no tiene rival. */
export function isBye(draw: Draw, match: number): boolean {
  const [a, b] = solveAll(draw)[match]!;
  return b === NOBODY && a !== NOBODY;
}

/** Si no lo juega nadie: en la llave de perdedores, cuando los dos que bajarían tuvieron pase libre. */
export function isEmpty(draw: Draw, match: number): boolean {
  return solveAll(draw)[match]![0] === NOBODY;
}

/** Quiénes juegan un partido. `null` si todavía no se sabe o si es un pase libre. */
export function entrants(draw: Draw, match: number): Pair {
  return solveAll(draw)[match]!.map((player) => (player === NOBODY ? null : player)) as Pair;
}

/** Si ya se sabe quiénes juegan y se puede anotar el resultado. */
export function isPlayable(draw: Draw, match: number): boolean {
  return entrants(draw, match).every((player) => player !== null);
}

const isOpen = (draw: Draw, { matches }: Round) => matches.some((match) => !draw.results[match] && isPlayable(draw, match));

/** La primera ronda con un partido que se puede jugar o, si no hay, la última. */
export function currentRound(draw: Draw): number {
  const list = rounds(draw);
  const open = list.findIndex((round) => isOpen(draw, round));
  return open < 0 ? list.length - 1 : open;
}

/** La ronda que sigue cuando en esta ya se anotó todo lo que se podía. `null` si aún no, o si no hay otra. */
export function nextRound(draw: Draw, round: number): number | null {
  const list = rounds(draw);
  const played = list[round]!.matches.some((match) => draw.results[match]);
  if (!played || isOpen(draw, list[round]!)) return null;
  const next = currentRound(draw);
  return isOpen(draw, list[next]!) ? next : null;
}

/** Partidos con resultado que dejarían de valer si cambia quién gana este. */
export function dependents(draw: Draw, match: number): number[] {
  const { next } = planOf(draw);
  const seen = new Set<number>();
  const visit = (from: number) => {
    for (const id of next[from]!) {
      if (seen.has(id)) continue;
      // Tras un pase libre no hay resultado, pero el cambio sigue de largo
      if (draw.results[id] || isBye(draw, id)) {
        seen.add(id);
        visit(id);
      }
    }
  };
  visit(match);
  return [...seen].filter((id) => draw.results[id]).sort((a, b) => a - b);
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
  return draw.results.filter((result, match) => !result && !isBye(draw, match) && !isEmpty(draw, match)).length;
}

/** Primer, segundo y tercer lugar de una llave. `null` si aún no se sabe o no se juega. */
export function podium(draw: Draw): [number | null, number | null, number | null] {
  const { rounds, third } = planOf(draw);
  const leaves = (match: number | undefined, side: "winner" | "loser") => {
    const winner = match === undefined ? null : (draw.results[match]?.winner ?? null);
    return winner === null ? null : entrants(draw, match!)[side === "winner" ? winner : 1 - winner]!;
  };
  const last = extraMatch(draw) ?? rounds.at(-1)!.matches[0]!;
  // En doble eliminación, el tercer lugar es de quien pierde la final de perdedores
  const losers = rounds.findLast(({ part }) => part === "losers")?.matches[0];
  return [leaves(last, "winner"), leaves(last, "loser"), third === null ? leaves(losers, "loser") : leaves(third, "winner")];
}

export function serializeTournament({ format, players, pairing, third, draw }: Tournament): string {
  return JSON.stringify({
    version: 1,
    format,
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
  if (version !== 1 || !isOneOf(FORMATS, format) || typeof third !== "boolean" || !isOneOf(PAIRINGS, pairing)) return null;
  if (!Array.isArray(players) || players.length > MAX_PLAYERS) return null;
  if (!players.every((name): name is string => typeof name === "string")) return null;
  const names = players.map(cleanName);
  if (slots === undefined && results === undefined) {
    return { format, players: names.filter(Boolean), pairing, third, draw: null };
  }
  const draw = names.every(Boolean) ? readDraw(format, names.length, slots, results) : null;
  return draw && { format, players: names, pairing, third, draw };
}

/** El torneo completo, con sus resultados. */
export const encodeLink = (tournament: Tournament): string => toCode(serializeTournament(tournament));

/** Devuelve `null` si el enlace está cortado, dañado o no trae participantes. */
export function decodeLink(code: string): Tournament | null {
  const tournament = readTournament(fromCode(code) ?? "");
  return tournament && tournament.players.length > 0 ? tournament : null;
}

/** Un torneo por empezar con los nombres que trae un enlace de la ruleta, en ese orden. */
export function decodeNew(code: string): Tournament | null {
  const players = decodeNames(code).slice(0, MAX_PLAYERS);
  return players.length > 0 ? { format: "single", players, pairing: "list", third: false, draw: null } : null;
}

function readDraw(format: Format, count: number, slots: unknown, values: unknown): Draw | null {
  if (count < MIN_PLAYERS || !Array.isArray(slots) || !Array.isArray(values)) return null;
  const size = format === "league" ? count : bracketSize(count);
  if (slots.length !== size) return null;
  const third = format === "single" && values.length === size && count >= MIN_THIRD;
  const plan = planFor(format, size, third);
  if (values.length !== plan.matches.length) return null;
  // Cada participante aparece una vez, y un pase libre solo puede ser el segundo del partido
  const seen = new Set<unknown>(slots.filter((slot) => slot !== null));
  if (seen.size !== count || slots.filter((slot) => slot === null).length !== size - count) return null;
  for (let i = 0; i < count; i++) if (!seen.has(i)) return null;
  if (slots.some((slot, i) => slot === null && i % 2 === 0)) return null;

  // Se leen en orden: un resultado solo vale si ya se sabe quiénes jugaron
  const draw: Draw = { format, slots, results: values.map(() => null) };
  const before: Pair[] = [];
  for (const [match, value] of values.entries()) {
    const pair = solve(plan, draw, before, match);
    before.push(pair);
    if (value === null) continue;
    const result = readResult(value, format === "league");
    if (!result || pair.some((player) => player === null || player === NOBODY)) return null;
    draw.results[match] = result;
  }
  return draw;
}

function readResult(value: unknown, ties: boolean): Result | null {
  if (!Array.isArray(value) || (value.length !== 1 && value.length !== 3)) return null;
  const [winner, a, b] = value as unknown[];
  if (winner !== 0 && winner !== 1 && !(ties && winner === null)) return null;
  if (value.length === 1) return { winner, score: null };
  if (!isScore(a) || !isScore(b) || (winner === null && a !== b)) return null;
  return { winner, score: [a, b] };
}

function isScore(value: unknown): value is number {
  return Number.isInteger(value) && (value as number) >= 0 && (value as number) <= MAX_SCORE;
}

function isOneOf<T>(list: readonly T[], value: unknown): value is T {
  return list.some((item) => item === value);
}
