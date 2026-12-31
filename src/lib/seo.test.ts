import { describe, expect, it } from "vitest";
import { langs, routes } from "../i18n/routes";
import { ui } from "../i18n/ui";
import { alternates, llmsTxt, pages, pageUrl, robotsTxt, sitemapXml, structuredData, toScriptJson } from "./seo";

const site = new URL("https://play.mrdieggo.dev");
const sources = Object.keys(import.meta.glob("../pages/**/*.astro"));

/** Archivo de `src/pages` que genera una ruta: `/en/wheel/` sale de `en/wheel.astro`. */
function hasSource(path: string): boolean {
  const name = path.endsWith("/en/") || path === "/" ? `${path}index` : path.slice(0, -1);
  return sources.includes(`../pages${name}.astro`);
}

describe("páginas públicas", () => {
  it("todas existen en los dos idiomas", () => {
    for (const page of pages) for (const lang of langs) expect(hasSource(routes[page][lang])).toBe(true);
  });
});

describe("sitemap y robots", () => {
  it("lista cada página con sus versiones", () => {
    const xml = sitemapXml(site);
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    expect(locs).toEqual([
      "https://play.mrdieggo.dev/",
      "https://play.mrdieggo.dev/en/",
      "https://play.mrdieggo.dev/ruleta/",
      "https://play.mrdieggo.dev/en/wheel/",
      "https://play.mrdieggo.dev/torneos/",
      "https://play.mrdieggo.dev/en/brackets/",
    ]);
    // Las versiones se enlazan entre sí: cada página lleva las tres
    expect(xml.match(/hreflang="x-default" href="https:\/\/play\.mrdieggo\.dev\/ruleta\/"/g)).toHaveLength(2);
    expect(xml.match(/<xhtml:link /g)).toHaveLength(18);
  });

  it("robots.txt apunta al sitemap", () => {
    expect(robotsTxt(site)).toContain("Sitemap: https://play.mrdieggo.dev/sitemap.xml");
  });
});

describe("llms.txt", () => {
  it("presenta cada herramienta en los dos idiomas", () => {
    const text = llmsTxt(site);
    expect(text).toMatch(/^# Ruleta y torneos \/ Wheel & Brackets\n\n> /);
    for (const lang of langs) {
      const { wheelTool, bracketTool } = ui[lang];
      expect(text).toContain(`(${pageUrl("wheel", lang, site)}): ${wheelTool.description}`);
      expect(text).toContain(`(${pageUrl("brackets", lang, site)}): ${bracketTool.description}`);
    }
  });
});

describe("datos de cada página", () => {
  it("hreflang incluye los dos idiomas y la versión por defecto", () => {
    expect(alternates("wheel", site).map(({ hreflang }) => hreflang)).toEqual(["es", "en", "x-default"]);
  });

  it("los datos estructurados coinciden con el idioma y la dirección", () => {
    for (const page of pages) {
      for (const lang of langs) {
        const url = pageUrl(page, lang, site);
        expect(structuredData(page, lang, site)).toMatchObject({ inLanguage: lang, url });
      }
    }
  });

  it("ningún texto puede cerrar la etiqueta <script>", () => {
    const json = toScriptJson({ name: "</script><b>" });
    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual({ name: "</script><b>" });
  });

  it("título y descripción tienen un largo que los buscadores muestran completo", () => {
    for (const lang of langs) {
      const { site: name, home, wheelTool, bracketTool } = ui[lang];
      const titles = [home.title, ...[wheelTool, bracketTool].map(({ title }) => `${title} · ${name}`)];
      for (const title of titles) expect(title.length).toBeLessThanOrEqual(60);
      for (const { description } of [home, wheelTool, bracketTool]) {
        expect(description.length).toBeGreaterThanOrEqual(70);
        expect(description.length).toBeLessThanOrEqual(160);
      }
    }
  });
});
