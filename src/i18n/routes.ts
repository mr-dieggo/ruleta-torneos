export const langs = ["es", "en"] as const;
export type Lang = (typeof langs)[number];

export type Tool = "wheel" | "brackets";
export type Page = "home" | Tool;

export const routes: Record<Page, Record<Lang, string>> = {
  home: { es: "/", en: "/en/" },
  wheel: { es: "/ruleta/", en: "/en/wheel/" },
  brackets: { es: "/torneos/", en: "/en/brackets/" },
};

/** Sección de la portada que presenta cada herramienta. */
export const anchors: Record<Tool, Record<Lang, string>> = {
  wheel: { es: "ruleta", en: "wheel" },
  brackets: { es: "torneos", en: "brackets" },
};

/** Herramientas que ya tienen página. Pasar a `true` al publicarlas (issues #3 y #7). */
export const ready: Record<Tool, boolean> = { wheel: false, brackets: false };

/** Lleva a la herramienta o, si aún no existe, a su sección de la portada. */
export function toolHref(tool: Tool, lang: Lang, isReady = ready[tool]): string {
  return isReady ? routes[tool][lang] : `${routes.home[lang]}#${anchors[tool][lang]}`;
}

export function otherLang(lang: Lang): Lang {
  return lang === "es" ? "en" : "es";
}
