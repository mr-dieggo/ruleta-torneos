import { describe, expect, it } from "vitest";
import { langs, otherLang, routes } from "./routes";

describe("rutas", () => {
  it("no repite ninguna ruta y deja el inglés bajo /en/", () => {
    const all = Object.values(routes).flatMap((r) => langs.map((l) => r[l]));
    expect(new Set(all).size).toBe(all.length);
    for (const r of Object.values(routes)) {
      expect(r.en).toMatch(/^\/en\/([a-z]+\/)?$/);
      expect(r.es).toMatch(/^\/([a-z]+\/)?$/);
      expect(r.es.startsWith("/en/")).toBe(false);
    }
  });

  it("alterna el idioma", () => {
    expect(langs.map(otherLang)).toEqual(["en", "es"]);
  });
});
