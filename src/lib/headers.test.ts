import { describe, expect, it } from "vitest";
import { headersFile } from "./headers";

const policy = async (...pages: string[]) => (await headersFile(pages, [])).match(/Content-Security-Policy: (.*)/)![1]!;
const directive = (csp: string, name: string) => csp.split("; ").find((part) => part.startsWith(`${name} `));

describe("headersFile", () => {
  it("autoriza cada bloque en línea por su huella, una sola vez", async () => {
    const page = `<style>a{}</style><script>alert(1)</script><script type="module" src="/a.js"></script>`;
    const csp = await policy(page, page);
    // Huella conocida de `alert(1)`
    expect(directive(csp, "script-src")).toBe("script-src 'self' 'sha256-bhHHL3z2vDgxUt0W3dWQOrprscmda2Y5pLsLg4GF+pI='");
    expect(directive(csp, "style-src")).toMatch(/^style-src 'self' 'sha256-[^' ]+'$/);
  });

  it("incluye los bloques de todas las páginas y omite los datos estructurados", async () => {
    const csp = await policy(
      `<script>uno</script>`,
      `<script type="module">dos\nlíneas</script><script type="application/ld+json">{"a":1}</script>`,
    );
    expect(directive(csp, "script-src")!.match(/sha256-/g)).toHaveLength(2);
  });

  it("no permite nada en línea sin huella", async () => {
    const csp = await policy("<p>hola</p>");
    expect(csp).not.toContain("unsafe");
    expect(directive(csp, "script-src")).toBe("script-src 'self'");
  });

  it("guarda un año solo los archivos que existen", async () => {
    const file = await headersFile([], ["/_astro/a.1.js", "/_astro/b.2.woff2"]);
    expect(file).toContain("\n/_astro/a.1.js\n  Cache-Control: public, max-age=31536000, immutable\n");
    expect(file.match(/immutable/g)).toHaveLength(2);
    expect(file).not.toContain("/_astro/*");
  });

  it("falla al compilar si pasa los límites de Cloudflare, que ignoraría la regla", async () => {
    const pages = Array.from({ length: 40 }, (_, i) => `<script>bloque ${i}</script>`);
    await expect(headersFile(pages, [])).rejects.toThrow("2000");
    await expect(headersFile([], Array.from({ length: 99 }, (_, i) => `/_astro/${i}.js`))).rejects.toThrow("100");
  });
});
