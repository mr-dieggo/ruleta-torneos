import { cleanName, parseNames } from "./names";
import { MAX_WEIGHT, newEntry, type Entry } from "./wheel-list";

/** Texto de un archivo, o `null` si no es de texto. Excel suele guardar los CSV en Windows-1252. */
export function decodeText(bytes: Uint8Array): string | null {
  const decode = (encoding: string): string | null => {
    try {
      return new TextDecoder(encoding, { fatal: true }).decode(bytes);
    } catch {
      return null;
    }
  };
  let text: string | null;
  if (bytes[0] === 0xff && bytes[1] === 0xfe) text = decode("utf-16le");
  else if (bytes[0] === 0xfe && bytes[1] === 0xff) text = decode("utf-16be");
  else text = decode("utf-8") ?? decode("windows-1252");
  return text === null || /[\0-\x08\x0E-\x1F]/.test(text) ? null : text;
}

/**
 * Texto: un nombre por línea. CSV: nombre en la primera columna y, si viene, peso en la
 * segunda. Devuelve `null` si el CSV está cortado.
 */
export function parseList(text: string, csv: boolean): Entry[] | null {
  if (!csv) return parseNames(text).map((name) => newEntry(name));
  const rows = parseCsv(text);
  if (!rows) return null;
  const [first = "", second = ""] = rows[0] ?? [];
  // Con un número al lado no es un encabezado: alguien se llama así
  if (/^(nombres?|names?)$/i.test(first.trim()) && !/^\d+$/.test(second.trim())) rows.shift();
  return rows
    .map(([name = "", weight = ""]) => newEntry(cleanName(name), readWeight(weight)))
    .filter((entry) => entry.name);
}

function readWeight(cell: string): number {
  const weight = /^\d{1,9}$/.test(cell.trim()) ? Number(cell) : 1;
  return Math.min(Math.max(weight, 1), MAX_WEIGHT);
}

/** Filas y celdas de un CSV. Devuelve `null` si termina con unas comillas abiertas. */
function parseCsv(text: string): string[][] | null {
  // Excel puede declarar el separador en la primera línea
  const declared = /^sep=([,;\t])\r?\n/i.exec(text);
  const body = declared ? text.slice(declared[0].length) : text;
  const separator = declared?.[1] ?? findSeparator(body);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  /** La celda todavía no tiene texto: ahí unas comillas abren una celda entre comillas. */
  let blank = true;
  const endCell = () => {
    row.push(cell);
    cell = "";
    blank = true;
  };
  const endRow = () => {
    endCell();
    if (row.some((value) => value.trim())) rows.push(row);
    row = [];
  };
  for (let i = 0; i < body.length; i++) {
    const char = body[i]!;
    if (quoted) {
      if (char !== '"') cell += char;
      else if (body[i + 1] === '"') cell += body[i++];
      else quoted = false;
    } else if (char === '"' && blank) {
      cell = "";
      quoted = true;
      blank = false;
    } else if (char === separator) endCell();
    else if (char === "\n" || char === "\r") endRow();
    else {
      cell += char;
      if (char !== " ") blank = false;
    }
  }
  if (quoted) return null;
  endRow();
  return rows;
}

/**
 * Separador según la primera línea que tenga alguno, sin contar lo que va entre comillas. Si hay
 * varios, manda el que deja un número en la segunda columna; el otro es parte del nombre. Excel en
 * español separa con punto y coma y deja las comas sin comillas.
 */
function findSeparator(text: string): string {
  const line = text.replace(/"[^"]*"/g, "").split(/[\r\n]+/).find((row) => /[,;\t]/.test(row)) ?? "";
  const found = ["\t", ";", ","].filter((char) => line.includes(char));
  return found.find((char) => /^\s*[-+]?\d+([.,]\d+)?\s*$/.test(line.split(char)[1]!)) ?? found[0] ?? ",";
}
