import { describe, expect, it } from "vitest";
import { createDraw, entrants, setResult, type Draw } from "./bracket";
import { standings } from "./standings";

type Played = [a: number, b: number, scoreA: number, scoreB: number];

/** Liga con los resultados dados, sin importar el orden del calendario. */
function league(count: number, played: Played[]): Draw {
  let draw = createDraw(count, { format: "league", pairing: "random", third: false });
  for (const [a, b, scoreA, scoreB] of played) {
    const match = draw.results.findIndex((_, id) => [a, b].every((player) => entrants(draw, id).includes(player)));
    const flip = entrants(draw, match)[0] === b;
    const score: [number, number] = flip ? [scoreB, scoreA] : [scoreA, scoreB];
    draw = setResult(draw, match, { winner: score[0] === score[1] ? null : score[0] > score[1] ? 0 : 1, score });
  }
  return draw;
}
const order = (draw: Draw) => standings(draw).map(({ player, place }) => [player, place]);

describe("tabla de la liga", () => {
  it("suma 3 puntos por ganar y 1 por empatar", () => {
    const table = standings(league(3, [[0, 1, 2, 0], [0, 2, 1, 1]]));
    expect(table[0]).toEqual({ player: 0, place: 1, played: 2, won: 1, tied: 1, lost: 0, difference: 2, points: 4 });
    expect(table[1]).toEqual({ player: 2, place: 2, played: 1, won: 0, tied: 1, lost: 0, difference: 0, points: 1 });
    expect(table[2]).toEqual({ player: 1, place: 3, played: 1, won: 0, tied: 0, lost: 1, difference: -2, points: 0 });
  });

  it("sin partidos, comparten el primer lugar en el orden de la lista", () => {
    expect(order(league(3, []))).toEqual([[0, 1], [1, 1], [2, 1]]);
  });

  it("si empatan en puntos, primero va quien ganó el partido entre ellos", () => {
    // 1 y 0 suman 6; 0 tiene mejor diferencia, pero perdió con 1
    const draw = league(4, [[0, 1, 0, 1], [0, 2, 9, 0], [0, 3, 9, 0], [1, 2, 1, 0], [1, 3, 0, 1], [2, 3, 1, 0]]);
    expect(order(draw)).toEqual([[1, 1], [0, 2], [2, 3], [3, 4]]);
  });

  it("si siguen iguales, decide la diferencia de marcador", () => {
    // Cada uno le ganó a uno de los otros
    const draw = league(3, [[0, 1, 1, 0], [1, 2, 5, 0], [2, 0, 2, 0]]);
    expect(order(draw)).toEqual([[1, 1], [0, 2], [2, 3]]);
  });

  it("si nada los separa, comparten el lugar y el siguiente se salta", () => {
    const draw = league(4, [[0, 1, 1, 1], [0, 2, 2, 0], [1, 2, 2, 0], [0, 3, 1, 0], [1, 3, 1, 0], [2, 3, 1, 0]]);
    expect(order(draw)).toEqual([[0, 1], [1, 1], [2, 3], [3, 4]]);
  });

  it("al corregir un resultado, la tabla cambia", () => {
    const draw = league(2, [[0, 1, 2, 1]]);
    expect(order(draw)).toEqual([[0, 1], [1, 2]]);
    expect(order(setResult(draw, 0, { winner: entrants(draw, 0)[0] === 1 ? 0 : 1, score: null }))).toEqual([[1, 1], [0, 2]]);
    expect(order(setResult(draw, 0, null))).toEqual([[0, 1], [1, 1]]);
  });
});
