import type { BracketText } from "../../i18n/ui";
import { entrants, isBye, isPlayable, rounds, thirdMatch, type Draw } from "../../lib/bracket";
import { fill } from "../shared/helpers";

interface Props {
  t: BracketText;
  draw: Draw;
  /** Nombre de cada participante, en el orden de la lista. */
  names: string[];
  /** Ronda que se ve en pantallas chicas, donde no cabe la llave completa. */
  round?: number;
  /** Sin esto, la llave es solo una vista previa. */
  onOpen?: (match: number) => void;
}

/** Contando desde la final: 0 es la final, 1 las semifinales. */
export function roundName(t: BracketText, round: number, total: number): string {
  return t.roundNames[total - 1 - round] ?? fill(t.round, { n: round + 1 });
}

export default function Bracket({ t, draw, names, round = 0, onOpen }: Props) {
  const list = rounds(draw);
  const third = thirdMatch(draw);
  return (
    <div class="rounds">
      {list.map((matches, r) => (
        <section key={r} class={r === round ? "round current" : "round"} aria-labelledby={`ronda-${r}`}>
          <h2 id={`ronda-${r}`}>{roundName(t, r, list.length)}</h2>
          <ol>
            {matches.map((match) => (
              <li key={match}>
                <Match {...{ t, draw, names, match, onOpen }} />
              </li>
            ))}
            {third !== null && r === list.length - 1 && (
              <li class="third">
                <h3>{t.third}</h3>
                <Match {...{ t, draw, names, match: third, onOpen }} />
              </li>
            )}
          </ol>
        </section>
      ))}
    </div>
  );
}

function Match({ t, draw, names, match, onOpen }: Omit<Props, "round"> & { match: number }) {
  const result = draw.results[match];
  const bye = isBye(draw, match);
  const rows = entrants(draw, match).map((player, side) => {
    const won = result?.winner === side;
    if (player === null) {
      return (
        <span key={side} class="row open">
          {bye ? t.bye : t.tbd}
        </span>
      );
    }
    return (
      <span key={side} class={won ? "row won" : "row"}>
        <span class="name">{names[player]}</span> {result?.score && <b>{result.score[side]}</b>}
        {won && <span class="sr-only"> ({t.won})</span>}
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
