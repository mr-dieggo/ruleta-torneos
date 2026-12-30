import { rename, rm } from "node:fs/promises";
import preact from "@astrojs/preact";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// Astro compila src/pages/en/404.astro en en/404/index.html, pero Cloudflare
// Workers busca el 404.html más cercano a la ruta pedida
const localized404 = {
  name: "localized-404",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      await rename(new URL("en/404/index.html", dir), new URL("en/404.html", dir));
      await rm(new URL("en/404/", dir), { recursive: true, force: true });
    },
  },
};

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: "https://play.mrdieggo.dev",
  integrations: [preact(), localized404],
  // Español en `/` e inglés en `/en/`
  i18n: {
    defaultLocale: "es",
    locales: ["es", "en"],
    routing: { prefixDefaultLocale: false },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
