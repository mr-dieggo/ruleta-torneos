import { describe, expect, it } from "vitest";
import { cleanName, MAX_LENGTH, MAX_NAMES, parseNames, readNames, serializeNames } from "./names";

describe("nombres", () => {
  it("deja cada nombre en una línea, sin espacios de sobra", () => {
    expect(cleanName("  Ana \t María\n")).toBe("Ana María");
    expect(cleanName(" \u0000 ")).toBe("");
  });

  it("corta los nombres muy largos sin partir un emoji", () => {
    expect(cleanName("😀".repeat(MAX_LENGTH + 5))).toBe("😀".repeat(MAX_LENGTH));
  });

  it("descarta los nombres que no se verían y las marcas que los darían vuelta", () => {
    for (const blank of ["\u200b", "\u2060\u200d", "\u3164", "\u2800 \u2800", "\ufe0f"]) expect(cleanName(blank)).toBe("");
    expect(cleanName("\u202eivaJ")).toBe("ivaJ");
  });

  it("respeta los emojis compuestos y otros alfabetos", () => {
    for (const name of ["👩‍💻", "❤️", "山田", "José", "עדי"]) expect(cleanName(name)).toBe(name);
  });

  it("lee una lista pegada, con cualquier salto de línea", () => {
    expect(parseNames("Cata\r\nBenja\n\n  \nPérez, Javi\rNico")).toEqual(["Cata", "Benja", "Pérez, Javi", "Nico"]);
  });
});

describe("lista guardada", () => {
  it("recupera lo que guardó", () => {
    const names = ["Cata", "Cata", "<b>Benja</b>"];
    expect(readNames(serializeNames(names))).toEqual(names);
    expect(readNames(serializeNames([]))).toEqual([]);
  });

  it("acepta la lista más grande posible", () => {
    const names = new Array<string>(MAX_NAMES).fill("😀".repeat(MAX_LENGTH));
    expect(readNames(serializeNames(names))).toEqual(names);
  });

  it("rechaza datos dañados o con otra forma", () => {
    const bad = [
      "",
      "{",
      "null",
      "[]",
      '"Cata"',
      '{"names":["Cata"]}',
      '{"version":2,"names":["Cata"]}',
      '{"version":1,"names":"Cata"}',
      '{"version":1,"names":["Cata",7]}',
      JSON.stringify({ version: 1, names: new Array(MAX_NAMES + 1).fill("a") }),
      JSON.stringify({ version: 1, names: ["a".repeat(200_000)] }),
    ];
    for (const saved of bad) expect(readNames(saved)).toBeNull();
  });
});
