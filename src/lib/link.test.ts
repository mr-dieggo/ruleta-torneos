import { describe, expect, it } from "vitest";
import { decodeNames, encodeNames, fromCode, toCode } from "./link";

describe("código de los enlaces", () => {
  it.each(["", "Ana", "Ñandú, José y 山田 👩‍👩‍👧", "???>>>~~~", "a\nb"])("lleva y trae %j", (text) => {
    expect(toCode(text)).toMatch(/^[\w-]*$/);
    expect(fromCode(toCode(text))).toBe(text);
  });

  it.each(["%%%", "a", "ñ", "_w", "A".repeat(70_001)])("rechaza un código dañado o enorme (%#)", (code) => {
    expect(fromCode(code)).toBeNull();
  });
});

describe("nombres para un torneo", () => {
  it("conserva el orden y los repetidos", () => {
    expect(decodeNames(encodeNames(["Cata", "Ana", "Ana"]))).toEqual(["Cata", "Ana", "Ana"]);
  });

  it("limpia lo que trae un enlace alterado", () => {
    expect(decodeNames(encodeNames(["  Ana \u202E", "", "\u200B", "Benja\tP"]))).toEqual(["Ana", "Benja P"]);
    for (const bad of ["", "%%%", toCode("Ana"), toCode("null"), toCode('{"0":"Ana"}'), toCode('["Ana",1]')]) {
      expect(decodeNames(bad)).toEqual([]);
    }
  });

  it("un enlace cortado no pasa por una lista más corta", () => {
    const code = encodeNames(["Ana", "Benja", "Cata"]);
    for (let end = 0; end < code.length; end++) expect(decodeNames(code.slice(0, end))).toEqual([]);
  });
});
