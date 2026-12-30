import { describe, expect, it } from "vitest";
import { randomInt, shuffle } from "./random";

/** Entrega los valores dados, en orden. */
function fixed(...values: number[]) {
  return (target: Uint32Array) => {
    if (values.length === 0) throw new Error("se pidieron valores de más");
    target[0] = values.shift()!;
  };
}

describe("randomInt", () => {
  it("descarta los valores que darían ventaja a los primeros", () => {
    // 2^32 % 3 = 1, así que el último valor posible sobra
    expect(randomInt(3, fixed(2 ** 32 - 1, 5))).toBe(2);
    expect(randomInt(3, fixed(2 ** 32 - 2))).toBe(2);
  });

  it("reparte por igual", () => {
    const max = 7;
    const draws = 70_000;
    const counts = new Array<number>(max).fill(0);
    for (let i = 0; i < draws; i++) counts[randomInt(max)]!++;
    const expected = draws / max;
    const chi2 = counts.reduce((sum, n) => sum + (n - expected) ** 2 / expected, 0);
    // Con 6 grados de libertad, superar 45 por azar ocurre menos de 1 vez en 10 millones
    expect(chi2).toBeLessThan(45);
  });

  it("rechaza rangos sin sentido", () => {
    for (const max of [0, -1, 1.5, NaN, 2 ** 32 + 1]) expect(() => randomInt(max)).toThrow(RangeError);
    expect(randomInt(1)).toBe(0);
  });
});

describe("shuffle", () => {
  it("conserva los elementos y no toca la lista original", () => {
    const list = ["a", "b", "b", "c"];
    expect(shuffle(list).sort()).toEqual(["a", "b", "b", "c"]);
    expect(list).toEqual(["a", "b", "b", "c"]);
  });

  it("puede dar todos los órdenes, uno por cada combinación de sorteos", () => {
    const orders = new Set<string>();
    for (const i of [0, 1, 2]) for (const j of [0, 1]) orders.add(shuffle(["a", "b", "c"], fixed(i, j)).join(""));
    expect(orders.size).toBe(6);
  });
});
