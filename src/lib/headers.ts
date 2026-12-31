/** Límites de Cloudflare. Lo que se pasa se ignora con un simple aviso, así que aquí es un error. */
const MAX_LINE = 2000;
const MAX_RULES = 100;

/** Contenido de los `<script>` y `<style>` en línea que la CSP debe autorizar. */
function inlineBlocks(html: string, tag: "script" | "style"): string[] {
  const blocks = html.matchAll(new RegExp(`<${tag}\\b([^>]*)>(.*?)</${tag}>`, "gs"));
  return [...blocks]
    // Los datos estructurados no se ejecutan: la CSP no los mira
    .filter(([, attributes, content]) => content && !attributes!.includes("application/ld+json"))
    .map(([, , content]) => content!);
}

async function hashes(blocks: string[]): Promise<string[]> {
  const sources = await Promise.all(
    [...new Set(blocks)].map(async (block) => {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(block));
      return `'sha256-${btoa(String.fromCharCode(...new Uint8Array(digest)))}'`;
    }),
  );
  return sources.sort();
}

/**
 * Archivo `_headers` de Cloudflare, a partir del HTML compilado. Las huellas de los bloques en línea
 * se calculan en cada compilación, así la CSP nunca necesita `unsafe-inline`.
 *
 * `assets` son los archivos con hash en el nombre. Cada uno lleva su regla: con `/_astro/*`, el 404 de
 * un archivo que aún no llega a toda la red también quedaría guardado un año.
 */
export async function headersFile(pages: string[], assets: string[]): Promise<string> {
  const scripts = await hashes(pages.flatMap((html) => inlineBlocks(html, "script")));
  const styles = await hashes(pages.flatMap((html) => inlineBlocks(html, "style")));
  const csp = [
    "default-src 'none'",
    ["script-src 'self'", ...scripts].join(" "),
    ["style-src 'self'", ...styles].join(" "),
    "img-src 'self'",
    "font-src 'self'",
    // El sitio no pide datos, pero Lighthouse lee robots.txt y llms.txt desde la página
    "connect-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
  const file = `/*
  Content-Security-Policy: ${csp}
  Strict-Transport-Security: max-age=31536000
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), geolocation=(), microphone=(), payment=(), usb=()
  Cross-Origin-Opener-Policy: same-origin

/llms.txt
  Content-Type: text/plain; charset=utf-8
${assets.map((path) => `\n${path}\n  Cache-Control: public, max-age=31536000, immutable\n`).join("")}`;

  const lines = file.split("\n");
  if (lines.some((line) => line.length > MAX_LINE)) throw new Error(`_headers: una línea supera ${MAX_LINE} caracteres`);
  if (lines.filter((line) => line.startsWith("/")).length > MAX_RULES) throw new Error(`_headers: hay más de ${MAX_RULES} reglas`);
  return file;
}
