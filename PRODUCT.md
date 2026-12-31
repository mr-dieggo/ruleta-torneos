# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Principalmente, grupos de amigos y gente que juega: alguien organiza un sorteo o
un torneo entre conocidos, por Discord o en una junta, desde el computador o el
celular. Los demás miran la misma pantalla o reciben un enlace.

## Product Purpose

Dos herramientas web independientes: una ruleta para sorteos y un generador de
torneos. Sirven para decidir algo o armar una llave en el momento, sin registrarse.
Funciona si alguien llega, entiende qué hace cada una y empieza a usarla enseguida.

## Positioning

Sin cuentas ni servidor: lo que se crea queda en el navegador de cada persona. La
ruleta y los torneos funcionan por separado y, si se quiere, los resultados de la
ruleta pasan a un torneo nuevo en el orden en que salieron.

## Operating Context

- Se usa en pantalla compartida, en el computador, o en un celular que se pasan
  entre varios.
- Las sesiones son cortas y suelen ocurrir con más gente esperando el resultado.
- Una copia de la ruleta o del torneo se comparte por enlace; no se actualiza sola.

## Capabilities and Constraints

- Ruleta: opciones con peso; modos normal, eliminación y acumulación; historial.
- Torneos: eliminación simple, doble eliminación (con llave de perdedores y gran
  final) y liga, de 2 a 64 participantes.
- Quedan fuera de la primera versión los torneos en vivo y el sistema suizo.
- Sitio estático con Astro; Preact solo dentro de las herramientas.
- Español en `/` e inglés en `/en/`. Las dos versiones dicen lo mismo.
- Las herramientas se construyen después de la portada: la portada no puede prometer
  como disponible algo que todavía no existe.

## Brand Commitments

- Nombre: «Ruleta y torneos» en español, «Wheel & Brackets» en inglés.
- Nombre, textos y diseño propios. No se copian de otros sitios.
- No debe parecer una plantilla ni verse recargado.
- Tema claro y tema oscuro.

## Evidence on Hand

No hay usuarios, cifras, testimonios ni prensa. No se inventan. Los nombres y
marcadores de los ejemplos son de muestra.

## Product Principles

1. Usar antes que leer: la herramienta está a un paso.
2. El resultado manda: lo que salió se entiende a la primera, de lejos y de cerca.
3. Lo justo en pantalla: las opciones avanzadas aparecen cuando hacen falta.
4. Lo que la persona escribió no se pierde sin avisar.

## Accessibility & Inclusion

WCAG 2.2 AA: teclado, foco visible, contraste en los dos temas, resultados
anunciados a lectores de pantalla y animaciones que se pueden quitar. Desde 320 px de ancho.
