import { glob, readdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import preact from "@astrojs/preact";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { headersFile } from "./src/lib/headers.ts";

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

// Cabeceras de seguridad y caché que lee Cloudflare
const headers = {
  name: "headers",
  hooks: {
    "astro:build:done": async ({ dir }) => {
      const pages = [];
      for await (const file of glob("**/*.html", { cwd: fileURLToPath(dir) })) {
        pages.push(await readFile(new URL(file.replaceAll("\\", "/"), dir), "utf8"));
      }
      const assets = (await readdir(new URL("_astro/", dir))).sort().map((name) => `/_astro/${name}`);
      await writeFile(new URL("_headers", dir), await headersFile(pages, assets));
    },
  },
};

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  site: "https://play.mrdieggo.dev",
  integrations: [preact(), localized404, headers],
  // Español en `/` e inglés en `/en/`
  i18n: {
    defaultLocale: "es",
    locales: ["es", "en"],
    routing: { prefixDefaultLocale: false },
  },
  vite: {
    plugins: [tailwindcss()],
    // Nada incrustado en `data:`: la política de seguridad solo admite archivos propios
    build: { assetsInlineLimit: 0 },
  },
});
