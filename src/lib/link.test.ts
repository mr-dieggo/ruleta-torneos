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
    expect(decodeNames(toCode("  Ana \u202E\n\n\u200B\nBenja\tP"))).toEqual(["Ana", "Benja P"]);
    expect(decodeNames("%%%")).toEqual([]);
  });
});
