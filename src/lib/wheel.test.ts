import { describe, expect, it } from "vitest";
import { labelTurn, pointAt, sectorPath, sectors } from "./wheel";

describe("sectors", () => {
  it("cubre la vuelta completa sin huecos ni solapes", () => {
    const list = sectors([1, 3, 1, 2]);
    expect(list[0]!.start).toBe(0);
    expect(list.at(-1)!.end).toBe(360);
    for (let i = 1; i < list.length; i++) expect(list[i]!.start).toBe(list[i - 1]!.end);
  });

  it("da a cada opción un tamaño proporcional a su peso", () => {
    const [a, b] = sectors([1, 3]);
    expect(a!.end - a!.start).toBe(90);
    expect(b!.end - b!.start).toBe(270);
    expect(b!.mid).toBe(225);
  });
});

describe("dibujo", () => {
  it("ubica 0 arriba y 90 a la derecha", () => {
    expect(pointAt(0, 10)).toEqual({ x: 0, y: -10 });
    expect(pointAt(90, 10)).toEqual({ x: 10, y: 0 });
  });

  it("usa el arco largo solo si el sector pasa de media vuelta", () => {
    const [small, large] = sectors([1, 3]);
    expect(sectorPath(small!, 10)).toContain("0 0 1");
    expect(sectorPath(large!, 10)).toContain("0 1 1");
  });

  it("dibuja el círculo entero con una sola opción", () => {
    const [only] = sectors([5]);
    expect(sectorPath(only!, 10).match(/A/g)).toHaveLength(2);
  });

  it("mantiene los nombres legibles en las dos mitades y con la ruleta girada", () => {
    for (const turn of [0, -22.5, 200]) {
      for (let mid = 5; mid < 360; mid += 10) {
        const seen = (((labelTurn(mid, turn) + turn) % 360) + 360) % 360;
        expect(seen <= 90 || seen >= 270).toBe(true);
      }
    }
  });
});
