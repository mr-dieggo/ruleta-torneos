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

/** Devuelve `false` si el navegador no deja copiar. */
export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

/** Valor del campo con el largo máximo. No recorta mientras se compone una letra (acentos, japonés). */
export function limitedValue(event: TargetedInputEvent<HTMLInputElement>): string {
  const input = event.currentTarget;
  if (!event.isComposing) {
    const short = cut(input.value, MAX_LENGTH);
    if (short !== input.value) input.value = short;
  }
  return input.value;
}

/**
 * Las opciones que se marcaron antes de que cargara la herramienta. Las deja como estaban
 * dibujadas, para que lo marcado y el estado no se contradigan.
 */
export function takeEarlyChoices(): HTMLInputElement[] {
  const inputs = [...document.querySelectorAll<HTMLInputElement>(".names :is([type=radio], [type=checkbox])")];
  const early = inputs.filter((input) => input.checked && !input.defaultChecked);
  for (const input of inputs) input.checked = input.defaultChecked;
  return early;
}

/** Si hay animaciones. Lo decide el script de `Layout.astro`, que avisa los cambios con `motionchange`. */
export const hasMotion = () => document.documentElement.dataset.motion === "on";

export function readSaved(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}
