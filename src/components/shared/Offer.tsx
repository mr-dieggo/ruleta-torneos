import type { RefObject } from "preact";

interface Props {
  t: { linkDamaged: string; linkUse: string; linkKeep: string; close: string };
  /** Qué trae el enlace o el archivo, `"damaged"` si no se pudo leer, o nada. */
  text: string | null;
  box?: RefObject<HTMLDivElement | null>;
  disabled?: boolean;
  onUse: () => void;
  onClose: () => void;
}

/** Pregunta antes de reemplazar lo que ya había. */
export default function Offer({ t, text, box, disabled, onUse, onClose }: Props) {
  const damaged = text === "damaged";
  return (
    <div class="offer floor-yellow" role="status" ref={box}>
      {text && (
        <>
          <p>{damaged ? t.linkDamaged : text}</p>
          {!damaged && (
            <button type="button" class="btn btn-line btn-small" disabled={disabled} onClick={onUse}>
              {t.linkUse}
            </button>
          )}
          <button type="button" class="btn btn-line btn-small" onClick={onClose}>
            {damaged ? t.close : t.linkKeep}
          </button>
        </>
      )}
    </div>
  );
}
