/** Geometría de la ruleta. Ángulos en grados: 0 arriba, en el sentido del reloj. */
export interface Sector {
  start: number;
  end: number;
  mid: number;
}

/** Reparte la vuelta completa según el peso de cada opción. */
export function sectors(weights: readonly number[]): Sector[] {
  const total = weights.reduce((sum, w) => sum + w, 0);
  let before = 0;
  return weights.map((w) => {
    const start = (before / total) * 360;
    before += w;
    const end = (before / total) * 360;
    return { start, end, mid: (start + end) / 2 };
  });
}

export function pointAt(angle: number, radius: number): { x: number; y: number } {
  const rad = (angle * Math.PI) / 180;
  return { x: round(Math.sin(rad) * radius), y: round(-Math.cos(rad) * radius) };
}

/** Trazado SVG de un sector con centro en 0,0. */
export function sectorPath({ start, end }: Sector, radius: number): string {
  if (end - start >= 360) {
    return `M0 ${-radius}A${radius} ${radius} 0 1 1 0 ${radius}A${radius} ${radius} 0 1 1 0 ${-radius}Z`;
  }
  const a = pointAt(start, radius);
  const b = pointAt(end, radius);
  const large = end - start > 180 ? 1 : 0;
  return `M0 0L${a.x} ${a.y}A${radius} ${radius} 0 ${large} 1 ${b.x} ${b.y}Z`;
}

/** Giro del texto de un sector para que nunca quede de cabeza. */
export function labelTurn(mid: number, wheelTurn = 0): number {
  const seen = (((mid + wheelTurn) % 360) + 360) % 360;
  return seen > 180 ? mid + 90 : mid - 90;
}

function round(n: number): number {
  return Math.round(n * 100) / 100 + 0;
}

/** Lugar de la flecha en la herramienta: a la derecha, donde los nombres se leen derechos. */
export const POINTER = 90;

/** Posición del sector que queda bajo la flecha con la ruleta girada `turn` grados. */
export function sectorAt(list: readonly Sector[], turn: number): number {
  const angle = (((POINTER - turn) % 360) + 360) % 360;
  return list.findIndex((s) => angle >= s.start && angle < s.end);
}

/**
 * Giro que deja el sector bajo la flecha después de `laps` vueltas o más, siempre
 * hacia adelante. `within` (0 a 1) elige en qué parte del sector se detiene.
 */
export function landingTurn(sector: Sector, from: number, laps: number, within: number): number {
  // Lejos de las líneas, para que nunca parezca que cayó en el vecino
  const angle = sector.start + (sector.end - sector.start) * (0.12 + 0.76 * within);
  const ahead = (((POINTER - angle - from) % 360) + 360) % 360;
  return from + laps * 360 + ahead;
}

/** Ancho aproximado de un nombre en la letra de la ruleta, en em. */
export function labelWidth(name: string): number {
  return Array.from(name).reduce((sum, letter) => {
    if (/\p{Extended_Pictographic}/u.test(letter)) return sum + 1.4;
    if (letter.codePointAt(0)! >= 0x1100) return sum + 1.05;
    return sum + (/[MWmw@%]/.test(letter) ? 0.65 : 0.44);
  }, 0);
}

/** Tamaño de letra para que un nombre escrito desde el borde quepa en su sector. */
export function labelSize(sector: Sector, width: number, radius: number): number {
  const angle = Math.min(Math.PI, ((sector.end - sector.start) * Math.PI) / 180);
  const edge = radius * 0.93;
  // El sector se angosta hacia el centro: manda el alto donde termina el nombre
  const byHeight = (edge * angle) / (1 + width * angle);
  const byWidth = (radius * 0.74) / width;
  return round(Math.min(radius * 0.16, byHeight, byWidth));
}

/** Curva del giro, igual que `cubic-bezier()` en CSS: parte rápido y se frena de a poco. */
export const SPIN_EASE = [0.12, 0.7, 0.1, 1] as const;

/** Fracción del tiempo, de 0 a 1, en que el giro lleva el avance `progress`. */
export function spinTime(progress: number): number {
  const [x1, y1, x2, y2] = SPIN_EASE;
  const curve = (a: number, b: number, s: number) => 3 * a * s * (1 - s) ** 2 + 3 * b * s ** 2 * (1 - s) + s ** 3;
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;
    if (curve(y1, y2, middle) < progress) low = middle;
    else high = middle;
  }
  return curve(x1, x2, (low + high) / 2);
}

/** Momentos, en ms, en que una línea pasa por la flecha, separados al menos por `gap`. */
export function tickTimes(list: readonly Sector[], from: number, to: number, ms: number, gap = 50): number[] {
  const crossings: number[] = [];
  for (const { start } of list) {
    const ahead = (((POINTER - start - from) % 360) + 360) % 360;
    for (let turn = ahead || 360; turn <= to - from; turn += 360) crossings.push(turn / (to - from));
  }
  const times: number[] = [];
  for (const progress of crossings.sort((a, b) => a - b)) {
    const time = spinTime(progress) * ms;
    if (time - (times.at(-1) ?? -gap) >= gap) times.push(time);
  }
  return times;
}
