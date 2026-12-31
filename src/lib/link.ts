import { cleanName } from "./names";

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

/** En JSON, para que un enlace cortado no pase por una lista más corta. */
export const encodeNames = (names: string[]): string => toCode(JSON.stringify(names));

/** Lista vacía si el enlace está cortado o dañado. */
export function decodeNames(code: string): string[] {
  try {
    const names: unknown = JSON.parse(fromCode(code) ?? "");
    if (!Array.isArray(names) || !names.every((name) => typeof name === "string")) return [];
    return names.map(cleanName).filter(Boolean);
  } catch {
    return [];
  }
}
