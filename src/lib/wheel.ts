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

/** Avance de un giro, de 0 a 1, según la fracción del tiempo que pasó. Nunca retrocede. */
export type Curve = (time: number) => number;

/** Fracciones del tiempo en que el giro termina de tomar velocidad y en que empieza a frenar. */
const FULL_SPEED = 0.055;
const BRAKE = 0.4;

/** El giro: parte, mantiene la velocidad y frena de a poco, para que las últimas líneas pasen lento. */
export const spinCurve: Curve = (time) => {
  const braking = 1 - BRAKE;
  const speed = 1 / (BRAKE - FULL_SPEED / 2 + braking / 3);
  if (time < FULL_SPEED) return (speed * time ** 2) / (2 * FULL_SPEED);
  if (time < BRAKE) return speed * (time - FULL_SPEED / 2);
  return 1 - ((speed * braking) / 3) * ((1 - time) / braking) ** 3;
};

/** Lo que queda de un giro que se apura. */
export const hurryCurve: Curve = (time) => 1 - (1 - time) ** 3;

/** Desde dónde seguir al apurar: se ve igual que `current`, pero sin las vueltas que sobran. */
export function hurryFrom(current: number, to: number): number {
  const left = to - current;
  const last = left % 360;
  return to - (last < 180 && left >= 360 ? last + 360 : last);
}

/** Fracción del tiempo, de 0 a 1, en que la curva llega a `progress`. */
export function timeAt(curve: Curve, progress: number): number {
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i++) {
    const middle = (low + high) / 2;
    if (curve(middle) < progress) low = middle;
    else high = middle;
  }
  return (low + high) / 2;
}

/** Momentos, en ms, en que una línea pasa por la flecha, separados al menos por `gap`. */
export function tickTimes(
  list: readonly Sector[],
  from: number,
  to: number,
  ms: number,
  curve: Curve = spinCurve,
  gap = 50,
): number[] {
  const crossings: number[] = [];
  for (const { start } of list) {
    const ahead = (((POINTER - start - from) % 360) + 360) % 360;
    for (let turn = ahead || 360; turn <= to - from; turn += 360) crossings.push(turn / (to - from));
  }
  const times: number[] = [];
  for (const progress of crossings.sort((a, b) => a - b)) {
    const time = timeAt(curve, progress) * ms;
    if (time - (times.at(-1) ?? -gap) >= gap) times.push(time);
  }
  return times;
}

/** Cuánto se inclina la flecha cuando la empuja una línea, en grados, y cuánto tarda en ir y volver, en ms. */
const TILT = -14;
const PUSH = 15;
const RELEASE = 130;

/** Inclinación de la flecha durante el giro: `at` va de 0 a 1. Cada línea la empuja y ella vuelve. */
export function pointerTilt(ticks: readonly number[], ms: number): { at: number; angle: number }[] {
  const frames = [{ at: 0, angle: 0 }];
  const add = (time: number, angle: number) => frames.push({ at: Math.min(1, time / ms), angle });
  ticks.forEach((time, i) => {
    const since = time - (ticks[i - 1] ?? -Infinity);
    // Si venía volviendo del empujón anterior, parte desde donde iba
    add(time, since < RELEASE ? TILT * (1 - (since - PUSH) / (RELEASE - PUSH)) : 0);
    add(time + PUSH, TILT);
    if ((ticks[i + 1] ?? Infinity) - time >= RELEASE) add(time + RELEASE, 0);
  });
  add(ms, 0);
  return frames;
}
