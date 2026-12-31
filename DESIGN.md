---
name: Ruleta y torneos
description: Una cancha multiuso pintada, con pisos de color pleno, líneas gruesas y letras de camiseta.
colors:
  floor-teal: "#0c7c74"
  floor-teal-dark: "#0a3531"
  floor-orange: "#ff6b35"
  floor-orange-dark: "#4d1e0c"
  floor-yellow: "#ffd23f"
  floor-yellow-dark: "#453709"
  floor-orange-fg-dark: "#ffe9df"
  floor-yellow-fg-dark: "#fdf4d6"
  wheel: "#0a5f59"
  wheel-dark: "#155a53"
  wheel-on-orange-dark: "#7a3318"
  line: "#f4fbf9"
  yellow: "#ffd23f"
  orange: "#ff6b35"
  orange-dark: "#ff7d4d"
  ink: "#062f2c"
typography:
  display:
    fontFamily: "Sofia Sans Extra Condensed Variable, Arial Narrow, sans-serif"
    fontSize: "clamp(5.5rem, 9.2vw, 9.5rem)"
    fontWeight: 900
    lineHeight: 0.86
    letterSpacing: "-0.012em"
  headline:
    fontFamily: "Sofia Sans Extra Condensed Variable, Arial Narrow, sans-serif"
    fontSize: "clamp(5rem, 13vw, 11rem)"
    fontWeight: 900
    lineHeight: 0.86
    letterSpacing: "-0.02em"
  statement:
    fontFamily: "Sofia Sans Extra Condensed Variable, Arial Narrow, sans-serif"
    fontSize: "clamp(2rem, 4vw, 3.25rem)"
    fontWeight: 800
    lineHeight: 0.95
  title:
    fontFamily: "Sofia Sans Extra Condensed Variable, Arial Narrow, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1
  button:
    fontFamily: "Sofia Sans Extra Condensed Variable, Arial Narrow, sans-serif"
    fontSize: "1.85rem"
    fontWeight: 800
    lineHeight: 1
  lead:
    fontFamily: "Sofia Sans Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.375rem"
    fontWeight: 500
    lineHeight: 1.35
  body:
    fontFamily: "Sofia Sans Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 500
    lineHeight: 1.45
  label:
    fontFamily: "Sofia Sans Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 700
    lineHeight: 1.45
rounded:
  capsule: "99px"
  area: "9rem"
  area-wide: "12rem"
spacing:
  gutter: "clamp(1.25rem, 3.4vw, 3rem)"
  group: "2.5rem"
  section: "clamp(3.5rem, 8vw, 7rem)"
components:
  button-fill:
    backgroundColor: "{colors.yellow}"
    textColor: "{colors.ink}"
    typography: "{typography.button}"
    rounded: "{rounded.capsule}"
    padding: "0.4rem 1.6rem 0.5rem"
    height: "3.5rem"
  button-fill-hover:
    backgroundColor: "transparent"
    textColor: "{colors.yellow}"
  button-line:
    backgroundColor: "transparent"
    textColor: "{colors.line}"
    typography: "{typography.button}"
    rounded: "{rounded.capsule}"
    padding: "0.4rem 1.6rem 0.5rem"
    height: "3.5rem"
  button-line-hover:
    backgroundColor: "{colors.line}"
    textColor: "{colors.floor-teal}"
  button-line-hover-dark:
    backgroundColor: "{colors.line}"
    textColor: "{colors.floor-teal-dark}"
  site-link:
    typography: "{typography.label}"
    padding: "0.35rem 0"
  mode-list-name:
    typography: "{typography.title}"
    padding: "0.9rem 0"
---

# Design System: Ruleta y torneos

## Overview

**Creative North Star: "La cancha multiuso"**

El sitio es el piso pintado de un gimnasio. Las mismas líneas que marcan la cancha dibujan la ruleta, que ocupa el círculo central, y la llave, que sale de ella. Cada zona se pinta entera de un color y las franjas blancas separan una de otra.

De día se ve el piso pintado; de noche el piso se oscurece y las líneas quedan. Los dos temas son el mismo lugar con otra luz: cambian los fondos, no la composición.

Lo que se lee de lejos (títulos, nombres, marcadores, botones) va en letra muy condensada y pesada, como el número de una camiseta. Lo que se lee de cerca va en una sans normal. El sitio se usa en pantalla compartida y en el celular, así que el resultado se debe entender a la primera en ambos.

**Key Characteristics:**

- Pisos de color pleno, de borde a borde, separados por una franja blanca.
- Líneas gruesas que dibujan cosas reales: sectores, cruces, separaciones.
- Nombres grandes, en letra condensada y pesada.
- Botones con forma de cápsula pintada.
- Superficies planas, sin sombras.
- Movimiento solo para contar un sorteo o un partido, y siempre se puede quitar.

## Colors

Pintura de cancha: verde azulado, naranjo y amarillo a plena saturación de día; los mismos tonos muy oscuros de noche. Las definiciones viven en `src/styles/global.css`, con `light-dark()`.

### Primary

| Nombre | Token CSS | Claro | Oscuro | Uso |
|---|---|---|---|---|
| Piso verde azulado | `--color-floor` | `#0c7c74` | `#0a3531` | Fondo general: encabezado, inicio, pie y 404 |
| Sector de ruleta | `--color-wheel` | `#0a5f59` | `#155a53` | Relleno de los sectores sobre el piso verde azulado |

### Secondary

| Nombre | Token CSS | Claro | Oscuro | Uso |
|---|---|---|---|---|
| Amarillo ganador | `--color-yellow` | `#ffd23f` | `#ffd23f` | Quien ganó y su recorrido, título principal, botón principal, selección de texto |

### Tertiary

| Nombre | Token CSS | Claro | Oscuro | Uso |
|---|---|---|---|---|
| Naranjo de cancha | `--color-orange` | `#ff6b35` | `#ff7d4d` | Centro de la ruleta y líneas decorativas |

### Neutral

| Nombre | Token CSS | Claro | Oscuro | Uso |
|---|---|---|---|---|
| Blanco de línea | `--color-line` | `#f4fbf9` | `#f4fbf9` | Texto sobre verde azulado, líneas y franjas entre zonas |
| Tinta | `--color-ink` | `#062f2c` | `#062f2c` | Texto sobre amarillo y sobre los pisos claros |

### Pisos

Cada zona usa una clase que define `--bg` (fondo), `--fg` (texto) y `--mark` (líneas con significado).

| Clase | Tema | `--bg` | `--fg` | `--mark` | Texto / fondo |
|---|---|---|---|---|---|
| `.floor-teal` | Claro | `#0c7c74` | `#f4fbf9` | `#ffd23f` | 4,82:1 |
| `.floor-teal` | Oscuro | `#0a3531` | `#f4fbf9` | `#ffd23f` | 12,78:1 |
| `.floor-orange` | Claro | `#ff6b35` | `#062f2c` | `#062f2c` | 5,11:1 |
| `.floor-orange` | Oscuro | `#4d1e0c` | `#ffe9df` | `#ff7d4d` | 11,93:1 |
| `.floor-yellow` | Claro | `#ffd23f` | `#062f2c` | `#062f2c` | 10,02:1 |
| `.floor-yellow` | Oscuro | `#453709` | `#fdf4d6` | `#ffd23f` | 10,58:1 |

La portada usa el piso naranjo para la ruleta y el amarillo para los torneos.

### Límites de contraste

| Combinación | Claro | Oscuro | Qué permite |
|---|---|---|---|
| Naranjo sobre verde azulado | 1,78:1 | 5,29:1 | Solo decoración |
| Amarillo sobre verde azulado | 3,50:1 | 9,28:1 | Texto grande y líneas |
| Amarillo sobre naranjo | 1,96:1 | 9,65:1 | Nada en claro |
| Blanco de línea sobre naranjo | 2,70:1 | 13,28:1 | Nada en claro, salvo la franja entre zonas |
| Sector de ruleta sobre verde azulado | 1,49:1 | 1,67:1 | El relleno no basta: los sectores necesitan su línea blanca |
| Tinta sobre amarillo | 10,02:1 | 10,02:1 | Cualquier texto |
| Blanco de línea sobre sector de ruleta | 7,16:1 | 7,64:1 | Cualquier texto |

### Named Rules

**Regla del piso dueño.** Cada piso es dueño de su texto y de sus líneas. Dentro de una zona usa `var(--fg)` y `var(--mark)`; no traigas los colores de otra.

**Regla del amarillo ganador.** Sobre verde azulado, el amarillo marca a quien ganó: su sector (con texto en tinta), su nombre y su línea. En los otros pisos, el ganador se reconoce por el peso de la letra y el grosor de la línea, en `--fg` y `--mark`.

**Regla del naranjo decorativo.** Sobre el verde azulado claro, el naranjo solo llega a 1,78:1. Nunca lo uses ahí para algo necesario para entender el contenido: ni texto, ni bordes de controles, ni estados, ni líneas de una llave.

## Typography

**Display Font:** Sofia Sans Extra Condensed Variable (respaldo: Arial Narrow, sans-serif), en `--font-display`.
**Body Font:** Sofia Sans Variable (respaldo: ui-sans-serif, system-ui, sans-serif), en `--font-sans`.

La primera es el número de camiseta: nombres, títulos y botones. La segunda explica. Las dos se sirven desde el propio sitio con Fontsource. Mientras se descargan, `global.css` usa Arial o Roboto ajustadas a sus medidas («provisional»), para que los textos no salten. Si cambia una tipografía, hay que volver a medirlas.

### Hierarchy

- **Display** (900, línea 0,86, espaciado -0,012em): título de la página. En la portada, `clamp(3.5rem, 19vw, 8.25rem)` y, desde 64rem, `clamp(5.5rem, 9.2vw, 9.5rem)`. En la 404, `clamp(4rem, 13vw, 10rem)`.
- **Headline** (900, `clamp(5rem, 13vw, 11rem)`, espaciado -0,02em): nombre de cada herramienta en su zona.
- **Statement** (800, `clamp(2rem, 4vw, 3.25rem)`, línea 0,95): frase del pie, hasta 17em de ancho.
- **Title** (800, 2,25rem, línea 1): nombre de cada modalidad en las listas. La marca usa el mismo tamaño con peso 900 y baja a 1,7rem en pantallas chicas.
- **Button** (800, 1,85rem, línea 1): texto de los botones.
- **Lead** (500, 1,375rem, línea 1,35): introducciones, entre 22em y 27em de ancho.
- **Body** (500, 1,125rem, línea 1,45): texto general, hasta 30em de ancho.
- **Label** (700, 1,125rem): enlaces del encabezado y del pie.

En los dibujos, los nombres van en la letra condensada: 800 en la ruleta; en la llave de ejemplo, 600 para quien pierde y 900 para quien gana. Los marcadores usan `tabular-nums` y se alinean a la derecha.

### Named Rules

**Regla del amarillo grande.** En tema claro, el amarillo sobre verde azulado llega a 3,50:1: solo sirve para texto grande (desde 24px, o desde 18,66px en negrita). El texto normal va en `--fg`.

## Layout

Cada zona ocupa todo el ancho y separa su contenido del borde con `--gutter` (`clamp(1.25rem, 3.4vw, 3rem)`). No hay un contenedor central con ancho máximo: los dibujos y las líneas pueden llegar hasta el borde.

- **Zonas:** `clamp(3.5rem, 8vw, 7rem)` de espacio vertical y una franja superior `--stroke` en blanco de línea.
- **Grupos:** 2,5rem entre bloques; 5rem entre columnas en la zona de torneos.
- **Desde 64rem:** dos columnas. El inicio usa `46fr 54fr`, con el texto a la izquierda y el dibujo a la derecha.
- **Bajo 64rem:** una columna. La ruleta del inicio cambia a un dibujo vertical, con la llave debajo.
- **Bajo 48rem:** la navegación pasa a una segunda fila y la llave de ejemplo muestra una ronda menos.
- **Bajo 30rem:** en las listas de modalidades, la explicación queda bajo el nombre.

El ancho mínimo es 320px. Si un dibujo no cabe con sus nombres legibles, cambia de composición en vez de solo achicarse.

## Elevation & Depth

No hay sombras. La profundidad viene del color pleno de cada piso y de las líneas pintadas encima.

## Shapes

La forma sale de las marcas de una cancha: círculo central, áreas de esquinas muy curvas y líneas que doblan en ángulo recto.

- **Trazo general:** `--stroke` (`clamp(5px, 0.5vw, 7px)`) para las franjas y el borde del área.
- **Dibujos SVG:** 7 en la cancha del inicio; 5 entre sectores y 9 en el borde de la ruleta. En la llave de ejemplo, 3 en la línea normal y 8 en la del ganador. Son unidades del dibujo y escalan con él.
- **Listas:** líneas de 3px en `--mark`.
- **Cápsula:** botones con radio de 99px y borde de 4px.
- **Área pintada:** entra desde el borde izquierdo, con radio de 9rem en las esquinas derechas; desde 64rem, 12rem solo en la superior derecha.

## Components

### Buttons

Cápsulas pintadas, grandes y fáciles de tocar: 3,5rem de alto mínimo, borde de 4px y relleno `0.4rem 1.6rem 0.5rem`. Los colores cambian en 0,15s.

- **Principal (`.btn .btn-fill`):** fondo amarillo y texto tinta. Al pasar el puntero queda el borde amarillo y el texto amarillo sobre el piso. Úsalo solo sobre `.floor-teal`: en los otros pisos claros, el amarillo se pierde.
- **De línea (`.btn .btn-line`):** borde y texto en `--fg`. Al pasar el puntero se rellena con `--fg` y el texto toma `--bg`. Sirve en los tres pisos.
- **Foco:** contorno de 3px en `--fg`, separado 4px. Es el mismo para todo lo que recibe foco.

### Navigation

Marca a la izquierda; herramientas, idioma y tema a la derecha, siempre como texto. Los enlaces (`.site-link`) no llevan subrayado hasta pasar el puntero. El botón de tema dice el tema al que cambia y no aparece sin JavaScript. El primer elemento con foco es «Saltar al contenido», en amarillo con texto tinta.

### Lista de modalidades

Una `dl` con líneas de 3px en `--mark` entre filas: nombre en letra condensada y explicación al lado. No son tarjetas ni botones.

### Ruleta dibujada

`WheelDrawing.astro` es una ilustración, no la herramienta. Dibuja sectores según su peso con la geometría de `src/lib/wheel.ts`; los ángulos parten arriba y siguen el reloj. Los nombres siguen el radio y nunca quedan de cabeza.

- **Sobre verde azulado:** sectores `--color-wheel`, líneas y borde en blanco de línea, centro naranjo. El ganador va en amarillo con texto tinta.
- **Sobre naranjo:** `--wheel-fill` es `#062f2c` en claro y `#7a3318` en oscuro; `--wheel-line` y `--wheel-hub` usan `--color-orange`, y `--wheel-rim` usa `--mark`.
- **Nombre que ya salió:** el sector queda vacío, deja ver el piso y conserva el borde.

### Herramienta de la ruleta

`src/components/wheel/` es la ruleta que se usa. La cancha (`.floor-teal`) lleva el resultado, la ruleta y el botón de girar; la lista de nombres va en el área naranja, a la derecha desde 64rem y debajo en pantallas chicas. El historial ocupa todo el ancho en un piso amarillo y aparece con el primer resultado.

- **Títulos:** 2,75rem fijos. Aquí manda la tarea, no el tamaño del título.
- **Flecha:** a la derecha, amarilla con contorno tinta. El sector que queda bajo ella pasa a amarillo.
- **Nombres:** se escriben desde el borde hacia el centro y giran con la ruleta, así que a la izquierda quedan de cabeza; frente a la flecha siempre se leen derechos. La letra se achica según el sector y el largo (`labelSize`).
- **Resultado:** nombre en amarillo, de 4rem o menos según su largo. Los larguísimos van en el color del texto, porque su letra puede bajar de 18,66px. En pantalla completa llega a 7rem, para leerlo de lejos. El alto es fijo para que la ruleta no salte.
- **Debajo del botón:** una línea que depende del modo: cuántos quedan o los puntos de quien ganó. Conserva su alto cuando está vacía.
- **Menos de dos nombres:** bajo 64rem, donde el campo queda más abajo, en vez del botón de girar va «Agregar nombres», sobre la ruleta vacía, que lleva a él.
- **Eliminación:** quien sale sigue bajo la flecha hasta el próximo giro, para que el resultado se vea. En la lista queda tachado y con «Ya salió». Cuando queda uno, el resultado y el sector amarillo son de esa persona; quien salió último queda bajo la flecha con el sector vacío y su nombre pasa a la línea de debajo del botón. Ahí el botón dice «Volver a empezar» y no atiende toques durante 1,5s, para no borrar el final por apuro.
- **Pesos:** apagados por defecto. Al activarlos aparece un número de 1 a 99 en cada fila.
- **Enlace compartido:** si ya hay una lista, una franja amarilla arriba pregunta antes de reemplazarla.
- **Llevar a un torneo:** un enlace junto al historial, desde dos participantes. Abre la página de torneos con los resultados como participantes de un torneo por empezar.
- **Sonido:** apagado por defecto. Un golpe por cada línea que pasa por la flecha y dos notas al final.
- **Giro:** 4,5s. Toma velocidad en un cuarto de segundo, la mantiene y frena desde los 1,8s: con ocho nombres, dos o tres líneas cruzan la flecha en el último segundo y medio. Cada línea inclina la flecha 14 grados.
- **Acelerar:** durante el giro el botón pasa a ser de línea y dice «Acelerar». La ruleta se detiene en 0,6s en el mismo lugar. No atiende toques en el primer medio segundo, cuando faltan menos de 0,6s ni en el medio segundo que sigue al resultado, para que uno doble no apure el giro ni empiece otro.
- **Al salir el resultado:** el sector se pinta de amarillo desde el centro (0,25s) y el nombre entra creciendo de 90 a 100 % (0,2s).
- **Animaciones:** se quitan o se activan arriba, junto al sonido. Sin ellas el resultado sale sin girar; si se quitan a mitad de un giro, sale en el momento.

### Herramienta de los torneos

`src/components/brackets/` es el generador de torneos. La cancha (`.floor-teal`) lleva la llave y los participantes van en un piso amarillo.

- **Formato:** simple, doble o liga, bajo el campo para agregar participantes, con una frase que explica el elegido. Solo se muestran las opciones que sirven para ese formato.
- **Antes de empezar:** participantes a la derecha y vista previa a la izquierda, desde 64rem. En pantallas más chicas no hay vista previa. Si los cruces se sortean, la vista previa muestra «Por sortear».
- **Al jugar:** la llave o la liga usa todo el ancho y los participantes quedan debajo, solo para corregir nombres.
- **Partido:** dos filas con borde de 3px en blanco de línea sobre `--color-wheel`. La fila de quien ganó va en amarillo, con texto tinta y peso 900; la otra, en 600. Los nombres largos se cortan con puntos suspensivos; impresos pasan a otra línea.
- **Líneas:** 3px en blanco de línea, desde cada partido hasta el que juega su ganador. El partido por el tercer lugar va bajo la final y sin líneas.
- **Doble eliminación:** la llave de ganadores, con la gran final al lado de su final, y debajo la de perdedores, separadas por una franja de 3px. Bajo la gran final va el segundo partido o, mientras no se sepa, la frase que lo explica. Una ronda de perdedores que nadie juega no se muestra.
- **Liga:** una ronda a la vez en todos los anchos y la tabla al lado, desde 64rem, o debajo. Con participantes impares se dice quién descansa.
- **Tabla:** filas separadas por líneas de 3px, nombres en la letra condensada que se parten en varias líneas y números con `tabular-nums` a la derecha. Debajo se explican las abreviaturas, el puntaje y los criterios de desempate.
- **Bajo 48rem:** la llave muestra una ronda a la vez, con flechas de 3rem a los lados de su nombre.
- **Ronda terminada:** donde se ve una ronda a la vez, bajo sus partidos aparece un botón que lleva a la que sigue y dice cuál es.
- **Anotar un resultado:** ventana amarilla con una fila por participante. El marcador es opcional y el más alto marca a quien ganó, aunque se puede cambiar. En la liga hay una opción «Empate», que se marca sola con dos marcadores iguales.
- **Corregir:** si hay resultados que dependen del partido, la ventana dice cuántos se borran y el botón también lo dice. Después se puede deshacer.
- **Ganador:** su nombre sobre la llave o la tabla, igual que el resultado de la ruleta. Si una liga termina igualada en el primer lugar, se nombra a todos los que lo comparten.
- **Compartir, imprimir, exportar e importar:** botones chicos en un grupo propio, al final del panel de participantes. «Imprimir» aparece con el torneo empezado.
- **Torneo que llega de un enlace, un archivo o la ruleta:** si ya hay otro, la misma franja amarilla de la ruleta pregunta antes de reemplazarlo. Después se puede deshacer.
- **Impreso:** negro sobre blanco en los dos temas, solo con el resultado y la llave completa, o la tabla con todas las rondas de la liga. Las líneas bajan a 1,5px y el ganador va sobre gris, con peso 900. Las llaves de más de 16 lugares se achican para que cada una quepa en una hoja; si hay muchos nombres muy largos, pueden ocupar más.
- **Torneo guardado:** la herramienta espera oculta hasta leerlo, para que la página no salte.

### Ayuda de las herramientas
Pasos y preguntas frecuentes, debajo de cada herramienta. Desde 64rem, dos columnas (`2fr 3fr`). Cada punto lleva una línea de 3px en `--mark`, el nombre en la letra condensada (800, 1,75rem) y el texto en Body. Los pasos llevan su número en amarillo (900, 3,5rem). Todo queda a la vista, sin acordeones.

### Campos y estados

- **Campo de texto:** borde de 3px en `--mark`, fondo del piso, esquinas rectas y 3rem de alto mínimo. La etiqueta va siempre visible, encima.
- **Fila editable:** el nombre se corrige en la misma fila; al pasar el puntero aparece una línea en `--fg`. El botón de borrar mide 3rem de lado.
- **Modos:** una tira con borde de 3px partida en dos o tres; el elegido va relleno con `--fg` y debajo se explica qué hace.
- **Orden del panel:** primero el campo para agregar, después el modo o el formato y al final la lista con sus botones.
- **Avisos:** en la ruleta, y al compartir o importar un torneo, salen junto al botón que se usó. Si quedan bajo el borde de la pantalla, la página se mueve lo justo para mostrarlos.
- **Barra al pie:** bajo 64rem, mientras se recorre el panel y el botón principal no está a la vista, «Girar» o «Empezar» se repite al pie, sobre `.floor-teal` y con una línea arriba. Al girar desde ahí, la página sube a la ruleta.
- **Botón chico (`.btn-small`):** 3rem de alto y 1,5rem de letra, para acciones dentro de una herramienta.
- **No disponible:** opacidad 0,55. Se usa `aria-disabled` cuando el botón debe conservar el foco, y al lado se dice qué falta.
- **Borrar todo, volver a empezar, borrar historial, borrar resultados y cambiar participantes:** no piden confirmación; ofrecen «Deshacer».

### Llave dibujada

`BracketDrawing.astro` también es una ilustración. Cada nombre va sobre su línea y el marcador, al final. La línea del ganador es más gruesa y su nombre, más pesado, así que el resultado no depende solo del color. Usa `--fg` y `--mark`, por lo que funciona en cualquier piso.

### Motion

Las animaciones dependen de `data-motion` en `<html>` (`on` u `off`), que pone el script de `Layout.astro`. Manda lo que la persona eligió; mientras no elija, vale `prefers-reduced-motion`. Sin animaciones se ve directamente el estado final y el desplazamiento suave se desactiva.

- **Pregunta de la primera visita:** una franja amarilla bajo el encabezado, en todas las páginas, con «Sí» y «No». No tapa nada y se queda hasta que se responde.
- **Botón:** «Quitar animaciones» o «Activar animaciones», arriba en la ruleta y en los torneos.
- **Portada:** la ruleta gira (2,4s), se pinta el sector (0,25s, desde 2,3s), la línea sale hacia la llave (0,6s, desde 2,5s) y aparece el nombre en su partido (0,3s, desde 3s). No se sabe quién sale hasta que se detiene. Ocurre una vez, cuando el dibujo entra en pantalla.
- **Ruleta:** el giro, la flecha y el resultado, descritos en su sección.

## Do's and Don'ts

### Do:

- Pon cada zona nueva sobre `.floor-teal`, `.floor-orange` o `.floor-yellow` y usa sus `--fg` y `--mark`.
- Revisa cada pantalla en los dos temas y desde 320px de ancho.
- Marca al ganador con algo más que color: puntero, peso de la letra (900 frente a 600) o grosor de la línea (8 frente a 3).
- Usa la letra condensada para nombres, marcadores, títulos y botones, y `tabular-nums` en los marcadores.
- Usa las líneas para dibujar o separar algo real: un sector, un cruce, una fila.
- Pon toda animación dentro de `:root[data-motion="on"]`, y muestra el estado final sin ella.

### Don't:

- No uses naranjo sobre el verde azulado claro para nada necesario para entender el contenido (1,78:1).
- No uses amarillo sobre el verde azulado claro en texto normal (3,50:1); solo en texto grande.
- No uses `.btn-fill` sobre los pisos naranjo y amarillo; ahí va `.btn-line`.
- No distingas un sector solo por su relleno: contra el piso llega a 1,49:1 en claro y 1,67:1 en oscuro.
- No agregues sombras ni conviertas las listas en tarjetas.
- No sumes otra animación al inicio.
