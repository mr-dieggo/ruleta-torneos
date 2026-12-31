import type { TargetedInputEvent } from "preact";
import { cut, MAX_LENGTH } from "../../lib/names";

/** Nombres de muestra, los mismos de la portada. */
export const EXAMPLE = ["Cata", "Benja", "Javi", "Nico", "Fran", "Seba", "Anto", "Mati"];

let lastId = 0;
/** Número que no se repite en la página, para distinguir filas y avisos. */
export const newId = () => ++lastId;

/** Reemplaza las llaves de un texto, como `{name}`. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key]));

/** Valor del campo con el largo máximo. No recorta mientras se compone una letra (acentos, japonés). */
export function limitedValue(event: TargetedInputEvent<HTMLInputElement>): string {
  const input = event.currentTarget;
  if (!event.isComposing) {
    const short = cut(input.value, MAX_LENGTH);
    if (short !== input.value) input.value = short;
  }
  return input.value;
}

export function readSaved(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
