import type { RefObject } from "preact";
import { useEffect, useState } from "preact/hooks";

interface Props {
  /** El botón principal, en la cancha. */
  main: RefObject<HTMLButtonElement | null>;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}

/** En pantallas chicas, repite el botón principal al pie mientras el de la cancha no está a la vista. */
export default function ActionBar({ main, label, disabled, onClick }: Props) {
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => setShown(entries.at(-1)!.intersectionRatio < 0.5), {
      threshold: 0.5,
    });
    observer.observe(main.current!);
    return () => observer.disconnect();
  }, []);
  return (
    <div class={`action-bar floor-teal ${shown ? "shown" : ""}`}>
      <button type="button" class="btn btn-fill" aria-disabled={disabled} onClick={onClick}>
        {label}
      </button>
    </div>
  );
}
