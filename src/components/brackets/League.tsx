import { entrants, rounds, type Round } from "../../lib/bracket";
import type { Standing } from "../../lib/standings";
import { fill } from "../shared/helpers";
import { roundName } from "./Bracket";
import Match, { type DrawingProps, type DrawProps } from "./Match";

const COLUMNS = ["played", "won", "tied", "lost", "difference", "points"] as const;

/** Todas las rondas, para imprimir. */
export function Schedule(props: DrawProps) {
  return (
    <div class="league schedule">
      {rounds(props.draw).map((games, i) => (
        <section key={i}>
          <h2>{roundName(props.t, props.draw, games)}</h2>
          <Games {...props} games={games} />
        </section>
      ))}
    </div>
  );
}

function Games({ games, ...props }: DrawProps & { games: Round }) {
  const { t, draw, names } = props;
  const playing = new Set(games.matches.flatMap((match) => entrants(draw, match)));
  const resting = draw.slots.find((player) => !playing.has(player));
  return (
    <>
      <ol>
        {games.matches.map((match) => (
          <li key={match}>
            <Match {...props} match={match} />
          </li>
        ))}
      </ol>
      {typeof resting === "number" && <p>{fill(t.resting, { name: names[resting]! })}</p>}
    </>
  );
}

/** Una ronda del calendario y la tabla de posiciones. La vista previa no lleva tabla. */
export default function League({ round = 0, table, children, ...props }: DrawingProps & { table?: Standing[] }) {
  const { t, draw, names } = props;
  const current = rounds(draw)[round]!;
  return (
    <div class="league">
      <section aria-labelledby="ronda-liga">
        <h2 id="ronda-liga">{roundName(t, draw, current)}</h2>
        <Games {...props} games={current} />
        {children}
      </section>
      {table && (
        <section aria-labelledby="tabla-titulo">
          <h2 id="tabla-titulo">{t.table}</h2>
          <table>
            <thead>
              <tr>
                <th scope="col">
                  <span class="sr-only">{t.place}</span>
                </th>
                <th scope="col">
                  <span class="sr-only">{t.player}</span>
                </th>
                {COLUMNS.map((column) => (
                  <th key={column} scope="col">
                    <span aria-hidden="true">{t.columns[column].short}</span>
                    <span class="sr-only">{t.columns[column].name}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.map((row) => (
                <tr key={row.player}>
                  <td>{row.place}</td>
                  <th scope="row">{names[row.player]}</th>
                  {COLUMNS.map((column) => (
                    <td key={column}>
                      {column === "difference" && row.difference > 0 && "+"}
                      {column === "difference" ? String(row.difference).replace("-", "−") : row[column]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p aria-hidden="true">
            {COLUMNS.map((column) => `${t.columns[column].short}: ${t.columns[column].name.toLowerCase()}`).join(" · ")}
          </p>
          <p>{t.tableHint}</p>
        </section>
      )}
    </div>
  );
}
