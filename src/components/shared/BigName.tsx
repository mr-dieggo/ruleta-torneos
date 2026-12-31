import { labelWidth } from "../../lib/wheel";

/** Ancho en em desde el que el nombre se corta en cualquier letra para no salir de su espacio. */
const LONG_NAME = 20;

/** El nombre de quien ganó, lo más grande que quepa. Va dentro de `.result`. */
export default function BigName({ name }: { name: string }) {
  const width = labelWidth(name);
  return (
    <strong class={width > LONG_NAME ? "long" : undefined} style={{ "--width": width }}>
      {name}
    </strong>
  );
}
