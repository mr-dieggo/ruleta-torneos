import type { ComponentChildren } from "preact";
import type { BracketText } from "../../i18n/ui";
import { entrants, isBye, isPlayable, type Draw } from "../../lib/bracket";

export interface DrawProps {
  t: BracketText;
  draw: Draw;
  /** Nombre de cada participante, en el orden de la lista. */
  names: string[];
  /** Ronda a la vista: en la liga, siempre; en una llave, solo donde no cabe completa. */
  round?: number;
  /** Sin esto, es solo una vista previa. */
  onOpen?: (match: number) => void;
}

/** `children` va bajo los partidos de la ronda a la vista. */
export type DrawingProps = DrawProps & { children?: ComponentChildren };

export default function Match({ t, draw, names, match, onOpen }: DrawProps & { match: number }) {
  const result = draw.results[match];
  const tied = result?.winner === null;
  const bye = isBye(draw, match);
  const rows = entrants(draw, match).map((player, side) => {
    const won = result?.winner === side;
    if (player === null) {
      return (
        <span key={side} class="row open">
          {bye && side === 1 ? t.bye : t.tbd}
        </span>
      );
    }
    return (
      <span key={side} class={won ? "row won" : "row"}>
        <span class="name">{names[player]}</span> {result?.score && <b>{result.score[side]}</b>}
        {won && <span class="sr-only"> ({t.won})</span>}
        {tied && <span class={result.score ? "sr-only" : "tied"}>{t.tie}</span>}
      </span>
    );
  });
  const content = [rows[0], !bye && <span class="sr-only"> {t.versus} </span>, rows[1]];
  if (!onOpen || !isPlayable(draw, match)) return <div class="match">{content}</div>;
  return (
    <button type="button" class="match" onClick={() => onOpen(match)}>
      {content}
    </button>
  );
}
