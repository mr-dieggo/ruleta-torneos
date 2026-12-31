import type { RefObject } from "preact";
import { useEffect, useRef } from "preact/hooks";

interface Props {
  t: { copyText: string; undo: string };
  notice: {
    /** Cambia con cada aviso, para que se anuncie aunque el texto se repita. */
    id: number;
    text: string;
    /** Texto para copiar a mano cuando el navegador no deja copiar. */
    copy?: string;
  } | null;
  undoButton?: RefObject<HTMLButtonElement | null>;
  disabled?: boolean;
  /** Si queda bajo el borde de la pantalla, la mueve lo justo para que se vea. */
  follow?: boolean;
  /** Sin esto, no hay nada que deshacer. */
  onUndo?: (() => void) | false;
}

/** Avisa lo que acaba de pasar, junto a donde se hizo, y deja deshacerlo. */
export default function NoticeBox({ t, notice, undoButton, disabled, follow, onUndo }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const copyField = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    copyField.current?.select();
    if (follow && notice) box.current?.scrollIntoView({ block: "nearest" });
  }, [notice?.id]);
  return (
    <div class="notice" role="status" ref={box}>
      {notice && (
        <>
          <p key={notice.id}>{notice.text}</p>
          {notice.copy && <textarea ref={copyField} readOnly rows={3} aria-label={t.copyText} value={notice.copy} />}
          {onUndo && (
            <button type="button" class="btn btn-line btn-small" ref={undoButton} disabled={disabled} onClick={onUndo}>
              {t.undo}
            </button>
          )}
        </>
      )}
    </div>
  );
}
