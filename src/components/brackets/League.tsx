import { entrants, rounds } from "../../lib/bracket";
import type { Standing } from "../../lib/standings";
import { fill } from "../shared/helpers";
import { roundName } from "./Bracket";
import Match, { type DrawProps } from "./Match";

const COLUMNS = ["played", "won", "tied", "lost", "difference", "points"] as const;

/** Una ronda del calendario y la tabla de posiciones. La vista previa no lleva tabla. */
export default function League({ round = 0, table, ...props }: DrawProps & { table?: Standing[] }) {
  const { t, draw, names } = props;
  const current = rounds(draw)[round]!;
  const playing = new Set(current.matches.flatMap((match) => entrants(draw, match)));
  const resting = draw.slots.find((player) => !playing.has(player));
  return (
    <div class="league">
      <section aria-labelledby="ronda-liga">
        <h2 id="ronda-liga">{roundName(t, draw, current)}</h2>
        <ol>
          {current.matches.map((match) => (
            <li key={match}>
              <Match {...props} match={match} />
            </li>
          ))}
        </ol>
        {typeof resting === "number" && <p>{fill(t.resting, { name: names[resting]! })}</p>}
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
