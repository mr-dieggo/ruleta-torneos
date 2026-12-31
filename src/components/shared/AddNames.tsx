import type { RefObject } from "preact";
import { useState } from "preact/hooks";
import { MAX_TEXT, parseNames } from "../../lib/names";
import { limitedValue } from "./helpers";

interface Props {
  t: { addLabel: string; addHint: string; add: string };
  input: RefObject<HTMLInputElement | null>;
  /** Devuelve `false` si no cabía ninguno: lo escrito se conserva. */
  onAdd: (names: string[]) => boolean;
  onTooLong: () => void;
}

/** Campo para agregar nombres, uno a uno o pegando una lista. */
export default function AddNames({ t, input, onAdd, onTooLong }: Props) {
  // Lo que se alcanzó a escribir antes de que cargara la herramienta no se pierde
  const [draft, setDraft] = useState(() =>
    typeof document === "undefined" ? "" : (document.querySelector<HTMLInputElement>("#nombre-nuevo")?.value ?? ""),
  );
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (onAdd(parseNames(draft))) setDraft("");
        input.current?.focus();
      }}
    >
      <label for="nombre-nuevo">{t.addLabel}</label>
      <div class="add">
        <input
          class="field"
          id="nombre-nuevo"
          ref={input}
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
            if (tooLong) onTooLong();
            else onAdd(parseNames(text));
          }}
        />
        <button type="submit" class="btn btn-line btn-small">
          {t.add}
        </button>
      </div>
      <p id="nombre-ayuda">{t.addHint}</p>
    </form>
  );
}
