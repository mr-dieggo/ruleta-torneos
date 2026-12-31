import { fromCode, toCode } from "./link";
import { cleanName, MAX_NAMES, MAX_TEXT } from "./names";

export const MODES = ["normal", "elimination", "accumulation"] as const;
export type Mode = (typeof MODES)[number];

export const MAX_WEIGHT = 99;
/** Resultados que se guardan; al pasar el tope se van los más antiguos. */
export const MAX_HISTORY = 300;
const MAX_WINS = 999_999;

export interface Entry {
  name: string;
  weight: number;
  /** Veces que ganó en el modo de acumulación. */
  wins: number;
  /** Ya salió en el modo de eliminación. */
  out: boolean;
}

export interface WheelState<T extends Entry = Entry> {
  mode: Mode;
  /** Sin pesos, todos ocupan lo mismo. Los valores se conservan por si se vuelven a usar. */
  weighted: boolean;
  items: T[];
  /** Nombres en el orden en que salieron. */
  history: string[];
}

export function newEntry(name: string, weight = 1): Entry {
  return { name, weight, wins: 0, out: false };
}

/** Quienes participan en el próximo giro. */
export function inWheel<T extends Entry>({ mode, items }: WheelState<T>): T[] {
  return items.filter((item) => cleanName(item.name) && !(mode === "elimination" && item.out));
}

export function weightsOf(weighted: boolean, items: readonly Entry[]): number[] {
  return items.map((item) => (weighted ? item.weight : 1));
}

/** Anota un resultado: historial y, según el modo, punto o salida de la ruleta. */
export function record<T extends Entry>(state: WheelState<T>, winner: T): WheelState<T> {
  return {
    ...state,
    items: state.items.map((item) => {
      if (item !== winner) return item;
      if (state.mode === "accumulation") return { ...item, wins: Math.min(item.wins + 1, MAX_WINS) };
      return state.mode === "elimination" ? { ...item, out: true } : item;
    }),
    history: [...state.history, cleanName(winner.name)].slice(-MAX_HISTORY),
  };
}

/**
 * Busca en otra versión de la lista a quien ganó. Entre nombres repetidos exige que coincida
 * todo lo demás; si no se puede saber cuál es, no devuelve ninguno.
 */
export function findSame<T extends Entry>(state: WheelState<T>, winner: Entry): T | undefined {
  const named = inWheel(state).filter((item) => cleanName(item.name) === cleanName(winner.name));
  const same = named.find((item) => item.weight === winner.weight && item.wins === winner.wins);
  return same ?? (named.length === 1 ? named[0] : undefined);
}

/** Si el modo actual tiene puntos o salidas que se puedan reiniciar. */
export function hasProgress({ mode, items }: WheelState): boolean {
  if (mode === "accumulation") return items.some((item) => item.wins > 0);
  return mode === "elimination" && items.some((item) => item.out);
}

/** Vuelve a empezar el modo actual. El historial no cambia. */
export function restart<T extends Entry>(state: WheelState<T>): WheelState<T> {
  return {
    ...state,
    items: state.items.map((item) =>
      state.mode === "accumulation" ? { ...item, wins: 0 } : { ...item, out: false },
    ),
  };
}

/**
 * Los nombres para un torneo, en el orden en que salieron. En eliminación, mientras haya alguien
 * fuera, van solo quienes ya no están en la ruleta, y quien queda al final cierra la lista. En lo
 * demás cuenta todo el historial: quien salió varias veces va una sola vez, salvo que su nombre
 * esté repetido en la lista.
 */
export function drawnOrder(state: WheelState): string[] {
  const names = (items: readonly Entry[]) => items.map((item) => cleanName(item.name)).filter(Boolean);
  const out = state.mode === "elimination" ? names(state.items.filter((item) => item.out)) : [];
  if (out.length > 0) {
    const order: string[] = [];
    // Desde el último: antes puede haber resultados de otra vuelta o de otro modo
    for (const name of [...state.history].reverse()) {
      const found = out.indexOf(name);
      if (found >= 0) order.unshift(...out.splice(found, 1));
    }
    const left = names(inWheel(state));
    // Lo que sobra cambió de nombre después de salir: no se sabe su lugar, pero no se pierde
    return [...order, ...out, ...(left.length === 1 ? left : [])];
  }
  const listed = names(state.items);
  const seen = new Map<string, number>();
  return state.history.filter((name) => {
    const times = (seen.get(name) ?? 0) + 1;
    seen.set(name, times);
    return times <= Math.max(1, listed.filter((other) => other === name).length);
  });
}

export function serializeState({ mode, weighted, items, history }: WheelState): string {
  return JSON.stringify({
    version: 2,
    mode,
    weighted,
    // Los valores por defecto no se escriben: el enlace queda más corto
    items: items
      .map((item) => ({
        name: cleanName(item.name),
        weight: item.weight === 1 ? undefined : item.weight,
        wins: item.wins || undefined,
        out: item.out || undefined,
      }))
      .filter((item) => item.name),
    history: history.length > 0 ? history : undefined,
  });
}

/** Lee lo guardado o lo que trae un enlace. Devuelve `null` si está dañado: no es de confianza. */
export function readState(text: string): WheelState | null {
  if (text.length > MAX_TEXT) return null;
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isObject(data)) return null;
  // La primera versión solo guardaba los nombres
  if (data.version === 1) {
    const names = readNames(data.names, MAX_NAMES);
    return names && { mode: "normal", weighted: false, items: names.map((name) => newEntry(name)), history: [] };
  }
  const { version, mode, weighted, items, history = [] } = data;
  if (version !== 2 || !isMode(mode) || typeof weighted !== "boolean") return null;
  if (!Array.isArray(items) || items.length > MAX_NAMES) return null;
  const entries = items.map(readEntry);
  const past = readNames(history, MAX_HISTORY);
  if (!past || !entries.every((entry) => entry !== null)) return null;
  return { mode, weighted, items: entries.filter((entry) => entry.name), history: past };
}

/** Solo la lista, los pesos y el modo: el enlace no lleva puntos, salidas ni historial. */
export function encodeLink({ mode, weighted, items }: WheelState): string {
  const shared = items.map((item) => newEntry(item.name, weighted ? item.weight : 1));
  return toCode(serializeState({ mode, weighted, items: shared, history: [] }));
}

/** Devuelve `null` si el enlace está cortado, dañado o no trae nombres. */
export function decodeLink(code: string): WheelState | null {
  const state = readState(fromCode(code) ?? "");
  if (!state || state.items.length === 0) return null;
  const { mode, weighted, items } = state;
  // Con los pesos apagados, un peso distinto de 1 solo puede venir de un enlace alterado
  return { mode, weighted, items: items.map((item) => newEntry(item.name, weighted ? item.weight : 1)), history: [] };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isMode(value: unknown): value is Mode {
  return MODES.some((mode) => mode === value);
}

function isInteger(value: unknown, min: number, max: number): value is number {
  return Number.isInteger(value) && (value as number) >= min && (value as number) <= max;
}

function readNames(value: unknown, max: number): string[] | null {
  if (!Array.isArray(value) || value.length > max) return null;
  if (!value.every((name): name is string => typeof name === "string")) return null;
  return value.map(cleanName).filter(Boolean);
}

function readEntry(value: unknown): Entry | null {
  if (!isObject(value)) return null;
  const { name, weight = 1, wins = 0, out = false } = value;
  if (typeof name !== "string" || typeof out !== "boolean") return null;
  if (!isInteger(weight, 1, MAX_WEIGHT) || !isInteger(wins, 0, MAX_WINS)) return null;
  return { name: cleanName(name), weight, wins, out };
}
