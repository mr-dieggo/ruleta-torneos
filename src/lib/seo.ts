import { langs, ready, routes, type Lang, type Page } from "../i18n/routes";
import { ui } from "../i18n/ui";

/** Páginas que existen y pueden salir en buscadores. */
export function publicPages(isReady = ready): Page[] {
  return (Object.keys(routes) as Page[]).filter((page) => page === "home" || isReady[page]);
}

export function pageUrl(page: Page, lang: Lang, site: URL): string {
  return new URL(routes[page][lang], site).href;
}

/** Versiones de una página para `hreflang`. El español es la versión por defecto. */
export function alternates(page: Page, site: URL): { hreflang: string; href: string }[] {
  return [
    ...langs.map((lang) => ({ hreflang: lang, href: pageUrl(page, lang, site) })),
    { hreflang: "x-default", href: pageUrl(page, "es", site) },
  ];
}

export function sitemapXml(site: URL, pages = publicPages()): string {
  const urls = pages.flatMap((page) =>
    langs.map((lang) => {
      const links = alternates(page, site).map(
        ({ hreflang, href }) => `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${href}"/>`,
      );
      return ["  <url>", `    <loc>${pageUrl(page, lang, site)}</loc>`, ...links, "  </url>"].join("\n");
    }),
  );
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join("\n")}
</urlset>
`;
}

export function robotsTxt(site: URL): string {
  return `User-agent: *
Allow: /

Sitemap: ${new URL("/sitemap.xml", site).href}
`;
}

/** Resumen del sitio para asistentes (https://llmstxt.org), en los dos idiomas. */
export function llmsTxt(site: URL, pages = publicPages()): string {
  const sections = langs.map((lang) => {
    const t = ui[lang];
    const links = pages.map((page) => {
      const { name, description } = pageText(page, lang);
      return `- [${name}](${pageUrl(page, lang, site)}): ${description}`;
    });
    // El aviso de lo que falta, solo mientras falte
    const status = pages.includes("brackets") ? [] : [t.home.status];
    return [`## ${t.site} (${lang})`, "", ...status, t.privacy, "", ...links].join("\n");
  });
  return `# ${ui.es.site} / ${ui.en.site}

> ${ui.es.home.description}
> ${ui.en.home.description}

${sections.join("\n\n")}
`;
}

/** Datos estructurados: el sitio en la portada y la aplicación en cada herramienta. */
export function structuredData(page: Page, lang: Lang, site: URL): object {
  const { name, description } = pageText(page, lang);
  const website = { "@type": "WebSite", name: ui[lang].site, url: pageUrl("home", lang, site), inLanguage: lang };
  if (page === "home") return { "@context": "https://schema.org", ...website, description };
  return {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name,
    description,
    url: pageUrl(page, lang, site),
    inLanguage: lang,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
    isPartOf: website,
  };
}

/** JSON para un `<script>`: sin `<`, para que ningún texto pueda cerrar la etiqueta. */
export function toScriptJson(data: object): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}

function pageText(page: Page, lang: Lang): { name: string; description: string } {
  const t = ui[lang];
  if (page === "home") return { name: t.site, description: t.home.description };
  if (page === "wheel") return { name: t.wheelTool.title, description: t.wheelTool.description };
  return { name: t.tools[page].name, description: t.tools[page].lead };
}
