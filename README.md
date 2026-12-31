# Ruleta y torneos

Ruleta para sorteos y generador de torneos, en español e inglés. Sin cuentas ni servidor: todo queda en tu navegador.

**[play.mrdieggo.dev](https://play.mrdieggo.dev)**

> **English:** a prize wheel and a tournament bracket generator, in Spanish and English. No accounts and no server: everything stays in your browser. The wheel is ready, and so are single elimination, double elimination and league tournaments.

**Estado:** la ruleta y los tres formatos de torneo están listos. Falta compartir, exportar e imprimir un torneo, y llevarle los resultados de la ruleta. El avance está en los [issues](https://github.com/mr-dieggo/ruleta-torneos/issues) y los [milestones](https://github.com/mr-dieggo/ruleta-torneos/milestones).

## Qué tendrá la primera versión

- **Ruleta:** opciones con peso, modos normal, eliminación y acumulación, historial y enlace para compartir.
- **Torneos:** eliminación simple, doble eliminación y liga, hasta 64 participantes.
- **Independientes:** cada herramienta funciona por su cuenta. Si quieres, puedes llevar los resultados de la ruleta a un torneo.

## Tecnologías

[Astro](https://astro.build), [Preact](https://preactjs.com), [Tailwind CSS](https://tailwindcss.com), TypeScript y [Vitest](https://vitest.dev). Se publica en [Cloudflare Workers](https://developers.cloudflare.com/workers/static-assets/).

## Desarrollo local

Requiere Node.js 22 (desde 22.23.4), 24 o 26 en adelante, y [pnpm](https://pnpm.io/installation). La versión de pnpm está fijada en `package.json`.

```bash
pnpm install
pnpm dev        # http://localhost:4321
pnpm typecheck  # revisa los tipos
pnpm test       # ejecuta los tests
pnpm build      # compila en dist/
pnpm preview    # sirve lo compilado como en Cloudflare
```

Las reglas para contribuir están en [AGENTS.md](AGENTS.md).

## Licencia

[MIT](LICENSE)
