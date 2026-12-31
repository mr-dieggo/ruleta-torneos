import { useLayoutEffect, useMemo, useRef, useState } from "preact/hooks";
import type { WheelText } from "../../i18n/ui";
import { decodeText, parseList } from "../../lib/import-list";
import { encodeNames, NAMES_PREFIX } from "../../lib/link";
import { cleanName, cut, MAX_NAMES, MAX_TEXT } from "../../lib/names";
import { randomIndex, randomInt, shuffle } from "../../lib/random";
import {
  hurryCurve,
  hurryFrom,
  labelSize,
  labelWidth,
  landingTurn,
  pointAt,
  pointerTilt,
  sectorAt,
  sectorPath,
  sectors,
  spinCurve,
  tickTimes,
  type Curve,
  type Sector,
} from "../../lib/wheel";
import {
  decodeLink,
  drawnOrder,
  encodeLink,
  findSame,
  hasProgress,
  inWheel,
  MAX_HISTORY,
  MAX_WEIGHT,
  MODES,
  newEntry,
  readState,
  record,
  restart,
  serializeState,
  weightsOf,
  type Entry,
  type WheelState,
} from "../../lib/wheel-list";
import ActionBar from "../shared/ActionBar";
import AddNames from "../shared/AddNames";
import BigName from "../shared/BigName";
import { copyText, EXAMPLE, fill, hasMotion, limitedValue, newId, readSaved, takeEarlyChoices } from "../shared/helpers";
import MotionButton from "../shared/MotionButton";
import NoticeBox from "../shared/NoticeBox";
import Offer from "../shared/Offer";
import "../shared/tool.css";
import { playSpin, stopSound } from "./sound";
import "./wheel-tool.css";

const STORAGE_KEY = "wheel";
const SOUND_KEY = "wheel-sound";
/** Los datos compartidos van en el fragmento de la URL, que no llega al servidor. */
const LINK_PREFIX = "#w=";
const RADIUS = 300;
const LAPS = 5;
const SPIN_MS = 4500;
/** Lo que tarda en detenerse un giro que se apura. */
const HURRY_MS = 600;
/** Al empezar y al terminar un giro no se atienden toques: así uno doble no lo apura ni empieza otro. */
const DEAF_MS = 500;
/** Al terminar una eliminación, el botón pasa a «Volver a empezar»: más tiempo, para no borrar el final. */
const DEAF_END_MS = 1500;
/** Cuadros con que se dibuja la curva del giro. */
const FRAMES = 90;
/** Sin animación, una pausa breve: así se anuncia también un resultado repetido. */
const STILL_MS = 150;
/** Tiempo para leer el resultado antes de traer la lista que cambió en otra pestaña. */
const HOLD_MS = 5000;
const LABEL_LETTERS = 26;

interface Item extends Entry {
  id: number;
}
type State = WheelState<Item>;

/** `still`: sorteo sin animación. `hold`: resultado a la vista, con la lista por actualizar. */
type Phase = "idle" | "spin" | "still" | "hold";

interface Notice {
  /** Cambia con cada aviso, para que se anuncie aunque el texto se repita. */
  id: number;
  /** Junto al botón que se usó: bajo el campo, bajo los botones de la lista, en la cancha o en el historial. */
  place: "names" | "actions" | "stage" | "history";
  text: string;
  /** Lo que había antes, para deshacer. */
  undo?: Partial<State>;
  /** Texto para copiar a mano cuando el navegador no deja copiar. */
  copy?: string;
}

/** Un giro en marcha. */
interface Run {
  drawn: Sector[];
  from: number;
  to: number;
}

const EMPTY: State = { mode: "normal", weighted: false, items: [], history: [] };

const withIds = (entries: Entry[]): Item[] => entries.map((entry) => ({ ...entry, id: newId() }));

function shorten(name: string): string {
  return Array.from(name).length > LABEL_LETTERS ? `${cut(name, LABEL_LETTERS - 1).trim()}…` : name;
}

function isDamaged(): boolean {
  const saved = readSaved(STORAGE_KEY);
  return saved !== null && readState(saved) === null;
}

interface Props {
  t: WheelText;
  /** Página de los torneos y cuántos participantes caben. */
  brackets: { url: string; max: number };
}

export default function WheelTool({ t, brackets }: Props) {
  const [state, setState] = useState<State>(EMPTY);
  const [turn, setTurn] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [winner, setWinner] = useState<Item | null>(null);
  const [notice, setNoticeState] = useState<Notice | null>(null);
  /** Lista que trae un enlace, a la espera de una decisión, o aviso de que está dañado. */
  const [offer, setOffer] = useState<WheelState | "damaged" | null>(null);
  const [sound, setSound] = useState(false);
  const [canSave, setCanSave] = useState(true);
  const [canExpand, setCanExpand] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const stage = useRef<HTMLDivElement>(null);
  const spinButton = useRef<HTMLButtonElement>(null);
  const addInput = useRef<HTMLInputElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const turning = useRef<SVGGElement>(null);
  const pointer = useRef<SVGPathElement>(null);
  const timer = useRef(0);
  /** El giro que todavía se puede apurar. */
  const run = useRef<Run | null>(null);
  const animations = useRef<Animation[]>([]);
  /** Muestra y anota el resultado del giro en marcha. */
  const land = useRef<(() => void) | null>(null);
  const deafUntil = useRef(0);
  /** El estado más reciente, también para lo que se registró en un dibujo anterior. */
  const latest = useRef(state);
  /** La lista no se puede reemplazar: gira o muestra el resultado. Vale desde el clic, antes de dibujar. */
  const busy = useRef(false);
  /** Archivos que se están leyendo: hasta terminar no se puede girar. */
  const reading = useRef(0);
  /** Otra pestaña guardó cambios mientras tanto. */
  const stale = useRef(false);
  /** Lo último que esta pestaña leyó o guardó. Si lo guardado es distinto, lo cambió otra. */
  const known = useRef<string | null>(null);

  const { mode, weighted, items, history } = state;
  const spinning = phase === "spin" || phase === "still";
  const locked = phase !== "idle";
  const named = items.filter((item) => cleanName(item.name));
  const playing = inWheel(state);
  // Quien acaba de salir en eliminación sigue a la vista, bajo la flecha, hasta el próximo giro
  const shown = useMemo(
    () => items.filter((item) => item.id === winner?.id || inWheel({ ...state, items: [item] }).length > 0),
    [state, winner],
  );
  const wheel = useMemo(() => sectors(weightsOf(weighted, shown)), [weighted, shown]);
  /** En eliminación, ya no quedan nombres entre los que sortear. */
  const finished = named.length >= 2 && playing.length < 2;
  /** A quién se destaca: a quien salió o, al final de una eliminación, a quien queda. */
  const star = (finished ? playing[0] : winner) ?? null;
  const starSector = wheel[shown.findIndex((item) => item.id === star?.id)];
  /** Un sector de menos de 2 grados quedaría tapado por sus propias líneas. */
  const thinStar = starSector && starSector.end - starSector.start < 2 ? starSector : null;
  const ready = playing.length >= 2;
  const line = Math.min(5, 150 / shown.length);
  /** Los resultados, por si se quieren llevar a un torneo. */
  const drawn = useMemo(() => drawnOrder(state), [state]);

  function setNotice(text: string | null, extra?: Partial<Notice>) {
    setNoticeState(text === null ? null : { id: newId(), place: "names", text, ...extra });
  }

  function put(next: State) {
    latest.current = next;
    setState(next);
  }

  function load() {
    busy.current = false;
    stale.current = false;
    setPhase("idle");
    let saved: string | null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      // Sin acceso a lo guardado, sigue la lista que está a la vista
      setCanSave(false);
      return;
    }
    known.current = saved;
    const read = saved === null ? EMPTY : readState(saved);
    if (read) put({ ...read, items: withIds(read.items) });
    // Una lista dañada no se toca hasta que la persona escriba una nueva
    setNotice(read ? null : t.damaged);
    setWinner(null);
  }

  /** Revisa si la dirección trae una lista. Solo reemplaza la actual si está vacía. */
  function readLink() {
    if (!location.hash.startsWith(LINK_PREFIX)) return;
    const shared = decodeLink(location.hash.slice(LINK_PREFIX.length));
    // Sin el fragmento, recargar no vuelve a preguntar
    window.history.replaceState(window.history.state, "", location.pathname + location.search);
    if (!shared) return setOffer("damaged");
    const now = latest.current;
    if (now.items.length === 0 && !isDamaged()) useShared(shared);
    else setOffer(encodeLink(now) === encodeLink(shared) ? null : shared);
  }

  function useShared(shared: WheelState) {
    const now = latest.current;
    setOffer(null);
    change({ ...shared, items: withIds(shared.items), history: now.history }, t.linkUsed, {
      place: "stage",
      undo: now.items.length > 0 ? now : undefined,
    });
  }

  // Antes de que se vea, para que la página no salte
  useLayoutEffect(() => {
    const early = takeEarlyChoices();
    load();
    if (known.current === null) early.forEach((input) => input.click());
    readLink();
    setSound(readSaved(SOUND_KEY) === "1");
    setCanExpand(document.fullscreenEnabled === true);
    const onFullscreen = () => setExpanded(document.fullscreenElement === stage.current);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      if (busy.current) stale.current = true;
      else load();
    };
    // Si se quitan las animaciones a mitad de un giro, sale el resultado
    const onMotion = () => {
      if (hasMotion() || animations.current.length === 0) return;
      stopSound();
      land.current?.();
    };
    document.addEventListener("fullscreenchange", onFullscreen);
    document.addEventListener("motionchange", onMotion);
    addEventListener("storage", onStorage);
    addEventListener("hashchange", readLink);
    return () => {
      document.removeEventListener("fullscreenchange", onFullscreen);
      document.removeEventListener("motionchange", onMotion);
      removeEventListener("storage", onStorage);
      removeEventListener("hashchange", readLink);
      clearTimeout(timer.current);
      stopSound();
    };
  }, []);

  /** Una lista dañada solo se reemplaza por otra con nombres. Devuelve `false` si se conservó. */
  function save(next: WheelState): boolean {
    if (!next.items.some((item) => cleanName(item.name)) && isDamaged()) return false;
    try {
      const text = serializeState(next);
      localStorage.setItem(STORAGE_KEY, text);
      known.current = text;
      setCanSave(true);
    } catch {
      setCanSave(false);
    }
    return true;
  }

  /** Cambia y guarda. Si cambia la ruleta, el resultado deja de valer: la flecha ya marca otra cosa. */
  function change(next: Partial<State>, message: string | null = null, extra?: Partial<Notice>) {
    const full = { ...latest.current, ...next };
    put(full);
    if (next.items || next.mode || next.weighted !== undefined) setWinner(null);
    setNotice(save(full) ? message : t.damaged, extra);
  }

  /** Cambia el modo o los pesos. Si había algo que deshacer, se conserva. */
  function changeSetting(next: Partial<Pick<State, "mode" | "weighted">>) {
    if (!notice?.undo) return change(next);
    // Con el mismo `id` no se vuelve a anunciar ni se mueve la página
    change(next, notice.text, { id: notice.id, place: notice.place, undo: { ...notice.undo, ...next } });
  }

  function changeItem(id: number, next: Partial<Item>) {
    change({ items: items.map((item) => (item.id === id ? { ...item, ...next } : item)) });
  }

  /** Devuelve `false` si no cabía ninguno. */
  function add(entries: Entry[], message: string | null = null, place: Notice["place"] = "names"): boolean {
    if (entries.length === 0) return true;
    const now = latest.current;
    // Las filas que quedaron en blanco no ocupan lugar
    const kept = now.items.filter((item) => cleanName(item.name));
    const room = MAX_NAMES - kept.length;
    const left = entries.length - room;
    const text = left > 0 ? fill(t.full, { max: MAX_NAMES, count: left }) : message;
    if (room <= 0) {
      setNotice(text, { place });
      return false;
    }
    const added = withIds(entries.slice(0, room));
    change({ items: [...kept, ...added], weighted: now.weighted || added.some((item) => item.weight > 1) }, text, {
      place,
    });
    return true;
  }

  const addNames = (names: string[]) => add(names.map((name) => newEntry(name)));

  async function importFile(file: File) {
    while (busy.current) await new Promise((resolve) => setTimeout(resolve, 200));
    reading.current++;
    const text = file.size > MAX_TEXT ? null : await file.arrayBuffer().then(
      (buffer) => decodeText(new Uint8Array(buffer)),
      () => null,
    );
    reading.current--;
    const csv = /\.csv$/i.test(file.name) || file.type === "text/csv";
    const entries = text === null ? null : parseList(text, csv);
    if (entries === null) return setNotice(fill(t.badFile, { size: MAX_TEXT / 1000 }), { place: "actions" });
    if (entries.length === 0) setNotice(t.emptyFile, { place: "actions" });
    else add(entries, fill(t.imported, { count: entries.length }), "actions");
  }

  function remove(index: number) {
    change({ items: items.filter((_, i) => i !== index) });
    // El foco pasa a la fila que ocupa el lugar, o al campo para agregar
    requestAnimationFrame(() => {
      const buttons = list.current?.querySelectorAll<HTMLButtonElement>("button");
      (buttons?.[Math.min(index, buttons.length - 1)] ?? addInput.current)?.focus();
    });
  }

  /** Para las acciones cuyo botón desaparece: el foco no se pierde. */
  const focusUndo = () => requestAnimationFrame(() => undoButton.current?.focus());

  /** A «Girar» o, si no está porque faltan nombres, al campo para agregarlos. Espera a que se dibuje el cambio. */
  const focusMain = () =>
    requestAnimationFrame(() => {
      const button = spinButton.current;
      (button?.checkVisibility() ? button : addInput.current)?.focus();
    });

  function startOver(place: Notice["place"]) {
    // El segundo toque de uno doble ya sería «Girar», y quitaría «Deshacer»
    deafUntil.current = performance.now() + DEAF_MS;
    change(restart(state), mode === "accumulation" ? t.pointsCleared : t.allBack, { place, undo: state });
  }

  async function copy(text: string, message: string, place: Notice["place"]) {
    if (await copyText(text)) setNotice(message, { place });
    else setNotice(t.copyByHand, { place, copy: text });
  }

  /** Mueve la ruleta y la flecha. La posición final ya está puesta debajo, en el estilo. */
  function animate({ drawn, from, to }: Run, ms: number, curve: Curve) {
    const ticks = tickTimes(drawn, from, to, ms, curve);
    const turns = Array.from({ length: FRAMES + 1 }, (_, i) => ({
      transform: `rotate(${from + (to - from) * curve(i / FRAMES)}deg)`,
    }));
    const tilts = pointerTilt(ticks, ms).map(({ at, angle }) => ({ offset: at, transform: `rotate(${angle}deg)` }));
    stopAnimations();
    animations.current = [turning.current!.animate(turns, ms), pointer.current!.animate(tilts, ms)];
    if (sound) playSpin(ticks, ms);
  }

  function stopAnimations() {
    for (const animation of animations.current) animation.cancel();
    animations.current = [];
  }

  function landIn(ms: number) {
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => land.current?.(), ms);
  }

  /** Un segundo toque: la ruleta se detiene antes, en el mismo lugar. */
  function hurry({ drawn, from, to }: Run) {
    const passed = Number(animations.current[0]!.currentTime);
    if (passed < DEAF_MS || SPIN_MS - passed < HURRY_MS) return;
    run.current = null;
    const current = from + (to - from) * spinCurve(passed / SPIN_MS);
    animate({ drawn, from: hurryFrom(current, to), to }, HURRY_MS, hurryCurve);
    landIn(HURRY_MS);
  }

  function spin() {
    if (run.current) return hurry(run.current);
    if (busy.current || reading.current > 0 || performance.now() < deafUntil.current) return;
    if (finished) return startOver("stage");
    if (!ready) return;
    busy.current = true;
    const moves = hasMotion();
    const weights = weightsOf(weighted, playing);
    const drawn = sectors(weights);
    const next = landingTurn(drawn[randomIndex(weights)]!, turn, moves ? LAPS : 0, randomInt(1001) / 1000);
    setNotice(null);
    setWinner(null);
    setPhase(moves ? "spin" : "still");
    setTurn(next);
    land.current = () => {
      land.current = null;
      run.current = null;
      clearTimeout(timer.current);
      stopAnimations();
      // Se anuncia el sector que quedó bajo la flecha, no el sorteado por separado
      const landed = playing[sectorAt(drawn, next)]!;
      const result = record(state, landed);
      deafUntil.current = performance.now() + (inWheel(result).length < 2 ? DEAF_END_MS : DEAF_MS);
      put(result);
      setWinner(landed);
      // El aviso de otra pestaña puede llegar tarde: se compara con lo guardado
      stale.current ||= readSaved(STORAGE_KEY) !== known.current;
      busy.current = stale.current;
      setPhase(stale.current ? "hold" : "idle");
      if (!stale.current) return save(result);
      recordInSaved(landed);
      timer.current = window.setTimeout(load, HOLD_MS);
    };
    if (moves) {
      run.current = { drawn, from: turn, to: next };
      animate(run.current, SPIN_MS, spinCurve);
    } else if (sound) playSpin([], STILL_MS);
    landIn(moves ? SPIN_MS : STILL_MS);
  }

  /** Otra pestaña cambió la lista durante el giro: el resultado se anota en esa lista, sin pisarla. */
  function recordInSaved(landed: Item) {
    const saved = readSaved(STORAGE_KEY);
    const other = saved === null ? null : readState(saved);
    if (!other) return;
    save(record(other, findSame(other, landed) ?? landed));
  }

  function toggleSound() {
    const on = !sound;
    setSound(on);
    if (!on) stopSound();
    else if (!spinning) playSpin([], 0);
    try {
      localStorage.setItem(SOUND_KEY, on ? "1" : "0");
    } catch {
      // Sin almacenamiento, vale hasta cerrar la página
    }
  }

  function toggleExpanded() {
    // Si el navegador lo rechaza, la ruleta sigue igual en la página
    const change = document.fullscreenElement ? document.exitFullscreen() : stage.current?.requestFullscreen();
    change?.catch(() => {});
  }

  function resultText() {
    if (star) return [`${finished ? t.last : t.result} `, <BigName name={cleanName(star.name)} />];
    if (spinning) return t.spinning;
    if (ready) return t.ready;
    return finished ? t.allOut : t.needTwo;
  }

  /** Lo que cambia según el modo, debajo del botón. */
  function progressText(): string | null {
    if (mode === "accumulation" && winner) {
      const wins = items.find((item) => item.id === winner.id)?.wins ?? 0;
      return fill(t.points, { name: shorten(cleanName(winner.name)), count: wins });
    }
    if (mode !== "elimination" || !hasProgress(state)) return null;
    if (playing.length > 1) return fill(t.left, { count: playing.length });
    return winner && `${t.result} ${shorten(cleanName(winner.name))}.`;
  }

  const noticeAt = (place: Notice["place"]) => {
    const here = notice?.place === place ? notice : null;
    const undo = here?.undo;
    return (
      <NoticeBox
        t={t}
        notice={here}
        undoButton={undoButton}
        disabled={locked}
        follow={place === "actions" || place === "stage"}
        onUndo={
          undo &&
          (() => {
            change(undo);
            if (place === "names" || place === "actions") addInput.current?.focus();
            else focusMain();
          })
        }
      />
    );
  };

  return (
    <>
      <div class="tool">
        <Offer
          t={t}
          text={offer && (offer === "damaged" ? offer : fill(t.linkOffer, { count: offer.items.length }))}
          disabled={locked}
          onUse={() => {
            if (offer && offer !== "damaged") useShared(offer);
            focusMain();
          }}
          onClose={() => {
            setOffer(null);
            focusMain();
          }}
        />

        <div class="stage floor-teal" ref={stage}>
          <div class="stage-top">
            <h1>{t.heading}</h1>
            <div>
              <button type="button" class="site-link" onClick={toggleSound}>
                {sound ? t.soundOff : t.soundOn}
              </button>
              <MotionButton t={t} />
              {/* Si no se puede usar, se oculta sin quitarlo: así la ruleta no se mueve al cargar */}
              <button type="button" class={canExpand ? "site-link" : "site-link invisible"} onClick={toggleExpanded}>
                {expanded ? t.collapse : t.expand}
              </button>
            </div>
          </div>
          <p class="result" role="status">
            {resultText()}
          </p>
          {!ready && !finished && (
            <a
              class="btn btn-fill to-names"
              href="#nombre-nuevo"
              onClick={(event) => {
                event.preventDefault();
                addInput.current?.focus();
              }}
            >
              {t.addNames}
            </a>
          )}
          <svg
            class="wheel"
            viewBox="-310 -310 660 620"
            role="img"
            aria-label={fill(t.drawing, { count: shown.length })}
            onClick={() => !finished && spin()}
          >
            <g
              class="turning"
              ref={turning}
              style={turn ? { transform: `rotate(${turn}deg)` } : undefined}
            >
              {shown.map((item, i) => {
                const sector = wheel[i]!;
                const name = shorten(cleanName(item.name));
                const place = pointAt(sector.mid, RADIUS * 0.93);
                const size = labelSize(sector, labelWidth(name), RADIUS);
                return (
                  <g key={item.id} class={star?.id === item.id ? "winner" : finished ? "gone" : undefined}>
                    <path d={sectorPath(sector, RADIUS)} stroke-width={line} />
                    {star?.id === item.id && (
                      <path class="paint" d={sectorPath(sector, RADIUS)} stroke-width={line} />
                    )}
                    <text
                      font-size={size}
                      dy="0.33em"
                      transform={`translate(${place.x} ${place.y}) rotate(${sector.mid - 90})`}
                    >
                      {name}
                    </text>
                  </g>
                );
              })}
              {thinStar && <path class="thin" d={sectorPath(thinStar, RADIUS)} />}
            </g>
            <circle class="rim" r={RADIUS} />
            <circle class="hub" r={RADIUS * 0.12} />
            <path class="pointer" ref={pointer} d="M293 0L345 -26V26Z" />
          </svg>
          <button
            type="button"
            class={`btn spin ${phase === "spin" ? "btn-line" : "btn-fill"}`}
            ref={spinButton}
            aria-disabled={phase !== "spin" && (locked || !(ready || finished))}
            onClick={spin}
            // Con Enter apretado, el navegador repite el clic sin parar
            onKeyDown={(event) => event.repeat && event.key === "Enter" && event.preventDefault()}
          >
            {phase === "spin" ? t.hurry : finished ? t.restart : t.spin}
          </button>
          <p class="progress" role="status">
            {progressText()}
          </p>
          {noticeAt("stage")}
        </div>

        <section class="names floor-orange" aria-labelledby="nombres-titulo">
          <div class="names-top">
            <h2 id="nombres-titulo">{t.names}</h2>
            <p>{fill(t.count, { count: named.length, max: MAX_NAMES })}</p>
          </div>
          <div role="status">{!canSave && <p class="warning">{t.unsaved}</p>}</div>
          <fieldset disabled={locked}>
            <legend class="sr-only">{t.names}</legend>

            <AddNames t={t} input={addInput} onAdd={addNames} onTooLong={() => setNotice(t.tooLong)} />

            {noticeAt("names")}

            <fieldset class="modes" aria-describedby="modo-ayuda">
              <legend>{t.mode}</legend>
              <div>
                {MODES.map((value) => (
                  <label key={value}>
                    <input
                      type="radio"
                      class="sr-only"
                      name="modo"
                      checked={mode === value}
                      onChange={() => changeSetting({ mode: value })}
                    />
                    <span>{t.modes[value].name}</span>
                  </label>
                ))}
              </div>
              <p id="modo-ayuda">{t.modes[mode].text}</p>
            </fieldset>

            {items.length > 0 && (
              <>
                <div class="check">
                  <label>
                    <input
                      type="checkbox"
                      checked={weighted}
                      aria-describedby={weighted ? "peso-ayuda" : undefined}
                      onChange={(event) => changeSetting({ weighted: event.currentTarget.checked })}
                    />
                    {t.useWeights}
                  </label>
                  {weighted && <p id="peso-ayuda">{fill(t.weightHint, { max: MAX_WEIGHT })}</p>}
                </div>
                <ul ref={list}>
                  {items.map((item, i) => {
                    const label = cleanName(item.name) || i + 1;
                    const out = mode === "elimination" && item.out;
                    return (
                      <li key={item.id} class={out ? "out" : undefined}>
                        <input
                          class="field"
                          value={item.name}
                          autocomplete="off"
                          aria-label={fill(t.nameLabel, { n: i + 1 })}
                          aria-describedby={out ? `salio-${item.id}` : undefined}
                          onInput={(event) => changeItem(item.id, { name: limitedValue(event) })}
                        />
                        {out && <span id={`salio-${item.id}`}>{t.out}</span>}
                        {mode === "accumulation" && (
                          <span>
                            <span class="sr-only">{fill(t.points, { name: label, count: item.wins })}</span>
                            <b aria-hidden="true">{item.wins}</b>
                          </span>
                        )}
                        {weighted && (
                          <input
                            class="field weight"
                            type="number"
                            inputMode="numeric"
                            min={1}
                            max={MAX_WEIGHT}
                            value={item.weight}
                            aria-label={fill(t.weightLabel, { name: label })}
                            onInput={(event) => {
                              const weight = Math.min(Math.trunc(Number(event.currentTarget.value)), MAX_WEIGHT);
                              // Mientras se escribe puede quedar vacío o a medias: vale el peso anterior
                              if (weight >= 1 && weight !== item.weight) changeItem(item.id, { weight });
                            }}
                            onBlur={(event) => (event.currentTarget.value = String(item.weight))}
                          />
                        )}
                        <button type="button" aria-label={fill(t.remove, { name: label })} onClick={() => remove(i)}>
                          <svg viewBox="0 0 20 20" aria-hidden="true">
                            <path d="M4 4L16 16M16 4L4 16" />
                          </svg>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}

            <div class="actions">
              {items.length === 0 && !notice?.undo && (
                <button
                  type="button"
                  class="btn btn-line btn-small"
                  onClick={() => {
                    addNames(EXAMPLE);
                    addInput.current?.focus();
                  }}
                >
                  {t.example}
                </button>
              )}
              {hasProgress(state) && (
                <button
                  type="button"
                  class="btn btn-line btn-small"
                  onClick={() => {
                    startOver("actions");
                    focusUndo();
                  }}
                >
                  {t.restart}
                </button>
              )}
              {items.length > 0 && (
                <button
                  type="button"
                  class="btn btn-line btn-small"
                  onClick={() => change({ items: shuffle(items) }, t.shuffled, { place: "actions" })}
                >
                  {t.shuffle}
                </button>
              )}
              {named.length > 0 && (
                <button
                  type="button"
                  class="btn btn-line btn-small"
                  onClick={() =>
                    copy(location.origin + location.pathname + LINK_PREFIX + encodeLink(state), t.linkCopied, "actions")
                  }
                >
                  {t.share}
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
              {items.length > 0 && (
                <button
                  type="button"
                  class="btn btn-line btn-small"
                  onClick={() => {
                    change({ items: [] }, t.cleared, { place: "actions", undo: state });
                    focusUndo();
                  }}
                >
                  {t.clear}
                </button>
              )}
            </div>
            {noticeAt("actions")}
            <p id="importar-ayuda">{t.importHint}</p>
            <input
              type="file"
              hidden
              ref={fileInput}
              accept=".txt,.csv,text/plain,text/csv"
              onChange={(event) => {
                const input = event.currentTarget;
                const file = input.files?.[0];
                if (file) void importFile(file);
                // Permite elegir el mismo archivo otra vez
                input.value = "";
              }}
            />
          </fieldset>
          {ready && (
            <ActionBar
              main={spinButton}
              label={phase === "spin" ? t.hurry : t.spin}
              disabled={phase !== "spin" && locked}
              onClick={() => {
                spinButton.current?.focus({ preventScroll: true });
                stage.current?.scrollIntoView();
                spin();
              }}
            />
          )}
        </section>
      </div>

      {/* Fuera de la herramienta, para que la cancha fija no lo tape */}
      {(history.length > 0 || notice?.place === "history") && (
        <section class="history floor-yellow" aria-labelledby="historial-titulo">
          <h2 id="historial-titulo">{t.history}</h2>
          {noticeAt("history")}
          {history.length > 0 && (
            <>
              <div class="actions">
                <button
                  type="button"
                  class="btn btn-line btn-small"
                  onClick={() => copy(history.join("\n"), t.historyCopied, "history")}
                >
                  {t.copy}
                </button>
                {drawn.length >= 2 && (
                  <a
                    class="btn btn-line btn-small"
                    href={brackets.url + NAMES_PREFIX + encodeNames(drawn.slice(0, brackets.max))}
                    aria-describedby="torneo-ayuda"
                  >
                    {t.toBracket}
                  </a>
                )}
                <button
                  type="button"
                  class="btn btn-line btn-small"
                  disabled={locked}
                  onClick={() => {
                    change({ history: [] }, t.historyCleared, { place: "history", undo: { history } });
                    focusUndo();
                  }}
                >
                  {t.clearHistory}
                </button>
              </div>
              {drawn.length >= 2 && (
                <p id="torneo-ayuda">
                  {t.toBracketHint} {drawn.length > brackets.max && fill(t.toBracketFull, { max: brackets.max })}
                </p>
              )}
              {history.length === MAX_HISTORY && <p>{fill(t.historyFull, { max: MAX_HISTORY })}</p>}
              <ol reversed>
                {history.map((name, i) => (
                  <li key={i}>
                    <b>{i + 1}</b> {name}
                  </li>
                )).reverse()}
              </ol>
            </>
          )}
        </section>
      )}
    </>
  );
}
