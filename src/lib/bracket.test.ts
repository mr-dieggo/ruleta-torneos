import { describe, expect, it } from "vitest";
import {
  currentRound,
  nextRound,
  bracketSize,
  createDraw,
  decodeLink,
  decodeNew,
  dependents,
  encodeLink,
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
  extraMatch,
  isEmpty,
  type Draw,
  type Format,
  type Pairing,
  type Side,
  type Tournament,
} from "./bracket";
import { encodeNames, toCode } from "./link";
import { randomInt } from "./random";

const sizes = Array.from({ length: MAX_PLAYERS - 1 }, (_, i) => i + 2);

const single = (count: number, pairing: Pairing, third: boolean) => createDraw(count, { format: "single", pairing, third });
const make = (format: Format, count: number, pairing: Pairing = "seeds") => createDraw(count, { format, pairing, third: false });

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
      const draw = single(count, pairing, true);
      const size = bracketSize(count);
      expect(draw.slots).toHaveLength(size);
      expect(draw.slots.filter((slot) => slot !== null).sort((a, b) => a - b)).toEqual(
        Array.from({ length: count }, (_, i) => i),
      );
      // Un pase libre siempre tiene a alguien que lo aprovecha
      for (const match of rounds(draw)[0]!.matches) expect(entrants(draw, match)[0]).not.toBeNull();
      expect(rounds(draw).flatMap(({ matches }) => matches)).toEqual(Array.from({ length: size - 1 }, (_, i) => i));
      // Cada partido deja a uno fuera: se juegan tantos como participantes menos uno
      expect(pending(draw)).toBe(count - 1 + (count >= 4 ? 1 : 0));
    }
  });

  it("cabezas de serie: los mejores tienen el pase libre y llegan lo más lejos posible", () => {
    expect(single(8, "seeds", false).slots).toEqual([0, 7, 3, 4, 1, 6, 2, 5]);
    expect(single(6, "seeds", false).slots).toEqual([0, null, 3, 4, 1, null, 2, 5]);
    for (const count of sizes) {
      const draw = playAll(single(count, "seeds", true));
      expect(podium(draw)).toEqual([0, 1, count >= 4 ? 2 : null]);
    }
  });

  it("en orden: los cruces siguen la lista de arriba abajo", () => {
    expect(single(4, "list", false).slots).toEqual([0, 1, 2, 3]);
    expect(single(5, "list", false).slots).toEqual([0, null, 1, 2, 3, null, 4, null]);
  });

  it("al azar: usa el sorteo, y el pase libre le puede tocar a cualquiera", () => {
    const lucky = new Set<number | null>();
    for (let i = 0; i < 200; i++) lucky.add(single(3, "random", false).slots[0]!);
    expect([...lucky].sort()).toEqual([0, 1, 2]);
  });
});

describe("jugar", () => {
  it.each(sizes)("con %i participantes, termina con un ganador y sin partidos pendientes", (count) => {
    // Gana siempre quien está después en la lista: el recorrido contrario al de los favoritos
    const draw = playAll(single(count, "random", true), (a, b) => (a > b ? 0 : 1));
    expect(pending(draw)).toBe(0);
    expect(podium(draw)[0]).toBe(count - 1);
    expect(new Set(podium(draw)).size).toBe(3);
    // Nadie sigue jugando después de perder, salvo por el tercer lugar
    const lost = new Set<number>();
    for (const match of rounds(draw).flatMap(({ matches }) => matches)) {
      if (isBye(draw, match)) continue;
      const pair = entrants(draw, match) as [number, number];
      expect(pair.some((player) => lost.has(player))).toBe(false);
      lost.add(pair[1 - draw.results[match]!.winner!]!);
    }
    expect(lost.size).toBe(count - 1);
  });

  it("no anota un partido sin rivales definidos ni un pase libre", () => {
    const draw = single(3, "list", false);
    expect(isPlayable(draw, 0)).toBe(false);
    expect(setResult(draw, 0, { winner: 0, score: null })).toBe(draw);
    expect(setResult(draw, 2, { winner: 0, score: null })).toBe(draw);
    expect(entrants(draw, 2)).toEqual([0, null]);
  });

  it("el tercer lugar lo juegan quienes pierden las semifinales", () => {
    let draw = single(4, "list", true);
    expect(thirdMatch(draw)).toBe(3);
    draw = setResult(draw, 0, { winner: 1, score: [0, 2] });
    draw = setResult(draw, 1, { winner: 0, score: null });
    expect(entrants(draw, 2)).toEqual([1, 2]);
    expect(entrants(draw, 3)).toEqual([0, 3]);
    draw = setResult(draw, 3, { winner: 1, score: null });
    expect(podium(draw)).toEqual([null, null, 3]);
    expect(thirdMatch(single(3, "list", true))).toBeNull();
  });
});

describe("corregir un resultado", () => {
  const played = playAll(single(8, "list", true));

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
    const draw = playAll(single(count, "seeds", true));
    const players = Array.from({ length: count }, (_, i) => `P${i}`);
    for (const [match, result] of draw.results.entries()) {
      if (!result) continue;
      const cleared = dependents(draw, match).length;
      const fixed = setResult(draw, match, { winner: result.winner === 0 ? 1 : 0, score: null });
      expect(pending(fixed)).toBe(cleared);
      // Al leerla se comprueba que cada resultado tenga a sus dos rivales
      const saved = readTournament(serializeTournament({ format: "single", players, pairing: "seeds", third: true, draw: fixed }));
      expect(saved?.draw).toEqual(fixed);
      expect(pending(playAll(fixed))).toBe(0);
    }
  });
});

describe("guardar y leer", () => {
  const base: Tournament = { format: "single", players: ["Ana", "Benja", "Cata", "Dani"], pairing: "list", third: true, draw: null };
  const playing = { ...base, draw: setResult(single(4, "list", true), 0, { winner: 0, score: [2, 1] }) };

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
      { format: "swiss" },
      { format: "double" },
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
      // Un empate solo vale en la liga
      { results: [[null], null, null, null] },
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
    const three = { ...base, players: ["Ana", "Benja", "Cata"], third: false, draw: single(3, "list", false) };
    const text = serializeTournament(three);
    expect(readTournament(text)).toEqual(three);
    expect(readTournament(text.replace("[0,null,1,2]", "[null,0,1,2]"))).toBeNull();
    expect(readTournament(text.replace('"results":[null', '"results":[[0]'))).toBeNull();
  });
});

describe("doble eliminación", () => {
  it.each(sizes)("con %i participantes, nadie queda fuera antes de perder dos veces", (count) => {
    const picks: ((a: number, b: number) => Side)[] = [
      (a, b) => (a < b ? 0 : 1),
      (a, b) => (a > b ? 0 : 1),
      () => randomInt(2) as Side,
      () => randomInt(2) as Side,
    ];
    for (const pick of picks) {
      let draw = playAll(make("double", count, "random"), pick);
      // El segundo partido de la gran final aparece recién cuando se juega el primero
      draw = playAll(draw, pick);
      expect(pending(draw)).toBe(0);
      const losses = Array.from({ length: count }, () => 0);
      let played = 0;
      for (const [match, result] of draw.results.entries()) {
        if (!result) continue;
        const pair = entrants(draw, match) as [number, number];
        expect(pair[0]).not.toBe(pair[1]);
        // Quien ya perdió dos veces no vuelve a jugar
        for (const player of pair) expect(losses[player]).toBeLessThan(2);
        losses[pair[1 - result.winner!]!]!++;
        played++;
      }
      const [first, second, third] = podium(draw);
      expect(losses.map((lost, player) => (player === first ? 2 : lost))).toEqual(losses.map(() => 2));
      expect(losses[first!]).toBe(extraMatch(draw) === null ? 0 : 1);
      expect(played).toBe(count * 2 - (extraMatch(draw) === null ? 2 : 1));
      expect(new Set([first, second, third]).size).toBe(3);
      expect(third === null).toBe(count === 2);
    }
  });

  it.each(sizes)("con %i participantes, los partidos en blanco no se juegan ni se muestran como ronda", (count) => {
    const draw = make("double", count);
    expect(pending(draw)).toBe(count * 2 - 2);
    for (const { matches } of rounds(draw)) {
      expect(matches.some((match) => !isBye(draw, match))).toBe(true);
      // La interfaz dibuja todos los partidos de cada ronda
      expect(matches.some((match) => isEmpty(draw, match))).toBe(false);
    }
    expect(rounds(draw).at(-1)!.part).toBe("final");
    for (const [match] of draw.results.entries()) if (isEmpty(draw, match) || isBye(draw, match)) expect(isPlayable(draw, match)).toBe(false);
  });

  it("quien pierde baja a la llave de perdedores, sin repetir rival al llegar", () => {
    const draw = playAll(make("double", 8, "list"));
    expect(rounds(draw).map(({ part, matches }) => [part, matches])).toEqual([
      ["main", [0, 1, 2, 3]],
      ["main", [4, 5]],
      ["main", [6]],
      ["losers", [7, 8]],
      ["losers", [9, 10]],
      ["losers", [11]],
      ["losers", [12]],
      ["final", [13]],
    ]);
    expect(entrants(draw, 7)).toEqual([1, 3]);
    expect(entrants(draw, 8)).toEqual([5, 7]);
    // Quien perdió la semifinal de arriba juega con quien viene de abajo
    expect(entrants(draw, 9)).toEqual([1, 6]);
    expect(entrants(draw, 10)).toEqual([5, 2]);
    expect(podium(draw)).toEqual([0, 1, 4]);
  });

  it("si la gran final la gana quien viene de perdedores, se juega otro partido", () => {
    let draw = playAll(make("double", 4));
    const [, final, extra] = [draw.results.length - 3, draw.results.length - 2, draw.results.length - 1];
    expect(podium(draw).slice(0, 2)).toEqual([0, 1]);
    expect(extraMatch(draw)).toBeNull();
    expect(isPlayable(draw, extra!)).toBe(false);

    draw = setResult(draw, final!, { winner: 1, score: null });
    expect(extraMatch(draw)).toBe(extra);
    expect(entrants(draw, extra!)).toEqual([0, 1]);
    expect(podium(draw).slice(0, 2)).toEqual([null, null]);
    expect(pending(draw)).toBe(1);

    draw = setResult(draw, extra!, { winner: 0, score: [2, 1] });
    expect(podium(draw).slice(0, 2)).toEqual([0, 1]);
    expect(dependents(draw, final!)).toEqual([extra]);
    draw = setResult(draw, final!, { winner: 0, score: null });
    expect(draw.results[extra!]).toBeNull();
    expect(podium(draw).slice(0, 2)).toEqual([0, 1]);
  });

  it.each(sizes)("con %i participantes, corregir cualquier partido deja una llave que se puede leer", (count) => {
    const upset = (a: number, b: number): Side => (a > b ? 0 : 1);
    const draw = playAll(playAll(make("double", count), upset), upset);
    const players = Array.from({ length: count }, (_, i) => `P${i}`);
    for (const [match, result] of draw.results.entries()) {
      if (!result) continue;
      const expected = dependents(draw, match);
      const fixed = setResult(draw, match, { winner: result.winner === 0 ? 1 : 0, score: null });
      const cleared = [...draw.results.keys()].filter((id) => draw.results[id] && !fixed.results[id]);
      expect(cleared).toEqual(expected);
      const saved = readTournament(serializeTournament({ format: "double", players, pairing: "seeds", third: false, draw: fixed }));
      expect(saved?.draw).toEqual(fixed);
    }
  });
});

describe("liga", () => {
  it.each(sizes)("con %i participantes, cada par juega una vez y nadie juega dos veces en una ronda", (count) => {
    const draw = make("league", count, "random");
    const all = rounds(draw);
    expect(all).toHaveLength(count % 2 ? count : count - 1);
    const met = new Set<string>();
    for (const { matches } of all) {
      const players = matches.flatMap((match) => entrants(draw, match));
      expect(matches).toHaveLength(Math.floor(count / 2));
      expect(new Set(players).size).toBe(players.length);
      for (const match of matches) met.add([...entrants(draw, match)].sort((a, b) => a! - b!).join());
    }
    expect(met.size).toBe((count * (count - 1)) / 2);
    expect(pending(draw)).toBe(met.size);
  });

  it("en orden: la primera ronda sigue la lista de a dos", () => {
    const first = (count: number) => {
      const draw = make("league", count, "list");
      return rounds(draw)[0]!.matches.map((match) => entrants(draw, match));
    };
    expect(first(6)).toEqual([[0, 1], [2, 3], [4, 5]]);
    expect(first(5)).toEqual([[0, 1], [2, 3]]);
  });

  it("corregir un partido no borra ningún otro, y se guardan los empates", () => {
    const played = playAll(make("league", 5, "list"));
    expect(dependents(played, 0)).toEqual([]);
    const draw = setResult(played, 0, { winner: null, score: [2, 2] });
    expect(pending(draw)).toBe(0);
    const saved: Tournament = { format: "league", players: ["A", "B", "C", "D", "E"], pairing: "list", third: false, draw };
    const text = serializeTournament(saved);
    expect(readTournament(text)).toEqual(saved);
    expect(readTournament(text.replace("[null,2,2]", "[null]"))?.draw?.results[0]).toEqual({ winner: null, score: null });
    // Un empate con marcadores distintos no existe, y en la liga no hay lugares vacíos
    expect(readTournament(text.replace("[null,2,2]", "[null,2,1]"))).toBeNull();
    expect(readTournament(text.replace("[0,1,2,3,4]", "[0,1,2,3,null]"))).toBeNull();
    expect(readTournament(text.replace("[0,1,2,3,4]", "[0,1,2,3,3]"))).toBeNull();
  });

  it("la liga más grande cabe en lo que se puede guardar", () => {
    const players = Array.from({ length: MAX_PLAYERS }, () => "ñ".repeat(60));
    const empty = make("league", MAX_PLAYERS, "random");
    const draw: Draw = { ...empty, results: empty.results.map(() => ({ winner: null, score: [999, 999] })) };
    const saved: Tournament = { format: "league", players, pairing: "random", third: false, draw };
    expect(readTournament(serializeTournament(saved))).toEqual(saved);
  });
});

describe("compartir", () => {
  it.each(["single", "double", "league"] as const)("un torneo %s llega igual, con sus resultados", (format) => {
    const draw = playAll(make(format, 5));
    const shared: Tournament = { format, players: ["Ñandú", "José", "山田", "👩‍👩‍👧", "Ana"], pairing: "seeds", third: false, draw };
    expect(decodeLink(encodeLink(shared))).toEqual(shared);
    expect(decodeLink(encodeLink({ ...shared, draw: null }))).toEqual({ ...shared, draw: null });
  });

  it("el torneo más grande cabe en un enlace", () => {
    const players = Array.from({ length: MAX_PLAYERS }, () => "😀".repeat(60));
    const empty = make("league", MAX_PLAYERS, "random");
    const draw: Draw = { ...empty, results: empty.results.map(() => ({ winner: null, score: [999, 999] })) };
    const shared: Tournament = { format: "league", players, pairing: "random", third: false, draw };
    expect(decodeLink(encodeLink(shared))).toEqual(shared);
  });

  it("rechaza un enlace cortado, dañado o sin participantes", () => {
    const shared: Tournament = { format: "single", players: ["Ana", "Benja"], pairing: "list", third: false, draw: null };
    const code = encodeLink(shared);
    for (const bad of ["", "%%%", code.slice(0, -9), toCode("{}"), toCode("null"), encodeLink({ ...shared, players: [] })]) {
      expect(decodeLink(bad)).toBeNull();
    }
  });

  it("los nombres de la ruleta arman un torneo por empezar, en ese orden y con tope", () => {
    expect(decodeNew(encodeNames(["Cata", "Ana"]))).toEqual({
      format: "single",
      players: ["Cata", "Ana"],
      pairing: "list",
      third: false,
      draw: null,
    });
    expect(decodeNew(encodeNames(Array.from({ length: 100 }, (_, i) => `N${i}`)))!.players).toHaveLength(MAX_PLAYERS);
    for (const bad of ["", "%%%", encodeNames(["", " "])]) expect(decodeNew(bad)).toBeNull();
  });
});

describe("la ronda que sigue", () => {
  const win = { winner: 0 as const, score: null };

  it("no lleva al tercer lugar ni al segundo partido de la gran final: van bajo la final", () => {
    let draw = single(4, "list", true);
    for (const { matches } of rounds(draw)) for (const match of matches) draw = setResult(draw, match, win);
    expect([pending(draw), nextRound(draw, 0), nextRound(draw, 1)]).toEqual([1, null, null]);

    draw = make("double", 4);
    const last = rounds(draw).length - 1;
    for (const { matches } of rounds(draw).slice(0, -1)) for (const match of matches) draw = setResult(draw, match, win);
    draw = setResult(draw, rounds(draw)[last]!.matches[0]!, { winner: 1, score: null });
    expect([pending(draw), nextRound(draw, last - 1), nextRound(draw, last)]).toEqual([1, null, null]);
  });

  it("no hay hasta anotar todo lo que se puede jugar en la que está a la vista", () => {
    let draw = single(4, "list", false);
    expect(nextRound(draw, 0)).toBeNull();
    const [first, second] = rounds(draw)[0]!.matches;
    draw = setResult(draw, first!, win);
    expect(nextRound(draw, 0)).toBeNull();
    draw = setResult(draw, second!, win);
    expect(nextRound(draw, 0)).toBe(1);
    // En la final todavía no se anota nada
    expect(nextRound(draw, 1)).toBeNull();
    draw = setResult(draw, rounds(draw)[1]!.matches[0]!, win);
    expect([nextRound(draw, 0), nextRound(draw, 1)]).toEqual([null, null]);
  });

  it.each(["single", "double", "league"] as const)("siguiéndola se juega entero un torneo %s", (format) => {
    for (const count of [2, 3, 5, 6, 8, 13]) {
      let draw = make(format, count);
      let round = currentRound(draw);
      for (let steps = 0; ; steps++) {
        expect(steps).toBeLessThan(rounds(draw).length * 2);
        for (const match of rounds(draw)[round]!.matches) {
          if (isPlayable(draw, match) && !draw.results[match]) draw = setResult(draw, match, win);
        }
        const next = nextRound(draw, round);
        if (next === null) break;
        round = next;
      }
      expect(pending(draw)).toBe(0);
    }
  });
});
