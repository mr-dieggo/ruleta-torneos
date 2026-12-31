# AGENTS.md: ruleta y torneos

> Reglas y contexto para agentes y desarrolladores. La presentación del proyecto
> está en [README.md](README.md).

## Resumen

Sitio bilingüe con dos herramientas independientes: una ruleta para sorteos y un
generador de torneos. Se publica en `https://play.mrdieggo.dev`.

Es un sitio estático: no hay servidor, cuentas ni base de datos. Lo que crea cada
persona se guarda en el `localStorage` de su navegador.

El trabajo está dividido en los issues del repositorio, con un PR por issue.

## Comandos

Requiere Node.js 22 (desde 22.23.4), 24 o 26 en adelante. Solo se usa pnpm, en la
versión que fija `packageManager` en `package.json`: no uses npm ni yarn, ni
agregues sus archivos de bloqueo.

```bash
pnpm install
pnpm dev        # servidor de desarrollo
pnpm typecheck  # revisa los tipos
pnpm test       # ejecuta los tests
pnpm build      # compila en dist/
pnpm preview    # sirve lo compilado como en Cloudflare, con sus cabeceras
```

Un solo test: `pnpm test ruta/al/archivo.test.ts -t "nombre"`.

Antes de abrir un PR deben pasar `pnpm typecheck`, `pnpm test` y `pnpm build`.

## Rutas

| Página | Español | Inglés |
|---|---|---|
| Portada | `/` | `/en/` |
| Ruleta | `/ruleta/` | `/en/wheel/` |
| Torneos | `/torneos/` | `/en/brackets/` |

Una ruta publicada no se cambia sin redirección.

## Estructura

- `src/pages/`: rutas en español; las de inglés, en `src/pages/en/`. Solo eligen
  el idioma: el contenido está en `src/components/`.
- `src/i18n/routes.ts`: rutas de los dos idiomas.
- `src/i18n/ui.ts`: todos los textos visibles.
- `src/lib/`: lógica sin interfaz, con sus tests al lado. Todo sorteo usa
  `randomInt`, `randomIndex` o `shuffle`, de `random.ts`. `wheel-list.ts` valida la
  lista de la ruleta, venga del navegador o de un enlace. `bracket.ts` arma los
  partidos de los tres formatos (simple, doble y liga), borra los resultados que dejan
  de valer y valida el torneo, venga del navegador, de un enlace o de un archivo.
  `standings.ts` ordena la tabla de la liga. `link.ts` pasa los datos a la dirección y
  de vuelta: `#w=` una ruleta, `#t=` un torneo y `#n=` los nombres que la ruleta lleva a
  un torneo nuevo. Es lo único que une las dos herramientas.
- `src/components/wheel/` y `src/components/brackets/`: la ruleta y los torneos, en
  Preact, con su CSS. Reciben los textos como propiedad para no cargar los de todo el
  sitio. Lo que comparten está en `src/components/shared/`.
- `src/lib/seo.ts`: enlaces entre idiomas, datos estructurados, `sitemap.xml`,
  `robots.txt` y `llms.txt`. Salen de `routes.ts` y `ui.ts`.
- `src/layouts/Layout.astro`: marco común, metadatos, tema claro u oscuro y animaciones. Una
  página sin `description` no sale en buscadores.
- `public/og/`: imagen de 1200 × 630 por idioma que se ve al compartir. Es el dibujo
  de la portada: si cambia, hay que volver a capturarla.
- `src/styles/global.css`: colores, tipografía y botones.
- `src/lib/headers.ts`: cabeceras de seguridad y caché. La compilación las escribe en
  `dist/_headers`, con la huella de cada script y estilo en línea.
- `wrangler.jsonc`: publicación en Cloudflare Workers, solo archivos estáticos.

El producto está descrito en [PRODUCT.md](PRODUCT.md) y el diseño en
[DESIGN.md](DESIGN.md): léelos antes de cambiar la interfaz.

## Código

- La lógica (sorteo, llaves, tablas, validación) va en archivos TypeScript sin
  interfaz ni acceso al navegador, con tests.
- Preact se usa solo dentro de las dos herramientas. Lo demás es Astro, sin
  JavaScript en el navegador salvo que haga falta.
- La ruleta y los torneos funcionan cada uno por su cuenta. Llevar resultados de
  la ruleta a un torneo es opcional.
- Justifica cada dependencia nueva. `pnpm-workspace.yaml` evita instalar versiones
  publicadas hace menos de un día: no lo desactives.

## Textos

- Todo texto visible existe en español y en inglés, y los dos dicen lo mismo.
- El nombre, los textos y el diseño son propios: no se copian de otros sitios.

## Sorteos y torneos

- Los sorteos usan `crypto.getRandomValues`, sin sesgo. Nunca `Math.random()`.
- El resultado que se anuncia es siempre el que se ve en pantalla.
- Corregir un resultado actualiza los partidos que dependían de él. Si se van a
  borrar marcadores, se avisa antes.

## Seguridad y privacidad

- Los enlaces compartidos, los archivos importados y lo que hay en `localStorage`
  no son de confianza: valida su forma y su tamaño antes de usarlos.
- Nunca insertes esos datos como HTML (`set:html`, `innerHTML`,
  `dangerouslySetInnerHTML`).
- Los datos de un enlace compartido van en el fragmento (`#`) de la URL, que no
  llega al servidor.
- Un dato dañado muestra un aviso y no borra lo que la persona ya tenía guardado.
- La política de seguridad de contenido (CSP) solo admite recursos propios y nada en
  línea sin huella. `pnpm dev` no la aplica: tras un cambio en la interfaz, revisa con
  `pnpm build` y `pnpm preview` que la consola no muestre bloqueos.
- Nunca subas secretos ni archivos `.env`.

## Accesibilidad y rendimiento

- WCAG 2.2 AA: todo se puede usar con teclado, con foco visible, nombre accesible
  y contraste suficiente en los dos temas.
- Los resultados se anuncian a los lectores de pantalla.
- Las animaciones dependen de `data-motion` en `<html>`, no de `prefers-reduced-motion`: manda
  lo que la persona eligió en el sitio y, mientras no elija, su sistema. Sin animaciones no hay
  giro ni celebración, y el resultado se ve de inmediato.
- Metas: Lighthouse de 95 o más en móvil y menos de 50 KB de JavaScript
  comprimido por herramienta.

## Publicación

- Cloudflare Workers Builds compila con `pnpm build`. `main` se publica con
  `pnpm wrangler deploy`; las demás ramas, como vista previa con
  `pnpm wrangler preview`.
- Los agentes no publican: ni `wrangler deploy` ni cambios en la cuenta de Cloudflare.

## Ramas, commits y PR

- `main` solo recibe cambios por PR, con squash.
- Una rama por issue: `feat/ruleta-basica`, `chore/base-del-proyecto`.
- Conventional Commits en español: `feat:`, `fix:`, `docs:`, `chore:`.
- El PR lleva Resumen, `Closes #N`, Cambios y Cómo se probó.
- Los agentes no hacen commit, push ni PR: entregan los textos y la lista de
  archivos.
