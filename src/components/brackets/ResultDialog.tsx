import { useEffect, useRef, useState } from "preact/hooks";
import type { BracketText } from "../../i18n/ui";
import { MAX_SCORE, type Result, type Side } from "../../lib/bracket";
import { fill } from "../shared/helpers";

interface Props {
  t: BracketText;
  title: string;
  names: [string, string];
  result: Result | null;
  /** Si el partido puede terminar empatado, como en la liga. */
  ties: boolean;
  /** Resultados que se borran si cambia quién gana. */
  dependents: number;
  onSave: (result: Result | null) => void;
  onClose: () => void;
}

const SIDES = [0, 1] as const;
const DIGITS = String(MAX_SCORE).length;

export default function ResultDialog({ t, title, names, result, ties, dependents, onSave, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  /** `null` es un empate; `undefined`, que falta marcarlo. */
  const [winner, setWinner] = useState<Side | null | undefined>(result?.winner);
  /** Lo que marcó la persona, sin contar lo que se marca solo por el marcador. */
  const picked = useRef(winner);
  const [score, setScore] = useState<[string, string]>([
    String(result?.score?.[0] ?? ""),
    String(result?.score?.[1] ?? ""),
  ]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => dialog.current?.showModal(), []);

  /** Al cerrar así, el navegador devuelve el foco al partido. */
  const close = () => dialog.current?.close();

  function changeScore(side: Side, text: string) {
    const next: [string, string] = [...score];
    next[side] = text;
    setScore(next);
    setError(null);
    // Gana el marcador más alto. Si gana el más bajo, o hay que desempatar, se marca a mano
    const [a, b] = next.map(Number) as [number, number];
    if (!next[0] || !next[1]) setWinner(picked.current);
    else if (a !== b) setWinner(a > b ? 0 : 1);
    else setWinner(ties ? null : picked.current);
  }

  function pick(value: Side | null) {
    picked.current = value;
    setWinner(value);
    setError(null);
  }

  function submit() {
    if (winner === undefined) return setError(ties ? t.pickResult : t.pickWinner);
    if (Boolean(score[0]) !== Boolean(score[1])) return setError(t.bothScores);
    if (winner === null && Number(score[0]) !== Number(score[1])) return setError(t.tieScores);
    onSave({ winner, score: score[0] ? [Number(score[0]), Number(score[1])] : null });
    close();
  }

  return (
    <dialog class="result-dialog floor-yellow" ref={dialog} aria-labelledby="partido-titulo" onClose={onClose}>
      <form
        novalidate
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
      >
        <h2 id="partido-titulo">{title}</h2>
        <fieldset aria-describedby="marcador-ayuda">
          <legend>{t.whoWon}</legend>
          {SIDES.map((side) => (
            <div key={side} class="side">
              <label>
                <input
                  type="radio"
                  class="sr-only"
                  name="ganador"
                  checked={winner === side}
                  onChange={() => pick(side)}
                />
                <span>{names[side]}</span>
              </label>
              <input
                class="field"
                inputMode="numeric"
                autocomplete="off"
                value={score[side]}
                aria-label={fill(t.score, { name: names[side] })}
                onInput={(event) => {
                  const input = event.currentTarget;
                  input.value = input.value.replace(/\D/g, "").slice(0, DIGITS);
                  changeScore(side, input.value);
                }}
              />
            </div>
          ))}
          {ties && (
            <label class="tie">
              <input type="radio" class="sr-only" name="ganador" checked={winner === null} onChange={() => pick(null)} />
              <span>{t.tie}</span>
            </label>
          )}
        </fieldset>
        <p id="marcador-ayuda">{ties ? t.leagueHint : t.scoreHint}</p>
        {dependents > 0 && <p class="strong">{fill(t.willClear, { count: dependents })}</p>}
        <p class="strong" role="alert">
          {error}
        </p>
        <div class="actions">
          <button type="submit" class="btn btn-line btn-small">
            {dependents > 0 && winner !== result?.winner ? fill(t.saveAndClear, { count: dependents }) : t.save}
          </button>
          {result && (
            <button
              type="button"
              class="btn btn-line btn-small"
              onClick={() => {
                onSave(null);
                close();
              }}
            >
              {t.clearResult}
            </button>
          )}
          <button type="button" class="btn btn-line btn-small" onClick={close}>
            {t.cancel}
          </button>
        </div>
      </form>
    </dialog>
  );
}
