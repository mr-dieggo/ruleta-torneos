import { describe, expect, it } from "vitest";
import {
  bracketSize,
  createDraw,
  dependents,
  entrants,
  isBye,
  isPlayable,
  MAX_PLAYERS,
  PAIRINGS,
  pending,
  podium,
  readTournament,
  rounds,
  serializeTournament,
  setResult,
  thirdMatch,
  type Draw,
  type Side,
  type Tournament,
} from "./bracket";

const sizes = Array.from({ length: MAX_PLAYERS - 1 }, (_, i) => i + 2);

/** Juega todo lo que falte. Por defecto gana quien está antes en la lista. */
function playAll(draw: Draw, pick: (a: number, b: number) => Side = (a, b) => (a < b ? 0 : 1)): Draw {
  return draw.results.reduce((now, result, match) => {
    const [a, b] = entrants(now, match);
    if (result || a === null || b === null) return now;
    return setResult(now, match, { winner: pick(a, b), score: null });
  }, draw);
}

describe("armar la llave", () => {
  it.each(sizes)("con %i participantes, entran todos una vez y nadie queda sin rival dos veces", (count) => {
    for (const pairing of PAIRINGS) {
      const draw = createDraw(count, pairing, true);
      const size = bracketSize(count);
      expect(draw.slots).toHaveLength(size);
      expect(draw.slots.filter((slot) => slot !== null).sort((a, b) => a - b)).toEqual(
        Array.from({ length: count }, (_, i) => i),
      );
      // Un pase libre siempre tiene a alguien que lo aprovecha
      for (const match of rounds(draw)[0]!) expect(entrants(draw, match)[0]).not.toBeNull();
      expect(rounds(draw).flat()).toEqual(Array.from({ length: size - 1 }, (_, i) => i));
      // Cada partido deja a uno fuera: se juegan tantos como participantes menos uno
      expect(pending(draw)).toBe(count - 1 + (count >= 4 ? 1 : 0));
    }
  });

  it("cabezas de serie: los mejores tienen el pase libre y llegan lo más lejos posible", () => {
    expect(createDraw(8, "seeds", false).slots).toEqual([0, 7, 3, 4, 1, 6, 2, 5]);
    expect(createDraw(6, "seeds", false).slots).toEqual([0, null, 3, 4, 1, null, 2, 5]);
    for (const count of sizes) {
      const draw = playAll(createDraw(count, "seeds", true));
      expect(podium(draw)).toEqual([0, 1, count >= 4 ? 2 : null]);
    }
  });

  it("en orden: los cruces siguen la lista de arriba abajo", () => {
    expect(createDraw(4, "list", false).slots).toEqual([0, 1, 2, 3]);
    expect(createDraw(5, "list", false).slots).toEqual([0, null, 1, 2, 3, null, 4, null]);
  });

  it("al azar: usa el sorteo, y el pase libre le puede tocar a cualquiera", () => {
    const lucky = new Set<number | null>();
    for (let i = 0; i < 200; i++) lucky.add(createDraw(3, "random", false).slots[0]!);
    expect([...lucky].sort()).toEqual([0, 1, 2]);
  });
});

describe("jugar", () => {
  it.each(sizes)("con %i participantes, termina con un ganador y sin partidos pendientes", (count) => {
    // Gana siempre quien está después en la lista: el recorrido contrario al de los favoritos
    const draw = playAll(createDraw(count, "random", true), (a, b) => (a > b ? 0 : 1));
    expect(pending(draw)).toBe(0);
    expect(podium(draw)[0]).toBe(count - 1);
    expect(new Set(podium(draw)).size).toBe(3);
    // Nadie sigue jugando después de perder, salvo por el tercer lugar
    const lost = new Set<number>();
    for (const match of rounds(draw).flat()) {
      if (isBye(draw, match)) continue;
      const pair = entrants(draw, match) as [number, number];
      expect(pair.some((player) => lost.has(player))).toBe(false);
      lost.add(pair[1 - draw.results[match]!.winner]!);
    }
    expect(lost.size).toBe(count - 1);
  });

  it("no anota un partido sin rivales definidos ni un pase libre", () => {
    const draw = createDraw(3, "list", false);
    expect(isPlayable(draw, 0)).toBe(false);
    expect(setResult(draw, 0, { winner: 0, score: null })).toBe(draw);
    expect(setResult(draw, 2, { winner: 0, score: null })).toBe(draw);
    expect(entrants(draw, 2)).toEqual([0, null]);
  });

  it("el tercer lugar lo juegan quienes pierden las semifinales", () => {
    let draw = createDraw(4, "list", true);
    expect(thirdMatch(draw)).toBe(3);
    draw = setResult(draw, 0, { winner: 1, score: [0, 2] });
    draw = setResult(draw, 1, { winner: 0, score: null });
    expect(entrants(draw, 2)).toEqual([1, 2]);
    expect(entrants(draw, 3)).toEqual([0, 3]);
    draw = setResult(draw, 3, { winner: 1, score: null });
    expect(podium(draw)).toEqual([null, null, 3]);
    expect(thirdMatch(createDraw(3, "list", true))).toBeNull();
  });
});

describe("corregir un resultado", () => {
  const played = playAll(createDraw(8, "list", true));

  it("si cambia quién gana, borra solo lo que dependía de ese partido", () => {
    expect(dependents(played, 0)).toEqual([4, 6, 7]);
    const fixed = setResult(played, 0, { winner: 1, score: [1, 3] });
    expect(entrants(fixed, 4)).toEqual([1, 2]);
    expect(fixed.results.map((result) => result !== null)).toEqual([true, true, true, true, false, true, false, false]);
    // La otra semifinal sigue jugada, así que su ganador espera en la final
    expect(entrants(fixed, 6)).toEqual([null, 4]);
    expect(played.results.every(Boolean)).toBe(true);
  });

  it("si solo cambia el marcador, no se borra nada", () => {
    const fixed = setResult(played, 0, { winner: 0, score: [5, 2] });
    expect(fixed.results.every(Boolean)).toBe(true);
    expect(fixed.results[0]).toEqual({ winner: 0, score: [5, 2] });
  });

  it("borrar un resultado también borra los que dependían de él", () => {
    const fixed = setResult(played, 5, null);
    expect(fixed.results.map((result) => result !== null)).toEqual([true, true, true, true, true, false, false, false]);
    expect(dependents(played, 6)).toEqual([]);
    expect(dependents(played, 7)).toEqual([]);
  });

  it.each(sizes)("con %i participantes, corregir cualquier partido deja una llave válida", (count) => {
    const draw = playAll(createDraw(count, "seeds", true));
    const players = Array.from({ length: count }, (_, i) => `P${i}`);
    for (const [match, result] of draw.results.entries()) {
      if (!result) continue;
      const cleared = dependents(draw, match).length;
      const fixed = setResult(draw, match, { winner: result.winner === 0 ? 1 : 0, score: null });
      expect(pending(fixed)).toBe(cleared);
      // Al leerla se comprueba que cada resultado tenga a sus dos rivales
      const saved = readTournament(serializeTournament({ players, pairing: "seeds", third: true, draw: fixed }));
      expect(saved?.draw).toEqual(fixed);
      expect(pending(playAll(fixed))).toBe(0);
    }
  });
});

describe("guardar y leer", () => {
  const base: Tournament = { players: ["Ana", "Benja", "Cata", "Dani"], pairing: "list", third: true, draw: null };
  const playing = { ...base, draw: setResult(createDraw(4, "list", true), 0, { winner: 0, score: [2, 1] }) };

  it("conserva la lista y la llave", () => {
    expect(readTournament(serializeTournament(base))).toEqual(base);
    expect(readTournament(serializeTournament(playing))).toEqual(playing);
  });

  it("mientras se anota, quita los nombres vacíos", () => {
    expect(readTournament(serializeTournament({ ...base, players: ["Ana", "  ", "Benja"] }))?.players).toEqual(["Ana", "Benja"]);
  });

  it("rechaza lo dañado o alterado", () => {
    const good = JSON.parse(serializeTournament(playing)) as Record<string, unknown>;
    const bad: Record<string, unknown>[] = [
      { version: 2 },
      { format: "league" },
      { pairing: "otro" },
      { third: 1 },
      { players: "Ana" },
      { players: ["Ana", "Benja", "Cata", 4] },
      { players: ["Ana", "Benja", "Cata", " "] },
      { players: Array.from({ length: MAX_PLAYERS + 1 }, () => "Ana") },
      { slots: undefined },
      { slots: [0, 1, 2] },
      { slots: [0, 1, 2, 2] },
      { slots: [0, 1, 2, 4] },
      { slots: [0, 1, 2, null] },
      { slots: [0, 1, 2, "3"] },
      { results: undefined },
      { results: [null, null] },
      { results: [[2], null, null, null] },
      { results: [[0, 1], null, null, null] },
      { results: [[0, -1, 2], null, null, null] },
      { results: [[0, 1.5, 2], null, null, null] },
      { results: [[0, 1000, 2], null, null, null] },
      // Una final sin semifinales
      { results: [[0], null, [0], null] },
    ];
    for (const change of bad) expect(readTournament(JSON.stringify({ ...good, ...change })), JSON.stringify(change)).toBeNull();
    for (const text of ["", "null", "[]", "{", "x".repeat(100_001)]) expect(readTournament(text)).toBeNull();
  });

  it("rechaza un pase libre mal puesto", () => {
    const three = { ...base, players: ["Ana", "Benja", "Cata"], third: false, draw: createDraw(3, "list", false) };
    const text = serializeTournament(three);
    expect(readTournament(text)).toEqual(three);
    expect(readTournament(text.replace("[0,null,1,2]", "[null,0,1,2]"))).toBeNull();
    expect(readTournament(text.replace('"results":[null', '"results":[[0]'))).toBeNull();
  });
});
