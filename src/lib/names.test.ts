import { describe, expect, it } from "vitest";
import { cleanName, cut, MAX_LENGTH, parseNames } from "./names";

describe("nombres", () => {
  it("deja cada nombre en una línea, sin espacios de sobra", () => {
    expect(cleanName("  Ana \t María\n")).toBe("Ana María");
    expect(cleanName(" \u0000 ")).toBe("");
  });

  it("corta los nombres muy largos sin partir un emoji", () => {
    expect(cleanName("😀".repeat(MAX_LENGTH + 5))).toBe("😀".repeat(MAX_LENGTH));
  });

  it("no parte emojis compuestos, banderas ni acentos en el límite", () => {
    const almost = "a".repeat(MAX_LENGTH - 1);
    for (const last of ["👩‍💻", "🇨🇱", "e\u0301"]) {
      expect(cleanName(almost + last)).toBe(almost);
      expect(cut(`ab${last}`, 2 + Array.from(last).length)).toBe(`ab${last}`);
    }
  });

  it("limpiar dos veces da lo mismo, también si lo visible queda fuera del recorte", () => {
    const hidden = "\u3164".repeat(MAX_LENGTH);
    expect(parseNames(`${hidden}Ana\nBenja`)).toEqual(["Benja"]);
    for (const text of [`${hidden}Ana`, `${"a".repeat(59)} b`, "\u202e x \u200b"]) {
      expect(cleanName(cleanName(text))).toBe(cleanName(text));
    }
  });

  it("descarta los nombres que no se verían y las marcas que los darían vuelta", () => {
    for (const blank of ["\u200b", "\u2060\u200d", "\u3164", "\u2800 \u2800", "\ufe0f"]) expect(cleanName(blank)).toBe("");
    expect(cleanName("\u202eivaJ")).toBe("ivaJ");
    expect(cleanName("Ana\ud83d")).toBe("Ana");
    expect(cleanName("A\u061cn\u206aa\ufff9")).toBe("Ana");
  });

  it("respeta los emojis compuestos y otros alfabetos", () => {
    for (const name of ["👩‍💻", "❤️", "山田", "José", "עדי"]) expect(cleanName(name)).toBe(name);
  });

  it("lee una lista pegada, con cualquier salto de línea", () => {
    expect(parseNames("Cata\r\nBenja\n\n  \nPérez, Javi\rNico")).toEqual(["Cata", "Benja", "Pérez, Javi", "Nico"]);
  });
});
