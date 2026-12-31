import { render } from "preact";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import type { BracketText } from "../../i18n/ui";
import {
  bracketSize,
  createDraw,
  decodeLink,
  currentRound,
  decodeNew,
  dependents,
  encodeLink,
  entrants,
  extraMatch,
  FORMATS,
  isBye,
  MAX_PLAYERS,
  MIN_PLAYERS,
  MIN_THIRD,
  nextRound,
  PAIRINGS,
  pending,
  podium,
  readTournament,
  rounds,
  serializeTournament,
  setResult,
  thirdMatch,
  type Draw,
  type Result,
  type Tournament,
} from "../../lib/bracket";
import { NAMES_PREFIX } from "../../lib/link";
import { cleanName, MAX_TEXT } from "../../lib/names";
import { standings } from "../../lib/standings";
import ActionBar from "../shared/ActionBar";
import AddNames from "../shared/AddNames";
import BigName from "../shared/BigName";
import { copyText, EXAMPLE, fill, limitedValue, newId, readSaved, takeEarlyChoices } from "../shared/helpers";
import MotionButton from "../shared/MotionButton";
import NoticeBox from "../shared/NoticeBox";
import Offer from "../shared/Offer";
import "../shared/tool.css";
import Bracket, { roundName } from "./Bracket";
import League, { Schedule } from "./League";
import ResultDialog from "./ResultDialog";
import "./bracket-tool.css";

const STORAGE_KEY = "bracket";
/** Los datos compartidos van en el fragmento de la URL, que no llega al servidor. */
const LINK_PREFIX = "#t=";
/** Lo que cabe en un mensaje de Discord. Un enlace más largo se puede cortar al enviarlo. */
const LONG_LINK = 2000;

interface Player {
  id: number;
  name: string;
}
type State = Tournament<Player>;

interface Notice {
  /** Cambia con cada aviso, para que se anuncie aunque el texto se repita. */
  id: number;
  text: string;
  /** Lo que había antes, para deshacer. */
  undo?: State;
  copy?: string;
}

const EMPTY: State = { format: "single", players: [], pairing: "random", third: false, draw: null };

const withIds = (names: string[]): Player[] => names.map((name) => ({ id: newId(), name }));
const withoutIds = (state: State): Tournament => ({ ...state, players: state.players.map(({ name }) => name) });
const isNamed = ({ name }: Player) => cleanName(name) !== "";

function isDamaged(): boolean {
  const saved = readSaved(STORAGE_KEY);
  return saved !== null && readTournament(saved) === null;
}

/** Quiénes quedaron en el primer, segundo y tercer lugar. En la liga puede haber más de uno. */
function places(draw: Draw | null): number[][] {
  if (draw?.format !== "league") return (draw ? podium(draw) : [null, null, null]).map((player) => (player === null ? [] : [player]));
  const table = pending(draw) === 0 ? standings(draw) : [];
  return [1, 2, 3].map((place) => table.filter((row) => row.place === place).map(({ player }) => player));
}

export default function BracketTool({ t }: { t: BracketText }) {
  const [state, setState] = useState<State>(EMPTY);
  const [notice, setNoticeState] = useState<Notice | null>(null);
  /** El de compartir e importar va aparte, para no quitar «Deshacer». */
  const [fileNotice, setFileNoticeState] = useState<Notice | null>(null);
  /** Torneo que trae un enlace o un archivo, a la espera de una decisión, o aviso de que está dañado. */
  const [offer, setOffer] = useState<Tournament | "damaged" | null>(null);
  /** Partido que se está anotando. */
  const [editing, setEditing] = useState<number | null>(null);
  /** Ronda a la vista: en la liga, siempre; en una llave, en pantallas chicas. */
  const [round, setRound] = useState(0);
  const [canSave, setCanSave] = useState(true);

  const result = useRef<HTMLParagraphElement>(null);
  const roundNav = useRef<HTMLDivElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const bracket = useRef<HTMLDivElement>(null);
  const addInput = useRef<HTMLInputElement>(null);
  const startButton = useRef<HTMLButtonElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const offerBox = useRef<HTMLDivElement>(null);
  const printed = useRef<HTMLDivElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  /** Nombre que se está corrigiendo, como estaba antes. */
  const before = useRef("");
  /** El estado más reciente, también para lo que se registró en un dibujo anterior. */
  const latest = useRef(state);
  /** Lo último que esta pestaña leyó o guardó. Si lo guardado es distinto, lo cambió otra. */
  const known = useRef<string | null>(null);

  const { format, players, third, draw } = state;
  const league = format === "league";
  // En una liga juegan todos contra todos: no hay a quién separar
  const pairings = league ? PAIRINGS.filter((value) => value !== "seeds") : PAIRINGS;
  const pairing = league && state.pairing === "seeds" ? "list" : state.pairing;
  const named = players.filter(isNamed);
  const names = (draw ? players : named).map((player) => cleanName(player.name));
  const ready = named.length >= MIN_PLAYERS;
  const [first, second, thirdPlace] = useMemo(() => places(draw), [draw]) as [number[], number[], number[]];
  const table = useMemo(() => (draw && league ? standings(draw) : undefined), [draw]);

  /** La llave antes de empezar. Si se sortea, solo muestra su forma. */
  const secret = !ready || pairing === "random";
  const preview = useMemo(
    () => (draw ? null : createDraw(ready ? named.length : MIN_THIRD, { format, pairing: secret ? "list" : pairing, third })),
    [draw, named.length, format, pairing, third],
  );

  function setNotice(text: string | null, undo?: State) {
    setNoticeState(text === null ? null : { id: newId(), text, undo });
    setFileNoticeState(null);
  }

  const setFileNotice = (text: string, copy?: string) => setFileNoticeState({ id: newId(), text, copy });

  function put(next: State) {
    latest.current = next;
    setState(next);
  }

  function load(message: string | null = null) {
    let saved: string | null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      // Sin acceso a lo guardado, sigue el torneo que está a la vista
      setCanSave(false);
      return;
    }
    known.current = saved;
    // Al cerrarla así, el navegador devuelve el foco al partido
    document.querySelector<HTMLDialogElement>("dialog[open]")?.close();
    setEditing(null);
    const read = saved === null ? null : readTournament(saved);
    // Un torneo dañado no se toca hasta que la persona escriba uno nuevo
    if (saved !== null && !read) return setNotice(t.damaged);
    put(read ? { ...read, players: withIds(read.players) } : EMPTY);
    if (read?.draw) setRound(currentRound(read.draw));
    setNotice(message);
  }

  /** Revisa si la dirección trae un torneo o los nombres para uno nuevo. */
  function readLink() {
    const { hash, pathname, search } = location;
    const isNew = hash.startsWith(NAMES_PREFIX);
    if (!isNew && !hash.startsWith(LINK_PREFIX)) return;
    // Sin el fragmento, recargar no vuelve a preguntar
    history.replaceState(history.state, "", pathname + search);
    const shared = isNew ? decodeNew(hash.slice(NAMES_PREFIX.length)) : decodeLink(hash.slice(LINK_PREFIX.length));
    if (shared) receive(shared);
    else setOffer("damaged");
  }

  /** Solo reemplaza el torneo actual sin preguntar si está vacío. Devuelve `false` si hay que decidir. */
  function receive(shared: Tournament): boolean {
    const now = latest.current;
    const same = encodeLink(withoutIds(now)) === encodeLink(shared);
    if ((same || (!now.players.some(isNamed) && !isDamaged())) && useShared(shared)) return true;
    setOffer(shared);
    return false;
  }

  /** Devuelve `false` si el torneo cambió en otra pestaña: hay que volver a decidir. */
  function useShared(shared: Tournament): boolean {
    const now = latest.current;
    const undo = now.players.some(isNamed) && encodeLink(withoutIds(now)) !== encodeLink(shared) ? now : undefined;
    if (!change({ ...shared, players: withIds(shared.players) }, t.linkUsed, undo)) return false;
    setOffer(null);
    setEditing(null);
    if (shared.draw) setRound(currentRound(shared.draw));
    return true;
  }

  const focusStage = () => requestAnimationFrame(() => (latest.current.draw ? bracket : startButton).current?.focus());

  async function share() {
    const link = location.origin + location.pathname + LINK_PREFIX + encodeLink(withoutIds(latest.current));
    if (!(await copyText(link))) setFileNotice(t.copyByHand, link);
    else setFileNotice(link.length > LONG_LINK ? t.linkLong : t.linkCopied);
  }

  function exportFile() {
    const url = URL.createObjectURL(new Blob([serializeTournament(withoutIds(latest.current))], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = t.fileName;
    link.click();
    // La descarga puede empezar después del clic
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }

  async function importFile(file: File) {
    const text = file.size > MAX_TEXT ? "" : await file.text().catch(() => "");
    const read = readTournament(text);
    if (!read || read.players.length === 0) return setFileNotice(fill(t.badFile, { size: MAX_TEXT / 1000 }));
    setFileNoticeState(null);
    if (receive(read)) focusStage();
    else requestAnimationFrame(() => offerBox.current?.querySelector("button")?.focus());
  }

  // Antes de que se vea, para que la página no salte
  useLayoutEffect(() => {
    const early = takeEarlyChoices();
    load();
    if (known.current === null) early.forEach((input) => input.click());
    readLink();
  }, []);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      // Lo que se estaba anotando ya no vale: se avisa por qué se cerró
      load(document.querySelector("dialog[open]") ? t.changedElsewhere : null);
    };
    // En la liga solo se ve una ronda: al imprimir van todas
    const onPrint = () => {
      const { draw, players } = latest.current;
      if (draw?.format !== "league") return;
      render(<Schedule t={t} draw={draw} names={players.map(({ name }) => cleanName(name))} />, printed.current!);
    };
    const onPrinted = () => render(null, printed.current!);
    addEventListener("storage", onStorage);
    addEventListener("hashchange", readLink);
    addEventListener("beforeprint", onPrint);
    addEventListener("afterprint", onPrinted);
    return () => {
      removeEventListener("storage", onStorage);
      removeEventListener("hashchange", readLink);
      removeEventListener("beforeprint", onPrint);
      removeEventListener("afterprint", onPrinted);
    };
  }, []);

  /** Un torneo dañado solo se reemplaza por otro con participantes. Devuelve `false` si se conservó. */
  function save(next: State): boolean {
    if (!next.players.some(isNamed) && isDamaged()) return false;
    try {
      const text = serializeTournament(withoutIds(next));
      localStorage.setItem(STORAGE_KEY, text);
      known.current = text;
      setCanSave(true);
    } catch {
      setCanSave(false);
    }
    return true;
  }

  /** Cambia y guarda. Devuelve `false` si otra pestaña cambió el torneo antes: se muestra ese. */
  function change(next: Partial<State>, message: string | null = null, undo?: State): boolean {
    const full = { ...latest.current, ...next };
    let saved: string | null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      // Sin saber qué hay guardado, cambia solo lo que está a la vista
      setCanSave(false);
      put(full);
      setNotice(message, undo);
      return true;
    }
    // El aviso de otra pestaña puede no llegar, por ejemplo si esta estaba suspendida
    if (saved !== known.current) {
      load(t.changedElsewhere);
      return false;
    }
    put(full);
    setNotice(save(full) ? message : t.damaged, undo);
    return true;
  }

  function addPlayers(added: string[]): boolean {
    if (added.length === 0) return true;
    // Las filas que quedaron en blanco no ocupan lugar
    const kept = latest.current.players.filter(isNamed);
    const room = MAX_PLAYERS - kept.length;
    const left = added.length - room;
    const text = left > 0 ? fill(t.full, { max: MAX_PLAYERS, count: left }) : null;
    if (room <= 0) {
      setNotice(text);
      return false;
    }
    return change({ players: [...kept, ...withIds(added.slice(0, room))] }, text);
  }

  /** Cambia cómo se arma la llave. Si había algo que deshacer, se conserva. */
  function changeSetting(next: Partial<Pick<State, "format" | "pairing" | "third">>) {
    change(next, notice?.undo ? notice.text : null, notice?.undo);
  }

  function rename(id: number, name: string) {
    // Con la llave armada, un nombre vacío no se guarda: al salir del campo vuelve el anterior
    if (draw && !cleanName(name)) return;
    change({ players: players.map((player) => (player.id === id ? { ...player, name } : player)) });
  }

  /** Mueve el foco a un botón de una fila, cuando la lista ya cambió. */
  function focusRow(index: number, selector: string) {
    requestAnimationFrame(() => {
      const rows = list.current?.children;
      const row = rows?.[Math.min(index, rows.length - 1)];
      const button = row?.querySelector<HTMLElement>(`${selector}:enabled`) ?? row?.querySelector<HTMLElement>("button:enabled");
      (button ?? addInput.current)?.focus();
    });
  }

  function move(index: number, by: -1 | 1) {
    const next = [...players];
    [next[index], next[index + by]] = [next[index + by]!, next[index]!];
    if (change({ players: next })) focusRow(index + by, by < 0 ? ".up" : ".down");
  }

  function start() {
    if (!ready) return;
    const next = createDraw(named.length, { format, pairing, third });
    if (!change({ players: named, draw: next })) return;
    setRound(currentRound(next));
    requestAnimationFrame(() => {
      bracket.current?.focus({ preventScroll: true });
      result.current?.scrollIntoView({ block: "nearest" });
    });
  }

  /** Para las acciones que se pueden deshacer: su botón desaparece y el foco no se pierde. */
  function changeWithUndo(next: Partial<State>, message: string): boolean {
    const changed = change(next, message, state);
    if (changed) requestAnimationFrame(() => undoButton.current?.focus());
    return changed;
  }

  function record(match: number, value: Result | null) {
    if (!draw) return;
    const cleared = value?.winner === draw.results[match]?.winner ? 0 : dependents(draw, match).length;
    const next = setResult(draw, match, value);
    const saved = change({ draw: next }, cleared > 0 ? fill(t.resultsCleared, { count: cleared }) : null, cleared > 0 ? state : undefined);
    if (saved && places(next)[0]!.length > 0 && first.length === 0) {
      requestAnimationFrame(() => result.current?.scrollIntoView({ block: "center" }));
    } else if (saved && nextRound(draw, round) === null) {
      // Si con este terminó la ronda, que se vea el botón para seguir
      requestAnimationFrame(() => nextButton.current?.scrollIntoView({ block: "nearest" }));
    }
  }

  const join = (some: number[]) => some.map((player) => names[player]).join(", ");

  function resultText() {
    if (first.length === 1) return [`${t.champion} `, <BigName name={names[first[0]!]!} />];
    if (first.length > 1) return fill(t.shared, { names: join(first) });
    if (draw) return fill(t.left, { count: pending(draw) });
    if (!ready) return t.needTwo;
    const count = pending(preview!);
    // El segundo partido de la gran final se juega solo si hace falta
    return fill(t.ready, { count: format === "double" ? `${count}–${count + 1}` : count });
  }

  function detailText(): string {
    if (!draw) {
      if (league) return ready ? fill(t.roundCount, { count: rounds(preview!).length }) : "";
      const byes = ready ? bracketSize(named.length) - named.length : 0;
      return byes > 0 ? fill(t.byes, { count: byes }) : "";
    }
    if (first.length === 0) return t.hint;
    const text: string[] = [];
    if (second.length > 0) text.push(fill(t.second, { name: join(second) }));
    if (thirdPlace.length > 0) text.push(fill(t.thirdPlace, { name: join(thirdPlace) }));
    else if (thirdMatch(draw) !== null) text.push(fill(t.left, { count: pending(draw) }));
    return text.join(" ");
  }

  function matchTitle(match: number): string {
    if (match === thirdMatch(draw!)) return t.third;
    if (match === extraMatch(draw!)) return `${t.grandFinal}. ${t.extra}`;
    const round = all.find(({ matches }) => matches.includes(match))!;
    const played = round.matches.filter((id) => !isBye(draw!, id));
    const name = roundName(t, draw!, round);
    return round.matches.length === 1 && !league ? name : `${name}. ${fill(t.match, { n: played.indexOf(match) + 1 })}`;
  }

  const all = draw ? rounds(draw) : [];
  const pair = draw && editing !== null ? entrants(draw, editing) : null;
  const next = draw && nextRound(draw, round);

  const noticeBox = (
    <NoticeBox
      t={t}
      notice={notice}
      undoButton={undoButton}
      onUndo={
        notice?.undo &&
        (() => {
          const back = notice.undo!;
          if (!change(back)) return;
          if (back.draw) setRound(currentRound(back.draw));
          requestAnimationFrame(() => (back.draw ? bracket : addInput).current?.focus());
        })
      }
    />
  );

  const Drawing = league ? League : Bracket;

  return (
    <div class={`tool bracket-tool ${draw ? "playing" : ""} ${league ? "is-league" : ""}`}>
      <Offer
        t={t}
        box={offerBox}
        text={offer && (offer === "damaged" ? offer : fill(t.linkOffer, { count: offer.players.length }))}
        onUse={() => {
          if (offer && offer !== "damaged") useShared(offer);
          focusStage();
        }}
        onClose={() => {
          setOffer(null);
          focusStage();
        }}
      />

      <div class="stage floor-teal">
        <div class="stage-top">
          <h1>{t.heading}</h1>
          <div class="screen-only">
            <MotionButton t={t} />
          </div>
        </div>
        <p class="result" role="status" ref={result}>
          {resultText()}
        </p>
        <p class={first.length > 0 ? "detail" : "detail screen-only"}>{detailText()}</p>
        {draw ? (
          <>
            {noticeBox}
            <div class="round-nav" ref={roundNav}>
              {([-1, 1] as const).map((by) => {
                const end = round + by < 0 || round + by >= all.length;
                return (
                  <button
                    key={by}
                    type="button"
                    aria-label={by < 0 ? t.previous : t.next}
                    aria-disabled={end}
                    onClick={() => !end && setRound(round + by)}
                  >
                    <svg viewBox="0 0 20 20" aria-hidden="true">
                      <path d={by < 0 ? "M13 3L6 10L13 17" : "M7 3L14 10L7 17"} />
                    </svg>
                  </button>
                );
              })}
              <p role="status">{roundName(t, draw, all[round]!)}</p>
            </div>
          </>
        ) : (
          <button type="button" class="btn btn-fill start" ref={startButton} aria-disabled={!ready} onClick={start}>
            {t.start}
          </button>
        )}
        <div
          class="bracket"
          ref={bracket}
          data-size={draw && !league ? draw.slots.length : undefined}
          role="region"
          aria-label={!draw ? t.preview : league ? t.calendar : t.bracket}
          tabIndex={0}
        >
          {draw ? (
            <Drawing t={t} draw={draw} names={names} round={round} table={table} onOpen={setEditing}>
              {next !== null && (
                <button
                  type="button"
                  class="btn btn-fill next-round"
                  ref={nextButton}
                  onClick={() => {
                    setRound(next);
                    bracket.current?.focus({ preventScroll: true });
                    roundNav.current?.scrollIntoView({ block: "nearest" });
                  }}
                >
                  {fill(t.goRound, { name: roundName(t, draw, all[next]!) })}
                </button>
              )}
            </Drawing>
          ) : (
            <div aria-hidden={secret}>
              <Drawing t={t} draw={preview!} names={secret ? preview!.slots.map(() => t.drawn) : names} />
            </div>
          )}
        </div>
        <div class="print-only" ref={printed} />
      </div>

      <section class="names floor-yellow" aria-labelledby="participantes-titulo">
        <div class="names-top">
          <h2 id="participantes-titulo">{t.players}</h2>
          <p>{fill(t.count, { count: named.length, max: MAX_PLAYERS })}</p>
        </div>
        <div role="status">{!canSave && <p class="warning">{t.unsaved}</p>}</div>

        {!draw && (
          <fieldset>
            <legend class="sr-only">{t.players}</legend>
            <AddNames t={t} input={addInput} onAdd={addPlayers} onTooLong={() => setNotice(t.tooLong)} />
            {noticeBox}
            <fieldset class="modes" aria-describedby="formato-ayuda">
              <legend>{t.format}</legend>
              <div>
                {FORMATS.map((value) => (
                  <label key={value}>
                    <input
                      type="radio"
                      class="sr-only"
                      name="formato"
                      checked={format === value}
                      onChange={() => changeSetting({ format: value })}
                    />
                    <span>{t.formats[value].name}</span>
                  </label>
                ))}
              </div>
              <p id="formato-ayuda">{t.formats[format].text}</p>
            </fieldset>
            <fieldset class="modes" aria-describedby="cruces-ayuda">
              <legend>{t.pairing}</legend>
              <div>
                {pairings.map((value) => (
                  <label key={value}>
                    <input
                      type="radio"
                      class="sr-only"
                      name="cruces"
                      checked={pairing === value}
                      onChange={() => changeSetting({ pairing: value })}
                    />
                    <span>{t.pairings[value].name}</span>
                  </label>
                ))}
              </div>
              <p id="cruces-ayuda">{t.pairings[pairing].text}</p>
            </fieldset>
            {format === "single" && named.length >= MIN_THIRD && (
              <div class="check">
                <label>
                  <input
                    type="checkbox"
                    checked={third}
                    onChange={(event) => changeSetting({ third: event.currentTarget.checked })}
                  />
                  {t.useThird}
                </label>
              </div>
            )}
          </fieldset>
        )}

        {draw && <p class="fix">{t.fixNames}</p>}
        {players.length > 0 && (
          <ul ref={list}>
            {players.map((player, i) => {
              const label = cleanName(player.name) || i + 1;
              return (
                <li key={player.id}>
                  {!draw && pairing !== "random" && <b aria-hidden="true">{i + 1}</b>}
                  <input
                    class="field"
                    value={player.name}
                    autocomplete="off"
                    aria-label={fill(t.nameLabel, { n: i + 1 })}
                    onInput={(event) => rename(player.id, limitedValue(event))}
                    onFocus={() => (before.current = player.name)}
                    onBlur={(event) => {
                      if (!draw || cleanName(event.currentTarget.value)) return;
                      event.currentTarget.value = before.current;
                      rename(player.id, before.current);
                    }}
                  />
                  {!draw && pairing !== "random" && (
                    <>
                      <button
                        type="button"
                        class="up"
                        disabled={i === 0}
                        aria-label={fill(t.up, { name: label })}
                        onClick={() => move(i, -1)}
                      >
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M3 13L10 6L17 13" />
                        </svg>
                      </button>
                      <button
                        type="button"
                        class="down"
                        disabled={i === players.length - 1}
                        aria-label={fill(t.down, { name: label })}
                        onClick={() => move(i, 1)}
                      >
                        <svg viewBox="0 0 20 20" aria-hidden="true">
                          <path d="M3 7L10 14L17 7" />
                        </svg>
                      </button>
                    </>
                  )}
                  {!draw && (
                    <button
                      type="button"
                      class="remove"
                      aria-label={fill(t.remove, { name: label })}
                      onClick={() => {
                        if (change({ players: players.filter(({ id }) => id !== player.id) })) focusRow(i, ".remove");
                      }}
                    >
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M4 4L16 16M16 4L4 16" />
                      </svg>
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        )}

        <div class="actions">
          {draw ? (
            <>
              <button
                type="button"
                class="btn btn-line btn-small"
                aria-describedby="cambiar-ayuda"
                onClick={() => changeWithUndo({ draw: null }, t.drawCleared)}
              >
                {t.edit}
              </button>
              {draw.results.some(Boolean) && (
                <button
                  type="button"
                  class="btn btn-line btn-small"
                  onClick={() => {
                    const empty = { ...draw, results: draw.results.map(() => null) };
                    if (changeWithUndo({ draw: empty }, t.allCleared)) setRound(currentRound(empty));
                  }}
                >
                  {t.restart}
                </button>
              )}
            </>
          ) : (
            <>
              {players.length === 0 && !notice?.undo && (
                <button
                  type="button"
                  class="btn btn-line btn-small"
                  onClick={() => {
                    addPlayers(EXAMPLE);
                    addInput.current?.focus();
                  }}
                >
                  {t.example}
                </button>
              )}
              {players.length > 0 && (
                <button
                  type="button"
                  class="btn btn-line btn-small"
                  onClick={() => changeWithUndo({ players: [] }, t.cleared)}
                >
                  {t.clear}
                </button>
              )}
            </>
          )}
        </div>
        {draw && <p id="cambiar-ayuda">{t.editHint}</p>}

        <div class="actions">
          {named.length > 0 && (
            <button type="button" class="btn btn-line btn-small" onClick={share}>
              {t.share}
            </button>
          )}
          {draw && (
            <button type="button" class="btn btn-line btn-small" onClick={() => print()}>
              {t.print}
            </button>
          )}
          {named.length > 0 && (
            <button type="button" class="btn btn-line btn-small" onClick={exportFile}>
              {t.exportFile}
            </button>
          )}
          <button
            type="button"
            class="btn btn-line btn-small"
            aria-describedby="importar-ayuda"
            onClick={() => fileInput.current?.click()}
          >
            {t.importFile}
          </button>
        </div>
        <NoticeBox t={t} notice={fileNotice} follow />
        <p id="importar-ayuda">{t.importHint}</p>
        <input
          type="file"
          hidden
          ref={fileInput}
          accept=".json,application/json"
          onChange={(event) => {
            const input = event.currentTarget;
            const file = input.files?.[0];
            if (file) void importFile(file);
            // Permite elegir el mismo archivo otra vez
            input.value = "";
          }}
        />
        {!draw && ready && <ActionBar main={startButton} label={t.start} onClick={start} />}
      </section>

      {draw && editing !== null && pair && pair[0] !== null && pair[1] !== null && (
        <ResultDialog
          key={editing}
          t={t}
          title={matchTitle(editing)}
          names={[names[pair[0]]!, names[pair[1]]!]}
          result={draw.results[editing] ?? null}
          ties={league}
          dependents={dependents(draw, editing).length}
          onSave={(value) => record(editing, value)}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
