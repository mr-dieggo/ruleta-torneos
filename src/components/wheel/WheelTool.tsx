import type { TargetedInputEvent } from "preact";
import { useEffect, useMemo, useRef, useState } from "preact/hooks";
import type { WheelText } from "../../i18n/ui";
import { cleanName, cut, MAX_LENGTH, MAX_NAMES, MAX_TEXT, parseNames, readNames, serializeNames } from "../../lib/names";
import { randomInt, shuffle } from "../../lib/random";
import { labelSize, labelWidth, landingTurn, pointAt, sectorAt, sectorPath, sectors } from "../../lib/wheel";
import "./wheel-tool.css";

const STORAGE_KEY = "wheel";
const RADIUS = 300;
const LAPS = 6;
const SPIN_MS = 4500;
/** Sin animación, una pausa breve: así se anuncia también un resultado repetido. */
const STILL_MS = 150;
/** Tiempo para leer el resultado antes de traer la lista que cambió en otra pestaña. */
const HOLD_MS = 5000;
const LABEL_LETTERS = 26;
/** Ancho en em desde el que el resultado se corta en cualquier letra para no salir de su espacio. */
const LONG_NAME = 20;
const EXAMPLE = ["Cata", "Benja", "Javi", "Nico", "Fran", "Seba", "Anto", "Mati"];

interface Item {
  id: number;
  name: string;
}

/** `still`: sorteo sin animación. `hold`: resultado a la vista, con la lista por actualizar. */
type Phase = "idle" | "spin" | "still" | "hold";

interface Notice {
  /** Cambia con cada aviso, para que se anuncie aunque el texto se repita. */
  id: number;
  text: string;
  /** Lista anterior, para deshacer un borrado. */
  undo?: Item[];
}

let lastId = 0;
const toItems = (names: string[]): Item[] => names.map((name) => ({ id: ++lastId, name }));

const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key]));

function shorten(name: string): string {
  return Array.from(name).length > LABEL_LETTERS ? `${cut(name, LABEL_LETTERS - 1).trim()}…` : name;
}

/** Valor del campo con el largo máximo. No recorta mientras se compone una letra (acentos, japonés). */
function limitedValue(event: TargetedInputEvent<HTMLInputElement>): string {
  const input = event.currentTarget;
  if (!event.isComposing) {
    const short = cut(input.value, MAX_LENGTH);
    if (short !== input.value) input.value = short;
  }
  return input.value;
}

export default function WheelTool({ t }: { t: WheelText }) {
  const [items, setItems] = useState<Item[]>([]);
  const [draft, setDraft] = useState("");
  const [turn, setTurn] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const [winner, setWinner] = useState<Item | null>(null);
  const [notice, setNoticeState] = useState<Notice | null>(null);
  const [canSave, setCanSave] = useState(true);
  const [canExpand, setCanExpand] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const stage = useRef<HTMLDivElement>(null);
  const addInput = useRef<HTMLInputElement>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const timer = useRef(0);
  /** La lista no se puede reemplazar: gira o muestra el resultado. Vale desde el clic, antes de dibujar. */
  const busy = useRef(false);
  /** Otra pestaña guardó cambios mientras tanto. */
  const stale = useRef(false);

  const spinning = phase === "spin" || phase === "still";
  const locked = phase !== "idle";
  const active = useMemo(
    () => items.map((item) => ({ ...item, name: cleanName(item.name) })).filter((item) => item.name),
    [items],
  );
  const wheel = useMemo(() => sectors(active.map(() => 1)), [active]);
  const ready = active.length >= 2;

  function setNotice(text: string | null, undo?: Item[]) {
    setNoticeState(text === null ? null : { id: ++lastId, text, undo });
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
    const names = saved === null ? [] : readNames(saved);
    if (names) setItems(toItems(names));
    // Una lista dañada no se toca hasta que la persona escriba una nueva
    setNotice(names ? null : t.damaged);
    setWinner(null);
  }

  useEffect(() => {
    load();
    setCanExpand(document.fullscreenEnabled === true);
    const onFullscreen = () => setExpanded(document.fullscreenElement === stage.current);
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return;
      if (busy.current) stale.current = true;
      else load();
    };
    document.addEventListener("fullscreenchange", onFullscreen);
    addEventListener("storage", onStorage);
    return () => {
      removeEventListener("storage", onStorage);
      document.removeEventListener("fullscreenchange", onFullscreen);
      clearTimeout(timer.current);
    };
  }, []);

  useEffect(() => {
    if (notice?.undo) undoButton.current?.focus();
  }, [notice]);

  /** Cambia y guarda la lista. El resultado anterior deja de valer: la flecha ya marca otra cosa. */
  function change(next: Item[], message: string | null = null, undo?: Item[]) {
    setItems(next);
    setWinner(null);
    setNotice(message, undo);
    try {
      localStorage.setItem(STORAGE_KEY, serializeNames(next.map((item) => item.name)));
      setCanSave(true);
    } catch {
      setCanSave(false);
    }
  }

  /** Devuelve `false` si no cabía ninguno. */
  function add(names: string[]): boolean {
    if (names.length === 0) return true;
    // Las filas que quedaron en blanco no ocupan lugar
    const kept = items.filter((item) => cleanName(item.name));
    const room = MAX_NAMES - kept.length;
    const left = names.length - room;
    const message = left > 0 ? fill(t.full, { max: MAX_NAMES, count: left }) : null;
    if (room <= 0) {
      setNotice(message);
      return false;
    }
    change([...kept, ...toItems(names.slice(0, room))], message);
    return true;
  }

  function remove(index: number) {
    change(items.filter((_, i) => i !== index));
    // El foco pasa a la fila que ocupa el lugar, o al campo para agregar
    requestAnimationFrame(() => {
      const buttons = list.current?.querySelectorAll<HTMLButtonElement>("button");
      (buttons?.[Math.min(index, buttons.length - 1)] ?? addInput.current)?.focus();
    });
  }

  function spin() {
    if (busy.current || !ready) return;
    busy.current = true;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const target = wheel[randomInt(active.length)]!;
    const next = landingTurn(target, turn, still ? 0 : LAPS, randomInt(1001) / 1000);
    setNotice(null);
    setWinner(null);
    setPhase(still ? "still" : "spin");
    setTurn(next);
    timer.current = window.setTimeout(() => {
      // Se anuncia el sector que quedó bajo la flecha, no el sorteado por separado
      setWinner(active[sectorAt(wheel, next)]!);
      busy.current = stale.current;
      setPhase(stale.current ? "hold" : "idle");
      if (stale.current) timer.current = window.setTimeout(load, HOLD_MS);
    }, still ? STILL_MS : SPIN_MS);
  }

  function toggleExpanded() {
    // Si el navegador lo rechaza, la ruleta sigue igual en la página
    const change = document.fullscreenElement ? document.exitFullscreen() : stage.current?.requestFullscreen();
    change?.catch(() => {});
  }

  return (
    <div class="wheel-tool">
      <div class="stage floor-teal" ref={stage}>
        <div class="stage-top">
          <h1>{t.heading}</h1>
          {canExpand && (
            <button type="button" class="site-link" onClick={toggleExpanded}>
              {expanded ? t.collapse : t.expand}
            </button>
          )}
        </div>
        <p class="result" role="status">
          {winner ? (
            <>
              {t.result}{" "}
              <strong
                class={labelWidth(winner.name) > LONG_NAME ? "long" : undefined}
                style={{ "--width": labelWidth(winner.name) }}
              >
                {winner.name}
              </strong>
            </>
          ) : spinning ? (
            t.spinning
          ) : ready ? (
            t.ready
          ) : (
            t.needTwo
          )}
        </p>
        <svg
          class="wheel"
          viewBox="-310 -310 660 620"
          role="img"
          aria-label={fill(t.drawing, { count: active.length })}
          onClick={spin}
        >
          <g
            class="turning"
            style={turn ? { transform: `rotate(${turn}deg)`, transitionDuration: phase === "spin" ? `${SPIN_MS}ms` : "0ms" } : undefined}
          >
            {active.map((item, i) => {
              const sector = wheel[i]!;
              const name = shorten(item.name);
              const place = pointAt(sector.mid, RADIUS * 0.93);
              const size = labelSize(sector, labelWidth(name), RADIUS);
              return (
                <g key={item.id} class={winner?.id === item.id ? "winner" : undefined}>
                  <path d={sectorPath(sector, RADIUS)} stroke-width={Math.min(5, 150 / active.length)} />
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
          </g>
          <circle class="rim" r={RADIUS} />
          <circle class="hub" r={RADIUS * 0.12} />
          <path class="pointer" d="M293 0L345 -26V26Z" />
        </svg>
        <button type="button" class="btn btn-fill spin" aria-disabled={locked || !ready} onClick={spin}>
          {t.spin}
        </button>
      </div>

      <section class="names floor-orange" aria-labelledby="nombres-titulo">
        <div class="names-top">
          <h2 id="nombres-titulo">{t.names}</h2>
          <p>{fill(t.count, { count: active.length, max: MAX_NAMES })}</p>
        </div>
        <div role="status">{!canSave && <p class="warning">{t.unsaved}</p>}</div>
        <fieldset disabled={locked}>
          <legend class="sr-only">{t.names}</legend>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (add(parseNames(draft))) setDraft("");
              addInput.current?.focus();
            }}
          >
            <label for="nombre-nuevo">{t.addLabel}</label>
            <div class="add">
              <input
                id="nombre-nuevo"
                ref={addInput}
                value={draft}
                autocomplete="off"
                enterkeyhint="enter"
                aria-describedby="nombre-ayuda"
                onInput={(event) => setDraft(limitedValue(event))}
                onPaste={(event) => {
                  const text = event.clipboardData?.getData("text") ?? "";
                  const tooLong = text.length > MAX_TEXT;
                  if (!tooLong && !/[\r\n]/.test(text.trim())) return;
                  event.preventDefault();
                  if (tooLong) setNotice(t.tooLong);
                  else add(parseNames(text));
                }}
              />
              <button type="submit" class="btn btn-line btn-small">
                {t.add}
              </button>
            </div>
            <p id="nombre-ayuda">{t.addHint}</p>
          </form>

          <div class="notice" role="status">
            {notice && <p key={notice.id}>{notice.text}</p>}
            {notice?.undo && (
              <button
                type="button"
                class="btn btn-line btn-small"
                ref={undoButton}
                onClick={() => {
                  change(notice.undo!);
                  addInput.current?.focus();
                }}
              >
                {t.undo}
              </button>
            )}
          </div>

          {items.length === 0 ? (
            !notice?.undo && (
              <button
                type="button"
                class="btn btn-line btn-small"
                onClick={() => {
                  add(EXAMPLE);
                  addInput.current?.focus();
                }}
              >
                {t.example}
              </button>
            )
          ) : (
            <>
              <ul ref={list}>
                {items.map((item, i) => (
                  <li key={item.id}>
                    <input
                      value={item.name}
                      autocomplete="off"
                      aria-label={fill(t.nameLabel, { n: i + 1 })}
                      onInput={(event) => {
                        const name = limitedValue(event);
                        change(items.map((other) => (other.id === item.id ? { ...other, name } : other)));
                      }}
                    />
                    <button
                      type="button"
                      aria-label={fill(t.remove, { name: cleanName(item.name) || i + 1 })}
                      onClick={() => remove(i)}
                    >
                      <svg viewBox="0 0 20 20" aria-hidden="true">
                        <path d="M4 4L16 16M16 4L4 16" />
                      </svg>
                    </button>
                  </li>
                ))}
              </ul>
              <div class="actions">
                <button
                  type="button"
                  class="btn btn-line btn-small"
                  onClick={() => change(shuffle(items), t.shuffled)}
                >
                  {t.shuffle}
                </button>
                <button
                  type="button"
                  class="btn btn-line btn-small"
                  onClick={() => change([], t.cleared, items)}
                >
                  {t.clear}
                </button>
              </div>
            </>
          )}
        </fieldset>
      </section>
    </div>
  );
}
