import { parseNames } from "./names";

/** Tope del código de un enlace, con holgura sobre la lista o el torneo más largo posible. */
const MAX_CODE = 70_000;

/** Con esto en la dirección, la página de torneos recibe nombres para uno nuevo. */
export const NAMES_PREFIX = "#n=";

/** Pasa un texto a letras que se pueden usar en una dirección. */
export function toCode(text: string): string {
  const binary = Array.from(new TextEncoder().encode(text), (byte) => String.fromCharCode(byte)).join("");
  return btoa(binary).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}

/** Devuelve `null` si el código está cortado o dañado. El texto que trae no es de confianza. */
export function fromCode(code: string): string | null {
  if (code.length > MAX_CODE) return null;
  try {
    const binary = atob(code.replaceAll("-", "+").replaceAll("_", "/"));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

export const encodeNames = (names: string[]): string => toCode(names.join("\n"));

export const decodeNames = (code: string): string[] => parseNames(fromCode(code) ?? "");
