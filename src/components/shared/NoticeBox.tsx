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
  /** Sin esto, no hay nada que deshacer. */
  onUndo?: (() => void) | false;
}

/** Avisa lo que acaba de pasar, junto a donde se hizo, y deja deshacerlo. */
export default function NoticeBox({ t, notice, undoButton, disabled, onUndo }: Props) {
  const copyField = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    copyField.current?.select();
  }, [notice?.id]);
  return (
    <div class="notice" role="status">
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
