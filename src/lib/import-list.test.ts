import { describe, expect, it } from "vitest";
import { decodeText, parseList } from "./import-list";

const read = (text: string, csv: boolean) => parseList(text, csv)?.map(({ name, weight }) => [name, weight]);

describe("decodeText", () => {
  it("lee UTF-8, UTF-16 y los archivos de Excel en Windows-1252", () => {
    const utf8 = new TextEncoder().encode("\ufeffÑandú");
    expect(decodeText(utf8)).toBe("Ñandú");
    expect(decodeText(Uint8Array.of(0xd1, 0x61, 0x6e, 0x64, 0xfa))).toBe("Ñandú");
    expect(decodeText(Uint8Array.of(0xff, 0xfe, 0xd1, 0, 0x61, 0))).toBe("Ña");
    expect(decodeText(Uint8Array.of(0xfe, 0xff, 0, 0xd1, 0, 0x61))).toBe("Ña");
  });

  it("rechaza un archivo UTF-16 cortado", () => {
    expect(decodeText(Uint8Array.of(0xff, 0xfe, 0x41))).toBeNull();
    expect(decodeText(Uint8Array.of(0xfe, 0xff, 0, 0x41, 0))).toBeNull();
  });

  it("rechaza lo que no es texto", () => {
    expect(decodeText(Uint8Array.of(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0))).toBeNull();
    expect(decodeText(Uint8Array.of(0x50, 0x4b, 0x03, 0x04))).toBeNull();
  });
});

describe("parseList", () => {
  it("texto: un nombre por línea, con sus comas", () => {
    expect(read("Ana\r\n\r\nPérez, Javi\n", false)).toEqual([["Ana", 1], ["Pérez, Javi", 1]]);
  });

  it("CSV: nombre y peso, con cualquier separador", () => {
    for (const separator of [",", ";", "\t"]) {
      expect(read(`Nombre${separator}Peso\nAna${separator}3\nBenja\n`, true)).toEqual([["Ana", 3], ["Benja", 1]]);
    }
  });

  it("CSV: respeta comillas, saltos de línea y el separador declarado por Excel", () => {
    const text = 'sep=;\r\n"Pérez, Javi";2\r\n"La ""Pepa""";1\r\n"Ana\nMaría";4\r\n;;\r\n';
    expect(read(text, true)).toEqual([["Pérez, Javi", 2], ['La "Pepa"', 1], ["Ana María", 4]]);
  });

  it("CSV: un peso que no sirve cuenta como 1 y uno enorme queda en el máximo", () => {
    expect(read("Ana,0\nBenja,-2\nCata,x\nDani,2.5\nEli,5000", true)).toEqual([
      ["Ana", 1],
      ["Benja", 1],
      ["Cata", 1],
      ["Dani", 1],
      ["Eli", 99],
    ]);
  });

  it("CSV: con punto y coma, las comas son parte del nombre", () => {
    expect(read("Pérez, Juan;3\nSoto, Ana;1\nCata;2,5", true)).toEqual([
      ["Pérez, Juan", 3],
      ["Soto, Ana", 1],
      ["Cata", 1],
    ]);
  });

  it("CSV: encuentra el separador aunque la primera fila no lleve peso", () => {
    for (const separator of [",", ";", "\t"]) {
      expect(read(`Ana\nBenja${separator}3`, true)).toEqual([["Ana", 1], ["Benja", 3]]);
    }
  });

  it("CSV: si una fila tiene varios separadores, manda el que deja un peso al lado", () => {
    for (const first of ["Ana", "Ana,1"]) {
      expect(read(`${first}\nBenja; el grande,2`, true)).toEqual([["Ana", 1], ["Benja; el grande", 2]]);
    }
    expect(read("Ana\nCata;2,5\nPérez, Juan;3", true)).toEqual([["Ana", 1], ["Cata", 1], ["Pérez, Juan", 3]]);
    // Un peso que no sirve tampoco cambia el separador
    expect(read("Ana;-2,5\nBenja;3", true)).toEqual([["Ana", 1], ["Benja", 3]]);
    expect(read("Nombre;Peso, en puntos\nAna;2", true)).toEqual([["Ana", 2]]);
  });

  it("CSV: solo quita la primera fila si es un encabezado", () => {
    expect(read("Nombre,3\nAna,1", true)).toEqual([["Nombre", 3], ["Ana", 1]]);
    expect(read("Nombre\nAna", true)).toEqual([["Ana", 1]]);
  });

  it("un archivo vacío no trae nombres y uno cortado se rechaza", () => {
    expect(read("", true)).toEqual([]);
    expect(read(" \n,,\n", true)).toEqual([]);
    expect(parseList('Ana,1\n"Eli,2\nFer,3', true)).toBeNull();
  });
});
