import { describe, expect, it } from "vitest";
import { MAX_LENGTH, MAX_NAMES } from "./names";
import {
  decodeLink,
  drawnOrder,
  encodeLink,
  findSame,
  hasProgress,
  inWheel,
  MAX_HISTORY,
  MAX_WEIGHT,
  newEntry,
  readState,
  record,
  restart,
  serializeState,
  weightsOf,
  type Mode,
  type WheelState,
} from "./wheel-list";

const state = (mode: Mode, ...names: string[]): WheelState => ({
  mode,
  weighted: false,
  items: names.map((name) => newEntry(name)),
  history: [],
});
const names = (items: readonly { name: string }[]) => items.map((item) => item.name);

/** El estado más pesado que se puede llegar a guardar. */
const biggest = (name: string): WheelState => ({
  mode: "accumulation",
  weighted: true,
  items: new Array(MAX_NAMES).fill({ name, weight: MAX_WEIGHT, wins: 999_999, out: true }),
  history: new Array<string>(MAX_HISTORY).fill(name),
});

describe("nombres para un torneo", () => {
  const spin = (now: WheelState, name: string) => record(now, inWheel(now).find((item) => item.name === name)!);

  it("van en el orden en que salieron, una vez cada uno", () => {
    let now = state("normal", "Ana", "Benja", "Cata");
    expect(drawnOrder(now)).toEqual([]);
    for (const name of ["Cata", "Ana", "Cata", "Cata", "Ana"]) now = spin(now, name);
    expect(drawnOrder(now)).toEqual(["Cata", "Ana"]);
  });

  it("si dos personas se llaman igual, van las dos", () => {
    let now = state("elimination", "Ana", "Ana", "Benja", "Cata");
    for (const name of ["Ana", "Benja", "Ana"]) now = spin(now, name);
    expect(drawnOrder(now)).toEqual(["Ana", "Benja", "Ana", "Cata"]);
  });

  it("en eliminación cuenta solo la vuelta actual, y quien queda al final cierra la lista", () => {
    let now = state("elimination", "Ana", "Benja", "Cata");
    for (const name of ["Ana", "Benja"]) now = spin(now, name);
    expect(drawnOrder(now)).toEqual(["Ana", "Benja", "Cata"]);
    now = restart(now);
    // Con todos de vuelta en la ruleta, cuenta todo el historial
    expect(drawnOrder(now)).toEqual(["Ana", "Benja"]);
    now = spin(now, "Cata");
    expect(drawnOrder(now)).toEqual(["Cata"]);
    now = spin(now, "Benja");
    expect(drawnOrder(now)).toEqual(["Cata", "Benja", "Ana"]);
  });

  it("en eliminación no pierde a nadie si se edita la lista o se cambia de modo", () => {
    let now = state("elimination", "Ana", "Benja", "Cata", "Dani");
    for (const name of ["Ana", "Benja", "Cata"]) now = spin(now, name);
    expect(drawnOrder({ ...now, items: now.items.filter((item) => item.name !== "Cata") })).toEqual(["Ana", "Benja", "Dani"]);
    const renamed = now.items.map((item) => (item.name === "Ana" ? { ...item, name: "Zoe" } : item));
    expect(drawnOrder({ ...now, items: renamed })).toEqual(["Benja", "Cata", "Zoe", "Dani"]);

    now = state("elimination", "Ana", "Benja", "Cata", "Dani");
    for (const name of ["Ana", "Benja"]) now = spin(now, name);
    now = { ...now, mode: "normal", history: [...now.history, "Dani", "Dani"] };
    now = spin({ ...now, mode: "elimination" }, "Cata");
    expect(drawnOrder(now)).toEqual(["Ana", "Benja", "Cata", "Dani"]);
  });

  it("siguen en el historial aunque se borre la lista", () => {
    const now = spin(spin(state("normal", "Ana", "Benja"), "Ana"), "Benja");
    expect(drawnOrder({ ...now, items: [] })).toEqual(["Ana", "Benja"]);
    expect(drawnOrder({ ...now, history: [] })).toEqual([]);
  });
});

describe("modos", () => {
  it("normal: quien sale sigue en la ruleta", () => {
    const before = state("normal", "Ana", "Benja");
    const after = record(before, before.items[0]!);
    expect(names(inWheel(after))).toEqual(["Ana", "Benja"]);
    expect(after.items).toEqual(before.items);
    expect(after.history).toEqual(["Ana"]);
    expect(hasProgress(after)).toBe(false);
  });

  it("eliminación: quien sale deja la ruleta hasta volver a empezar", () => {
    let now = state("elimination", "Ana", "Ana", "Benja");
    // Con nombres repetidos sale solo uno
    now = record(now, now.items[1]!);
    expect(now.items.map((item) => item.out)).toEqual([false, true, false]);
    now = record(now, inWheel(now)[0]!);
    expect(names(inWheel(now))).toEqual(["Benja"]);
    expect(hasProgress(now)).toBe(true);
    now = restart(now);
    expect(inWheel(now)).toHaveLength(3);
    expect(now.history).toEqual(["Ana", "Ana"]);
  });

  it("acumulación: suma un punto por cada vez y nadie sale", () => {
    let now = state("accumulation", "Ana", "Benja");
    for (const i of [1, 0, 1]) now = record(now, now.items[i]!);
    expect(now.items.map((item) => item.wins)).toEqual([1, 2]);
    expect(inWheel(now)).toHaveLength(2);
    expect(restart(now).items.map((item) => item.wins)).toEqual([0, 0]);
  });

  it("cambiar de modo no pierde puntos ni salidas", () => {
    let now = state("elimination", "Ana", "Benja");
    now = record(now, now.items[0]!);
    now = { ...now, mode: "accumulation" };
    expect(inWheel(now)).toHaveLength(2);
    now = restart(record(now, now.items[1]!));
    expect(names(inWheel({ ...now, mode: "elimination" }))).toEqual(["Benja"]);
  });

  it("los pesos cuentan solo si están activados, y las filas en blanco no participan", () => {
    const now = state("normal", "Ana", " ", "Benja");
    now.items[2]!.weight = 5;
    expect(weightsOf(true, inWheel(now))).toEqual([1, 5]);
    expect(weightsOf(false, inWheel(now))).toEqual([1, 1]);
  });

  it("el historial guarda los últimos resultados", () => {
    let now = state("normal", "Ana", "Benja");
    now = record(now, now.items[0]!);
    for (let i = 0; i < MAX_HISTORY; i++) now = record(now, now.items[1]!);
    expect(now.history).toHaveLength(MAX_HISTORY);
    expect(now.history[0]).toBe("Benja");
  });
});

describe("buscar a quien ganó en otra versión de la lista", () => {
  const twins = state("elimination", "Ana", "Ana", "Cata");
  twins.items[1]!.weight = 9;

  it("distingue los nombres repetidos por su peso", () => {
    expect(findSame(twins, { ...newEntry("Ana"), weight: 9 })).toBe(twins.items[1]);
    expect(findSame(twins, newEntry("Ana"))).toBe(twins.items[0]);
  });

  it("no adivina si no se puede saber cuál es", () => {
    expect(findSame(twins, { ...newEntry("Ana"), weight: 5 })).toBeUndefined();
    expect(findSame(twins, newEntry("Benja"))).toBeUndefined();
  });

  it("con un solo nombre igual, sirve aunque le hayan cambiado el peso", () => {
    expect(findSame(twins, { ...newEntry("Cata"), weight: 5 })).toBe(twins.items[2]);
  });
});

describe("estado guardado", () => {
  it("recupera lo que guardó", () => {
    let now: WheelState = { ...state("elimination", "Cata", "Cata", "<b>Benja</b>"), weighted: true };
    now.items[2]!.weight = 3;
    now = record(now, now.items[0]!);
    expect(readState(serializeState(now))).toEqual(now);
    expect(readState(serializeState(state("normal")))).toEqual(state("normal"));
  });

  it("siempre puede leer el estado más grande posible", () => {
    for (const letter of ["😀", '"', "\\", "山"]) {
      const now = biggest(letter.repeat(MAX_LENGTH));
      expect(readState(serializeState(now))).toEqual(now);
    }
  });

  it("lee las listas de la primera versión", () => {
    expect(readState('{"version":1,"names":["Ana","Benja"]}')).toEqual(state("normal", "Ana", "Benja"));
  });

  it("rechaza datos dañados o con otra forma", () => {
    const good = { version: 2, mode: "normal", weighted: false, items: [{ name: "Ana" }] };
    expect(readState(JSON.stringify(good))).not.toBeNull();
    const item = (extra: object) => ({ ...good, items: [{ name: "Ana", ...extra }] });
    const bad = [
      ...["", "{", "null", "[]", '"Ana"', "7", '{"version":1,"names":"Ana"}', '{"version":1,"names":["Ana",7]}'],
      ...[
        { version: 1, names: new Array(MAX_NAMES + 1).fill("a") },
        { ...good, version: 3 },
        { ...good, mode: "otro" },
        { ...good, mode: "constructor" },
        { ...good, weighted: 1 },
        { ...good, items: {} },
        { ...good, items: [null] },
        { ...good, items: ["Ana"] },
        { ...good, items: new Array(MAX_NAMES + 1).fill({ name: "a" }) },
        { ...good, history: [7] },
        { ...good, history: new Array(MAX_HISTORY + 1).fill("a") },
        { ...good, items: [{ name: "a".repeat(200_000) }] },
        item({ name: 7 }),
        ...[0, -1, 1.5, MAX_WEIGHT + 1, "2", null].map((weight) => item({ weight })),
        item({ wins: -1 }),
        item({ out: "sí" }),
      ].map((value) => JSON.stringify(value)),
    ];
    for (const saved of bad) expect(readState(saved), saved.slice(0, 80)).toBeNull();
  });
});

describe("enlace para compartir", () => {
  it("lleva la lista, los pesos y el modo, pero no los resultados", () => {
    let now: WheelState = { ...state("elimination", "Ñandú", "👩‍💻", "a&b=c#d"), weighted: true };
    now.items[1]!.weight = 4;
    const clean = structuredClone(now);
    now = record(now, now.items[0]!);
    const code = encodeLink(now);
    expect(code).toMatch(/^[\w-]+$/);
    expect(decodeLink(code)).toEqual(clean);
  });

  it("no lleva los pesos si están desactivados", () => {
    const now = state("normal", "Ana");
    now.items[0]!.weight = 9;
    expect(decodeLink(encodeLink(now))!.items[0]!.weight).toBe(1);
  });

  it("soporta la lista más grande posible", () => {
    const now = biggest("😀".repeat(MAX_LENGTH));
    expect(decodeLink(encodeLink(now))!.items).toHaveLength(MAX_NAMES);
  });

  it("ignora puntos, salidas e historial que alguien agregue a mano", () => {
    const code = btoa(serializeState(biggest("a")));
    const read = decodeLink(code)!;
    expect(read.history).toEqual([]);
    expect(read.items[0]).toEqual({ name: "a", weight: MAX_WEIGHT, wins: 0, out: false });
  });

  it("no trae pesos ocultos si están desactivados", () => {
    const code = btoa(serializeState({ ...biggest("a"), weighted: false }));
    expect(decodeLink(code)!.items[0]!.weight).toBe(1);
  });

  it("rechaza enlaces cortados, dañados o vacíos", () => {
    const code = encodeLink(state("normal", "Ana", "Benja"));
    for (const bad of ["", "%%%", "ñ", code.slice(0, -5), code.slice(3), btoa("\xff\xfe"), "A".repeat(100_000)]) {
      expect(decodeLink(bad)).toBeNull();
    }
    expect(decodeLink(encodeLink(state("normal")))).toBeNull();
  });
});
