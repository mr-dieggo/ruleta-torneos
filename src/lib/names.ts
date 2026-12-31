export const MAX_NAMES = 100;
export const MAX_LENGTH = 60;
/** Tope para textos pegados o guardados, con holgura sobre la lista más larga posible. */
export const MAX_TEXT = 100_000;

/** Marcas invisibles que cambian el orden de lectura o no ocupan espacio, y medios emojis sueltos. */
const HIDDEN = /[\p{Cs}\u00AD\u200B\u200E\u200F\u202A-\u202E\u2060-\u206F\u061C\uFEFF\uFFF9-\uFFFB]/gu;
/** Algo que se ve: ni control, ni espacio, ni marca suelta, ni relleno en blanco. */
const VISIBLE = /[^\p{Cc}\p{Cf}\p{Cs}\p{Z}\p{M}\u115F\u1160\u2800\u3164\uFFA0]/u;

const graphemes = new Intl.Segmenter(undefined, { granularity: "grapheme" });

/** Recorta a `max` caracteres sin partir emojis compuestos, banderas ni letras con acento. */
export function cut(text: string, max: number): string {
  if (text.length <= max) return text;
  let kept = "";
  let count = 0;
  for (const { segment } of graphemes.segment(text)) {
    count += Array.from(segment).length;
    if (count > max) break;
    kept += segment;
  }
  return kept;
}

/** Un nombre en una sola línea, sin espacios de sobra y con largo máximo. Vacío si no se vería. */
export function cleanName(text: string): string {
  const line = text.replace(HIDDEN, "").replace(/[\s\p{Cc}]+/gu, " ").trim();
  const name = cut(line, MAX_LENGTH).trim();
  return VISIBLE.test(name) ? name : "";
}

/** Un nombre por línea; las líneas vacías se ignoran. */
export function parseNames(text: string): string[] {
  return text.split(/\r\n|\r|\n/).map(cleanName).filter(Boolean);
}
