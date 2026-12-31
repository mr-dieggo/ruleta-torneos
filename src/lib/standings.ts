import { entrants, type Draw } from "./bracket";

export const POINTS = { win: 3, tie: 1, loss: 0 };

export interface Standing {
  player: number;
  /** Quienes siguen iguales después de los desempates comparten el lugar. */
  place: number;
  played: number;
  won: number;
  tied: number;
  lost: number;
  /** Marcador a favor menos en contra. Los partidos sin marcador no cuentan. */
  difference: number;
  points: number;
}

/**
 * Tabla de una liga. Ordena por puntos; si hay empate, por los puntos de los partidos entre quienes
 * empatan y después por la diferencia de marcador.
 */
export function standings(draw: Draw): Standing[] {
  const table = draw.slots.map((_, player) => ({
    ...{ player, place: 1, played: 0, won: 0, tied: 0, lost: 0, difference: 0, points: 0 },
    /** Puntos que le sacó a cada rival. */
    against: new Map<number, number>(),
    between: 0,
  }));
  for (const [match, result] of draw.results.entries()) {
    if (!result) continue;
    const pair = entrants(draw, match) as [number, number];
    for (const side of [0, 1] as const) {
      const row = table[pair[side]]!;
      const outcome = result.winner === null ? "tie" : result.winner === side ? "win" : "loss";
      row.played++;
      row[({ win: "won", tie: "tied", loss: "lost" } as const)[outcome]]++;
      row.points += POINTS[outcome];
      row.against.set(pair[1 - side]!, POINTS[outcome]);
      if (result.score) row.difference += result.score[side] - result.score[1 - side]!;
    }
  }
  for (const row of table) {
    for (const [rival, points] of row.against) if (table[rival]!.points === row.points) row.between += points;
  }
  type Row = (typeof table)[number];
  const compare = (a: Row, b: Row) => b.points - a.points || b.between - a.between || b.difference - a.difference;
  const sorted = [...table].sort((a, b) => compare(a, b) || a.player - b.player);
  let place = 1;
  return sorted.map((row, i) => {
    if (i > 0 && compare(sorted[i - 1]!, row) !== 0) place = i + 1;
    const { against, between, ...standing } = row;
    return { ...standing, place };
  });
}
