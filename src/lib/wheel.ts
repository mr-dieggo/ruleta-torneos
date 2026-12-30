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
