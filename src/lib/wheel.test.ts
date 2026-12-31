import { describe, expect, it } from "vitest";
import {
  hurryCurve,
  hurryFrom,
  labelSize,
  labelTurn,
  labelWidth,
  landingTurn,
  pointAt,
  POINTER,
  pointerTilt,
  sectorAt,
  sectorPath,
  sectors,
  spinCurve,
  tickTimes,
  timeAt,
} from "./wheel";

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

describe("giro", () => {
  it("se detiene siempre en el sector sorteado, desde cualquier posición", () => {
    for (const count of [1, 2, 3, 7, 60, 100]) {
      const list = sectors(new Array<number>(count).fill(1));
      let turn = 0;
      for (let winner = 0; winner < count; winner++) {
        for (const within of [0, 0.37, 1]) {
          const next = landingTurn(list[winner]!, turn, 5, within);
          expect(sectorAt(list, next)).toBe(winner);
          expect(next - turn).toBeGreaterThanOrEqual(5 * 360);
          expect(next - turn).toBeLessThan(6 * 360);
          turn = next;
        }
      }
    }
  });

  it("también acierta con sectores de distinto tamaño", () => {
    const list = sectors([1, 9, 0.5, 4]);
    list.forEach((sector, i) => expect(sectorAt(list, landingTurn(sector, 1234.5, 5, 0.99))).toBe(i));
  });

  it("sin girar, la flecha marca el sector que está a la derecha", () => {
    const list = sectors([1, 1, 1, 1]);
    expect(list[sectorAt(list, 0)]!.start).toBe(POINTER);
  });
});

describe("tamaño de los nombres", () => {
  it("achica la letra con más nombres o nombres más largos, sin pasarse del radio", () => {
    const [few] = sectors([1, 1, 1]);
    const [many] = sectors(new Array<number>(100).fill(1));
    expect(labelSize(few!, 2, 300)).toBe(48);
    expect(labelSize(many!, 2, 300)).toBeLessThan(labelSize(few!, 2, 300));
    expect(labelSize(few!, 10, 300) * 10).toBeLessThanOrEqual(300 * 0.74 + 0.1);
  });

  it("cuenta como más anchos los emojis, otros alfabetos y las letras anchas", () => {
    expect(labelWidth("iiii")).toBeLessThan(labelWidth("WWWW"));
    expect(labelWidth("WWWW")).toBeLessThan(labelWidth("山田太郎"));
    expect(labelWidth("山田太郎")).toBeLessThan(labelWidth("🎲🎲🎲🎲"));
  });
});

describe("movimiento del giro", () => {
  it.each([
    ["al girar", spinCurve],
    ["al apurarlo", hurryCurve],
  ])("parte en 0, termina en 1 y nunca retrocede %s", (_, curve) => {
    const steps = Array.from({ length: 1001 }, (_, i) => curve(i / 1000));
    expect(steps[0]).toBeCloseTo(0, 6);
    expect(steps[1000]).toBeCloseTo(1, 6);
    for (let i = 1; i < steps.length; i++) {
      expect(steps[i]!).toBeGreaterThanOrEqual(steps[i - 1]!);
      // Sin saltos entre los tramos
      expect(steps[i]! - steps[i - 1]!).toBeLessThan(0.004);
    }
    for (const progress of [0.1, 0.5, 0.99]) expect(curve(timeAt(curve, progress))).toBeCloseTo(progress, 4);
  });

  it("con ocho nombres, cruza dos o tres líneas en el último segundo y medio", () => {
    const list = sectors(new Array<number>(8).fill(1));
    list.forEach((sector) => {
      for (const within of [0, 0.5, 1]) {
        const last = tickTimes(list, 0, landingTurn(sector, 0, 5, within), 4500).filter((time) => time > 3000);
        expect(last.length).toBeGreaterThanOrEqual(2);
        expect(last.length).toBeLessThanOrEqual(3);
      }
    });
  });

  it("al apurarlo sigue desde donde se ve y termina en el mismo lugar, sin vueltas de más", () => {
    for (let current = 0; current < 2000; current += 7) {
      const from = hurryFrom(current, 2000);
      expect((from - current) % 360).toBeCloseTo(0, 6);
      expect(from).toBeGreaterThanOrEqual(current);
      expect(2000 - from).toBeGreaterThan(0);
      expect(2000 - from).toBeLessThan(540);
    }
  });

  it("cuenta una vez cada línea que pasa por la flecha", () => {
    const list = sectors([1, 1, 1, 1]);
    // Una vuelta exacta cruza las cuatro líneas
    expect(tickTimes(list, 10, 370, 4000, spinCurve, 0)).toHaveLength(4);
  });

  it("no se salta los sectores muy finos", () => {
    const list = sectors([99, 1]);
    const to = landingTurn(list[0]!, 0, 6, 0.5);
    // Seis vueltas y algo más, con dos líneas por vuelta
    expect(tickTimes(list, 0, to, 4500, spinCurve, 0).length).toBeGreaterThanOrEqual(12);
    // Las dos líneas del sector fino pasan casi juntas: suena una vez por vuelta
    expect(tickTimes(list, 0, to, 4500).length).toBeGreaterThanOrEqual(6);
  });

  it("con muchos nombres no suena más seguido que la separación mínima", () => {
    const list = sectors(new Array<number>(100).fill(1));
    const times = tickTimes(list, 0, 2300, 4500);
    expect(times.length).toBeGreaterThan(20);
    for (let i = 1; i < times.length; i++) expect(times[i]! - times[i - 1]!).toBeGreaterThanOrEqual(50);
  });

  it("la flecha parte y termina derecha, y nunca se pasa de su inclinación", () => {
    for (const ticks of [[], [1000], [100, 150, 210, 4490], tickTimes(sectors([1, 1, 1]), 0, 2000, 4500)]) {
      const frames = pointerTilt(ticks, 4500);
      expect(frames[0]).toEqual({ at: 0, angle: 0 });
      expect(frames.at(-1)).toEqual({ at: 1, angle: 0 });
      expect(frames.filter(({ angle }) => angle === -14)).toHaveLength(ticks.length);
      frames.forEach(({ at, angle }, i) => {
        expect(at).toBeGreaterThanOrEqual(frames[i - 1]?.at ?? 0);
        expect(angle).toBeGreaterThanOrEqual(-14);
        expect(angle).toBeLessThanOrEqual(0);
      });
    }
  });
});
