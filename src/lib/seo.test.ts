import { describe, expect, it } from "vitest";
import { langs, ready, routes, type Page } from "../i18n/routes";
import { ui } from "../i18n/ui";
import { alternates, llmsTxt, pageUrl, publicPages, robotsTxt, sitemapXml, structuredData, toScriptJson } from "./seo";

const site = new URL("https://play.mrdieggo.dev");
const sources = Object.keys(import.meta.glob("../pages/**/*.astro"));

/** Archivo de `src/pages` que genera una ruta: `/en/wheel/` sale de `en/wheel.astro`. */
function hasSource(path: string): boolean {
  const name = path.endsWith("/en/") || path === "/" ? `${path}index` : path.slice(0, -1);
  return sources.includes(`../pages${name}.astro`);
}

describe("páginas públicas", () => {
  it("todas existen en los dos idiomas", () => {
    for (const page of publicPages()) for (const lang of langs) expect(hasSource(routes[page][lang])).toBe(true);
  });

  it("deja fuera las herramientas que no están listas", () => {
    expect(publicPages({ wheel: true, brackets: false })).toEqual(["home", "wheel"]);
    expect(publicPages({ wheel: true, brackets: true })).toEqual(["home", "wheel", "brackets"]);
  });
});

describe("herramientas en construcción", () => {
  it("los textos lo avisan solo mientras falten los torneos", () => {
    for (const lang of langs) {
      const { home, tools } = ui[lang];
      expect(/en construcción|under construction/.test(home.description)).toBe(!ready.brackets);
      expect(Boolean(tools.brackets.status)).toBe(!ready.brackets);
    }
  });
});

describe("sitemap y robots", () => {
  it("lista cada página con sus versiones", () => {
    const xml = sitemapXml(site, ["home", "wheel"]);
    const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
    expect(locs).toEqual([
      "https://play.mrdieggo.dev/",
      "https://play.mrdieggo.dev/en/",
      "https://play.mrdieggo.dev/ruleta/",
      "https://play.mrdieggo.dev/en/wheel/",
    ]);
    // Las versiones se enlazan entre sí: cada página lleva las tres
    expect(xml.match(/hreflang="x-default" href="https:\/\/play\.mrdieggo\.dev\/ruleta\/"/g)).toHaveLength(2);
    expect(xml.match(/<xhtml:link /g)).toHaveLength(12);
  });

  it("robots.txt apunta al sitemap", () => {
    expect(robotsTxt(site)).toContain("Sitemap: https://play.mrdieggo.dev/sitemap.xml");
  });
});

describe("llms.txt", () => {
  it("presenta el sitio en los dos idiomas, solo con las páginas dadas", () => {
    const text = llmsTxt(site, ["home", "wheel"]);
    expect(text).toMatch(/^# Ruleta y torneos \/ Wheel & Brackets\n\n> /);
    for (const lang of langs) expect(text).toContain(`(${pageUrl("wheel", lang, site)}): ${ui[lang].wheelTool.description}`);
    expect(text).not.toContain("/torneos/");
    expect(text).toContain(ui.es.home.status);
    expect(llmsTxt(site, ["home", "wheel", "brackets"])).not.toContain(ui.es.home.status);
  });
});

describe("datos de cada página", () => {
  it("hreflang incluye los dos idiomas y la versión por defecto", () => {
    expect(alternates("wheel", site).map(({ hreflang }) => hreflang)).toEqual(["es", "en", "x-default"]);
  });

  it("los datos estructurados coinciden con el idioma y la dirección", () => {
    for (const page of ["home", "wheel"] satisfies Page[]) {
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
      const { site: name, home, wheelTool } = ui[lang];
      for (const title of [home.title, `${wheelTool.title} · ${name}`]) expect(title.length).toBeLessThanOrEqual(60);
      for (const { description } of [home, wheelTool]) {
        expect(description.length).toBeGreaterThanOrEqual(70);
        expect(description.length).toBeLessThanOrEqual(160);
      }
    }
  });
});
