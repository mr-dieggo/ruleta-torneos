import type { BracketText } from "../../i18n/ui";
import { extraMatch, rounds, thirdMatch, type Draw, type Round } from "../../lib/bracket";
import { fill } from "../shared/helpers";
import Match, { type DrawingProps, type DrawProps } from "./Match";

/** Nombre de una ronda. El corto se usa donde ya se ve a qué llave pertenece. */
export function roundName(t: BracketText, draw: Draw, round: Round, short = false): string {
  const same = rounds(draw).filter(({ part }) => part === round.part);
  const n = same.indexOf(round) + 1;
  const left = same.length - n;
  if (round.part === "final") return t.grandFinal;
  if (draw.format === "double" && !short) {
    const names = round.part === "main" ? t.winners : t.losers;
    return left === 0 ? names.final : fill(names.round, { n });
  }
  const named = draw.format === "single" ? t.roundNames[left] : draw.format === "double" && left === 0 && t.roundNames[0];
  return named || fill(t.round, { n });
}

/** Llave de eliminación simple o, en la doble, la de ganadores con la gran final y la de perdedores. */
export default function Bracket(props: DrawingProps) {
  const { t, draw } = props;
  const list = rounds(draw);
  if (draw.format !== "double") return <Columns {...props} list={list} columns={list} />;
  const losers = list.filter(({ part }) => part === "losers");
  return (
    <>
      <section class="part" aria-labelledby="llave-ganadores">
        <h2 id="llave-ganadores">{t.winners.name}</h2>
        <Columns {...props} list={list} columns={list.filter(({ part }) => part !== "losers")} />
      </section>
      {losers.length > 0 && (
        <section class="part" aria-labelledby="llave-perdedores">
          <h2 id="llave-perdedores">{t.losers.name}</h2>
          <Columns {...props} list={list} columns={losers} />
        </section>
      )}
    </>
  );
}

function Columns({ list, columns, round = 0, children, ...props }: DrawingProps & { list: Round[]; columns: Round[] }) {
  const { t, draw } = props;
  const Title = draw.format === "double" ? "h3" : "h2";
  return (
    <div class="rounds">
      {columns.map((column, c) => {
        const index = list.indexOf(column);
        return (
          <section key={index} class={index === round ? "round current" : "round"} aria-label={roundName(t, draw, column)}>
            <Title>{roundName(t, draw, column, true)}</Title>
            <ol>
              {column.matches.map((match, i) => (
                <li key={match} class={lines(columns, c, i)}>
                  <Match {...props} match={match} />
                </li>
              ))}
              {c === columns.length - 1 && <Below {...props} part={column.part} final={column.matches[0]!} />}
            </ol>
            {index === round && children}
          </section>
        );
      })}
    </div>
  );
}

/** Las líneas que unen un partido con el que juega su ganador y con los que lo definen. */
function lines(columns: Round[], c: number, i: number): string {
  const after = columns[c + 1]?.matches.length;
  const shape = !after ? "" : after === columns[c]!.matches.length ? "line-straight" : i % 2 ? "line-up" : "line-down";
  return `${shape} ${c > 0 ? "line-in" : ""}`.trim();
}

/** Bajo la final: el tercer lugar o, en doble eliminación, el segundo partido. */
function Below({ part, final, ...props }: DrawProps & { part: Round["part"]; final: number }) {
  const { t, draw } = props;
  const third = thirdMatch(draw);
  const extra = extraMatch(draw);
  if (part === "main" && third !== null) {
    return (
      <li class="below">
        <h3>{t.third}</h3>
        <Match {...props} match={third} />
      </li>
    );
  }
  if (part !== "final") return null;
  if (extra !== null) {
    return (
      <li class="below">
        <h4>{t.extra}</h4>
        <Match {...props} match={extra} />
      </li>
    );
  }
  return draw.results[final] ? null : (
    <li class="below">
      <p>{t.extraHint}</p>
    </li>
  );
}
