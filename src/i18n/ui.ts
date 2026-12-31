import { MAX_PLAYERS, type Format, type Pairing } from "../lib/bracket";
import { MAX_NAMES } from "../lib/names";
import { POINTS, type Standing } from "../lib/standings";
import { MAX_HISTORY, MAX_WEIGHT, type Mode } from "../lib/wheel-list";
import type { Lang, Tool } from "./routes";

type Choice = { name: string; text: string };
/** `full` es el nombre del botón para quien no ve la pregunta al lado. */
type Answer = { short: string; full: string };
type ModeText = Record<Mode, Choice>;
type FormatText = Record<Format, Choice>;

interface ToolText {
  name: string;
  open: string;
  lead: string;
  items: Choice[];
  note: string;
  drawing: string;
}

/** Las llaves, como `{name}`, se reemplazan al mostrar el texto. */
export interface WheelText {
  title: string;
  description: string;
  noScript: string;
  heading: string;
  drawing: string;
  spin: string;
  spinning: string;
  hurry: string;
  ready: string;
  needTwo: string;
  /** Va justo antes del nombre que salió. */
  result: string;
  expand: string;
  collapse: string;
  names: string;
  count: string;
  addLabel: string;
  addHint: string;
  add: string;
  /** Lleva al campo, donde no está a la vista. */
  addNames: string;
  example: string;
  nameLabel: string;
  remove: string;
  shuffle: string;
  shuffled: string;
  clear: string;
  cleared: string;
  undo: string;
  full: string;
  tooLong: string;
  damaged: string;
  mode: string;
  modes: ModeText;
  /** Va justo antes del último nombre que queda, en eliminación. */
  last: string;
  allOut: string;
  left: string;
  points: string;
  out: string;
  restart: string;
  allBack: string;
  pointsCleared: string;
  useWeights: string;
  weightHint: string;
  weightLabel: string;
  soundOn: string;
  soundOff: string;
  motionOn: string;
  motionOff: string;
  importFile: string;
  importHint: string;
  imported: string;
  badFile: string;
  emptyFile: string;
  share: string;
  linkCopied: string;
  linkOffer: string;
  linkUse: string;
  linkKeep: string;
  linkUsed: string;
  linkDamaged: string;
  close: string;
  copyByHand: string;
  copyText: string;
  history: string;
  copy: string;
  historyCopied: string;
  clearHistory: string;
  historyCleared: string;
  historyFull: string;
  toBracket: string;
  toBracketHint: string;
  toBracketFull: string;
  unsaved: string;
}

/** Una de las dos llaves de la doble eliminación. */
interface PartText {
  name: string;
  round: string;
  final: string;
}

export interface BracketText {
  title: string;
  description: string;
  noScript: string;
  heading: string;
  motionOn: string;
  motionOff: string;
  needTwo: string;
  ready: string;
  byes: string;
  roundCount: string;
  start: string;
  preview: string;
  bracket: string;
  calendar: string;
  left: string;
  hint: string;
  /** Va justo antes de quien ganó el torneo. */
  champion: string;
  /** Si la liga termina empatada en el primer lugar. */
  shared: string;
  second: string;
  third: string;
  thirdPlace: string;
  /** Desde la última ronda hacia atrás. Las anteriores van con número. */
  roundNames: string[];
  round: string;
  winners: PartText;
  losers: PartText;
  grandFinal: string;
  extra: string;
  extraHint: string;
  resting: string;
  table: string;
  place: string;
  player: string;
  columns: Record<Exclude<keyof Standing, "player" | "place">, { short: string; name: string }>;
  tableHint: string;
  match: string;
  previous: string;
  next: string;
  /** Lleva a la ronda que sigue, al terminar una. */
  goRound: string;
  tbd: string;
  drawn: string;
  bye: string;
  won: string;
  tie: string;
  versus: string;
  whoWon: string;
  score: string;
  scoreHint: string;
  leagueHint: string;
  pickWinner: string;
  pickResult: string;
  bothScores: string;
  tieScores: string;
  willClear: string;
  save: string;
  saveAndClear: string;
  clearResult: string;
  cancel: string;
  resultsCleared: string;
  players: string;
  count: string;
  format: string;
  formats: FormatText;
  pairing: string;
  pairings: Record<Pairing, Choice>;
  addLabel: string;
  addHint: string;
  add: string;
  example: string;
  useThird: string;
  nameLabel: string;
  up: string;
  down: string;
  remove: string;
  clear: string;
  cleared: string;
  full: string;
  tooLong: string;
  fixNames: string;
  edit: string;
  restart: string;
  editHint: string;
  drawCleared: string;
  allCleared: string;
  undo: string;
  damaged: string;
  changedElsewhere: string;
  share: string;
  linkCopied: string;
  linkLong: string;
  linkOffer: string;
  linkUse: string;
  linkKeep: string;
  linkUsed: string;
  linkDamaged: string;
  close: string;
  copyByHand: string;
  copyText: string;
  print: string;
  exportFile: string;
  /** Nombre del archivo que se descarga. */
  fileName: string;
  importFile: string;
  importHint: string;
  badFile: string;
  unsaved: string;
}

interface HelpText {
  stepsTitle: string;
  steps: Choice[];
  questionsTitle: string;
  questions: { question: string; answer: string }[];
}

interface Text {
  site: string;
  skip: string;
  mainNav: string;
  toDark: string;
  toLight: string;
  switchTo: string;
  /** Pregunta de la primera visita. */
  motion: { label: string; question: string; hint: string; yes: Answer; no: Answer };
  home: {
    title: string;
    /** Para buscadores y al compartir. */
    description: string;
    /** Una entrada por línea del título. */
    heading: [string, string];
    lead: string;
    drawing: string;
  };
  tools: Record<Tool, ToolText>;
  wheelTool: WheelText;
  bracketTool: BracketText;
  /** Va debajo de cada herramienta. */
  help: Record<Tool, HelpText>;
  /** Describe la imagen que se ve al compartir el sitio. */
  shareImage: string;
  privacy: string;
  code: string;
  notFound: { title: string; heading: string; lead: string; back: string };
}

/** Los mismos textos en la portada y en la herramienta. */
const formats: Record<Lang, FormatText> = {
  es: {
    single: { name: "Simple", text: "Quien pierde queda fuera." },
    double: { name: "Doble", text: "Quien pierde baja a otra llave y puede llegar a la final." },
    league: { name: "Liga", text: "Todos contra todos, con tabla de posiciones." },
  },
  en: {
    single: { name: "Single", text: "Lose once and you’re out." },
    double: { name: "Double", text: "Losers drop to a second bracket and can still reach the final." },
    league: { name: "League", text: "Everyone plays everyone, with a standings table." },
  },
};

const modes: Record<Lang, ModeText> = {
  es: {
    normal: { name: "Normal", text: "Sigue en la ruleta y puede volver a salir." },
    elimination: { name: "Eliminación", text: "Sale de la ruleta hasta que quede uno." },
    accumulation: { name: "Acumulación", text: "Suma un punto cada vez que gana." },
  },
  en: {
    normal: { name: "Normal", text: "Stays on the wheel and can come up again." },
    elimination: { name: "Elimination", text: "Leaves the wheel until only one is left." },
    accumulation: { name: "Accumulation", text: "Scores a point with every win." },
  },
};

/** Todos los textos visibles. Las dos versiones dicen lo mismo. */
export const ui: Record<Lang, Text> = {
  es: {
    site: "Ruleta y torneos",
    skip: "Saltar al contenido",
    mainNav: "Principal",
    toDark: "Tema oscuro",
    toLight: "Tema claro",
    switchTo: "English",
    motion: {
      label: "Animaciones",
      question: "¿Quieres animaciones?",
      hint: "Puedes cambiarlo cuando quieras en la ruleta y en los torneos.",
      yes: { short: "Sí", full: "Sí, con animaciones" },
      no: { short: "No", full: "No, sin animaciones" },
    },
    home: {
      title: "Ruleta y torneos entre amigos",
      description:
        "Una ruleta para sortear nombres y llaves para jugar torneos entre amigos. Gratis y sin cuenta: todo queda en tu navegador.",
      heading: ["Gira, sale uno", "y a jugar."],
      lead: "Una ruleta para sortear y llaves para jugar torneos. Sin cuenta: todo queda en tu navegador.",
      drawing:
        "Una ruleta con ocho nombres marca a Javi, y una línea lo lleva a su partido en la llave del torneo.",
    },
    tools: {
      wheel: {
        name: "Ruleta",
        open: "Abrir ruleta",
        lead: "Escribe los nombres, gira y listo. Elige qué pasa con quien sale:",
        items: Object.values(modes.es),
        note: "¿Alguien con más opciones? Dale más peso y ocupará más espacio.",
        drawing:
          "Una ruleta con sectores de distinto tamaño. El de Benja es el más grande y el de Nico está vacío porque ya salió.",
      },
      brackets: {
        name: "Torneos",
        open: "Armar torneo",
        lead: "Anota a los participantes, de 2 a 64, y marca quién gana. La llave o la tabla se arma sola.",
        items: Object.values(formats.es),
        note: "¿Quién juega contra quién? Sortea los cruces, ordénalos a mano o separa a los mejores como cabezas de serie.",
        drawing: "Ejemplo de una llave de eliminación simple. Javi le gana la final a Seba por 2 a 1.",
      },
    },
    wheelTool: {
      title: "Ruleta para sortear nombres",
      description: "Escribe los nombres, gira la ruleta y sale uno al azar. Sin cuenta: la lista queda en tu navegador.",
      noScript: "La ruleta necesita JavaScript. Actívalo en tu navegador para usarla.",
      heading: "Ruleta",
      drawing: "Ruleta. Nombres: {count}.",
      spin: "Girar",
      spinning: "Girando…",
      hurry: "Acelerar",
      ready: "Lista para girar.",
      needTwo: "Agrega al menos dos nombres para girar.",
      result: "Salió",
      expand: "Pantalla completa",
      collapse: "Salir de pantalla completa",
      names: "Nombres",
      count: "{count} de {max}",
      addLabel: "Agregar un nombre",
      addHint: "También puedes pegar una lista, con un nombre por línea.",
      add: "Agregar",
      addNames: "Agregar nombres",
      example: "Probar con un ejemplo",
      nameLabel: "Nombre {n}",
      remove: "Borrar {name}",
      shuffle: "Mezclar",
      shuffled: "Nombres mezclados.",
      clear: "Borrar todo",
      cleared: "Lista borrada.",
      undo: "Deshacer",
      full: "Caben {max} nombres. No se agregaron: {count}.",
      tooLong: "Ese texto es demasiado largo para pegarlo aquí.",
      damaged: "La lista guardada está dañada y no se pudo leer. Sigue ahí hasta que escribas una nueva.",
      mode: "Qué pasa con quien sale",
      modes: modes.es,
      last: "Solo queda",
      allOut: "Ya salieron todos.",
      left: "Quedan {count} en la ruleta.",
      points: "Puntos de {name}: {count}.",
      out: "Ya salió",
      restart: "Volver a empezar",
      allBack: "Todos vuelven a la ruleta.",
      pointsCleared: "Puntos en cero.",
      useWeights: "Usar pesos",
      weightHint: "De 1 a {max}. Con peso 2 se tiene el doble de opciones que con peso 1.",
      weightLabel: "Peso de {name}",
      soundOn: "Activar sonido",
      soundOff: "Quitar sonido",
      motionOn: "Activar animaciones",
      motionOff: "Quitar animaciones",
      importFile: "Importar",
      importHint: "Importa un .txt con un nombre por línea, o un .csv con el nombre y, si quieres, el peso.",
      imported: "Nombres importados: {count}.",
      badFile: "No se pudo leer. Tiene que ser un archivo de texto o CSV de hasta {size} KB.",
      emptyFile: "Ese archivo no trae nombres.",
      share: "Compartir",
      linkCopied: "Enlace copiado. Quien lo abra verá estos nombres.",
      linkOffer: "Este enlace trae otra lista. Nombres: {count}. ¿La usas en lugar de la tuya?",
      linkUse: "Usar la del enlace",
      linkKeep: "Seguir con la mía",
      linkUsed: "Lista del enlace cargada.",
      linkDamaged: "El enlace está cortado o dañado y no se pudo leer. Tu lista sigue igual.",
      close: "Cerrar",
      copyByHand: "Tu navegador no deja copiar desde aquí. Copia este texto:",
      copyText: "Texto para copiar",
      history: "Historial",
      copy: "Copiar",
      historyCopied: "Historial copiado, en el orden en que salieron.",
      clearHistory: "Borrar historial",
      historyCleared: "Historial borrado.",
      historyFull: "Se guardan los últimos {max} resultados.",
      toBracket: "Llevar a un torneo",
      toBracketHint: "Crea un torneo con estos nombres, en el orden en que salieron. Antes de empezar los puedes cambiar.",
      toBracketFull: "Caben los primeros {max}.",
      unsaved: "Tu navegador no deja guardar la lista: se perderá al cerrar esta página.",
    },
    bracketTool: {
      title: "Generador de llaves para torneos",
      description:
        "Arma torneos de eliminación simple, doble o liga para 2 a 64 participantes y anota quién gana. Gratis y sin cuenta.",
      noScript: "Los torneos necesitan JavaScript. Actívalo en tu navegador para usarlos.",
      heading: "Torneos",
      motionOn: "Activar animaciones",
      motionOff: "Quitar animaciones",
      needTwo: "Agrega al menos dos participantes para empezar.",
      ready: "Todo listo. Partidos: {count}.",
      byes: "Pases libres en la primera ronda: {count}.",
      roundCount: "Rondas: {count}.",
      start: "Empezar",
      preview: "Vista previa",
      bracket: "Llave",
      calendar: "Calendario y tabla",
      left: "Partidos por jugar: {count}.",
      hint: "Elige un partido para anotar quién ganó.",
      champion: "Ganó",
      shared: "Comparten el primer lugar: {names}.",
      second: "Segundo lugar: {name}.",
      third: "Tercer lugar",
      thirdPlace: "Tercer lugar: {name}.",
      roundNames: ["Final", "Semifinales", "Cuartos de final", "Octavos de final"],
      round: "Ronda {n}",
      winners: { name: "Llave de ganadores", round: "Ganadores, ronda {n}", final: "Final de ganadores" },
      losers: { name: "Llave de perdedores", round: "Perdedores, ronda {n}", final: "Final de perdedores" },
      grandFinal: "Gran final",
      extra: "Segundo partido",
      extraHint: "Si gana quien viene de la llave de perdedores, juegan un segundo partido.",
      resting: "Descansa: {name}.",
      table: "Tabla",
      place: "Lugar",
      player: "Participante",
      columns: {
        played: { short: "J", name: "Jugados" },
        won: { short: "G", name: "Ganados" },
        tied: { short: "E", name: "Empatados" },
        lost: { short: "P", name: "Perdidos" },
        difference: { short: "Dif", name: "Diferencia de marcador" },
        points: { short: "Pts", name: "Puntos" },
      },
      tableHint: `Ganar vale ${POINTS.win} puntos y empatar, ${POINTS.tie}. Si hay empate en puntos, va primero quien sumó más en los partidos entre quienes empatan; después, quien tiene mejor diferencia de marcador. Si siguen iguales, comparten el lugar.`,
      match: "Partido {n}",
      previous: "Ronda anterior",
      next: "Ronda siguiente",
      goRound: "Sigue: {name}",
      tbd: "Por definir",
      drawn: "Por sortear",
      bye: "Pase libre",
      won: "ganó",
      tie: "Empate",
      versus: "contra",
      whoWon: "¿Quién ganó?",
      score: "Marcador de {name}",
      scoreHint: "El marcador es opcional. Si empatan, marca quién pasa.",
      leagueHint: "El marcador es opcional y sirve para desempatar en la tabla.",
      pickWinner: "Marca quién ganó.",
      pickResult: "Marca quién ganó o si empataron.",
      bothScores: "Escribe los dos marcadores o deja los dos vacíos.",
      tieScores: "En un empate, los dos marcadores son iguales.",
      willClear: "Si cambias quién ganó o borras este resultado, también se borran los que dependen de él: {count}.",
      save: "Guardar",
      saveAndClear: "Guardar y borrar los que dependen ({count})",
      clearResult: "Borrar resultado",
      cancel: "Cancelar",
      resultsCleared: "Resultados borrados que dependían de ese partido: {count}.",
      players: "Participantes",
      format: "Formato",
      formats: formats.es,
      count: "{count} de {max}",
      pairing: "Cómo se arman los cruces",
      pairings: {
        random: { name: "Al azar", text: "Los cruces se sortean al empezar." },
        list: { name: "En orden", text: "Juegan de a dos, según el orden de la lista." },
        seeds: { name: "Cabezas de serie", text: "Ordena la lista del mejor al peor: los mejores se cruzan lo más tarde posible." },
      },
      addLabel: "Agregar participante",
      addHint: "También puedes pegar una lista, con un nombre por línea.",
      add: "Agregar",
      example: "Probar con un ejemplo",
      useThird: "Jugar por el tercer lugar",
      nameLabel: "Participante {n}",
      up: "Subir a {name}",
      down: "Bajar a {name}",
      remove: "Borrar a {name}",
      clear: "Borrar todo",
      cleared: "Lista borrada.",
      full: "Caben {max} participantes. No se agregaron: {count}.",
      tooLong: "Ese texto es demasiado largo para pegarlo aquí.",
      fixNames: "Puedes corregir un nombre sin perder resultados.",
      edit: "Cambiar participantes",
      restart: "Borrar resultados",
      editHint: "Cambiar los participantes o el formato deshace el torneo y borra sus resultados.",
      drawCleared: "El torneo se deshizo.",
      allCleared: "Resultados borrados.",
      undo: "Deshacer",
      damaged: "El torneo guardado está dañado y no se pudo leer. Sigue ahí hasta que escribas uno nuevo.",
      changedElsewhere: "El torneo cambió en otra pestaña. Esta es la versión más reciente.",
      share: "Compartir",
      linkCopied: "Enlace copiado. Quien lo abra verá una copia de este torneo.",
      linkLong: "Enlace copiado, pero es largo y algunas aplicaciones lo pueden cortar. Si pasa, exporta el torneo y envía el archivo.",
      linkOffer: "Hay otro torneo para abrir. Participantes: {count}. ¿Lo usas en lugar del tuyo?",
      linkUse: "Usar el nuevo",
      linkKeep: "Seguir con el mío",
      linkUsed: "Torneo cargado.",
      linkDamaged: "El enlace está cortado o dañado y no se pudo leer. Tu torneo sigue igual.",
      close: "Cerrar",
      copyByHand: "Tu navegador no deja copiar desde aquí. Copia este texto:",
      copyText: "Texto para copiar",
      print: "Imprimir",
      exportFile: "Exportar",
      fileName: "torneo.json",
      importFile: "Importar",
      importHint: "Exporta el torneo a un archivo .json para guardarlo o abrirlo en otro dispositivo con «Importar».",
      badFile: "No se pudo leer. Tiene que ser un torneo exportado desde aquí, de hasta {size} KB. Tu torneo sigue igual.",
      unsaved: "Tu navegador no deja guardar el torneo: se perderá al cerrar esta página.",
    },
    help: {
      wheel: {
        stepsTitle: "Cómo se usa",
        steps: [
          {
            name: "Agrega los nombres",
            text: "Escríbelos uno a uno, pega una lista con un nombre por línea o importa un archivo .txt o .csv.",
          },
          {
            name: "Elige qué pasa con quien sale",
            text: "Puede seguir en la ruleta, salir de ella o sumar un punto. Si alguien debe tener más probabilidad, activa los pesos.",
          },
          {
            name: "Gira",
            text: "Sale el nombre que queda bajo la flecha y se anota en el historial.",
          },
        ],
        questionsTitle: "Preguntas frecuentes",
        questions: [
          {
            question: "¿El sorteo es justo?",
            answer:
              "Sí. Usa el generador de números aleatorios seguro de tu navegador. Sin pesos, cada nombre de la lista tiene la misma probabilidad; si uno está repetido, cuenta cada vez que aparece.",
          },
          {
            question: "¿Cómo funcionan los pesos?",
            answer: `Van de 1 a ${MAX_WEIGHT}. Un nombre con peso 3 ocupa el triple de espacio que uno con peso 1 y tiene el triple de probabilidad de salir.`,
          },
          {
            question: "¿Dónde quedan mis listas?",
            answer:
              "En tu navegador. No hay cuentas ni servidor que las reciba, así que no aparecen en otro dispositivo y se pierden si borras los datos del navegador.",
          },
          {
            question: "¿Cómo comparto mi ruleta?",
            answer:
              "Con «Compartir» copias un enlace que lleva los nombres, el modo y, si los usas, los pesos. Es una copia: si después cambias tu lista, el enlace no se actualiza. Quien tenga el enlace puede ver los nombres.",
          },
          {
            question: "¿Cuántos nombres caben?",
            answer: `Hasta ${MAX_NAMES}. El historial guarda los últimos ${MAX_HISTORY} resultados.`,
          },
        ],
      },
      brackets: {
        stepsTitle: "Cómo se usa",
        steps: [
          { name: "Anota a los participantes", text: "Escríbelos uno a uno o pega una lista con un nombre por línea. También puedes traer los resultados de la ruleta desde su historial." },
          {
            name: "Elige el formato y los cruces",
            text: "Eliminación simple, doble o liga. Los cruces se arman por sorteo, en el orden de la lista o, en una llave, con cabezas de serie.",
          },
          { name: "Anota quién gana", text: "Elige un partido, marca quién ganó y, si quieres, el marcador. La llave avanza sola y la tabla de la liga se actualiza." },
        ],
        questionsTitle: "Preguntas frecuentes",
        questions: [
          {
            question: "¿Cómo funciona la doble eliminación?",
            answer:
              "Quien pierde por primera vez baja a la llave de perdedores y sigue jugando; con la segunda derrota queda fuera. En la gran final juegan quienes ganan cada llave. Si gana quien viene de la de perdedores, los dos tienen una derrota y juegan un segundo partido.",
          },
          {
            question: "¿Cómo se ordena la tabla de la liga?",
            answer: `Por puntos: ${POINTS.win} por ganar y ${POINTS.tie} por empatar. Los empates se resuelven con los partidos entre quienes empatan y después con la diferencia de marcador.`,
          },
          {
            question: "¿Qué es un pase libre?",
            answer:
              "Cuando los participantes no completan la llave, algunos avanzan a la segunda ronda sin jugar. Con cabezas de serie, les toca a los primeros de la lista; por sorteo, le puede tocar a cualquiera.",
          },
          {
            question: "¿Puedo corregir un resultado?",
            answer:
              "Sí. Vuelve a elegir el partido y cámbialo. Si pasa otra persona, se borran los resultados que dependían de ese partido, y se avisa antes de hacerlo.",
          },
          {
            question: "¿El sorteo de los cruces es justo?",
            answer: "Sí. Usa el generador de números aleatorios seguro de tu navegador y todos los órdenes tienen la misma probabilidad.",
          },
          {
            question: "¿Dónde queda mi torneo?",
            answer:
              "En tu navegador, que recuerda un torneo a la vez. No hay cuentas ni servidor que lo reciba, así que no aparece en otro dispositivo y se pierde si borras los datos del navegador. Para conservarlo, expórtalo a un archivo.",
          },
          {
            question: "¿Cómo comparto mi torneo?",
            answer:
              "Con «Compartir» copias un enlace que lleva los participantes y los resultados. Es una copia: si después anotas otro resultado, el enlace no se actualiza. Quien tenga el enlace puede ver los nombres.",
          },
          { question: "¿Cuántos participantes caben?", answer: `De 2 a ${MAX_PLAYERS}. Pueden ser personas o equipos.` },
        ],
      },
    },
    shareImage: "Junto al texto «Gira, sale uno y a jugar», una ruleta marca a Javi y una línea lo lleva a su partido contra Seba.",
    privacy: "Sin cuentas ni servidor. Lo que creas queda en tu navegador.",
    code: "Código en GitHub",
    notFound: {
      title: "Página no encontrada",
      heading: "Se fue fuera de la cancha.",
      lead: "Esta página no existe o cambió de lugar.",
      back: "Volver a la portada",
    },
  },
  en: {
    site: "Wheel & Brackets",
    skip: "Skip to content",
    mainNav: "Main",
    toDark: "Dark theme",
    toLight: "Light theme",
    switchTo: "Español",
    motion: {
      label: "Animations",
      question: "Do you want animations?",
      hint: "You can change this any time on the wheel and the brackets.",
      yes: { short: "Yes", full: "Yes, with animations" },
      no: { short: "No", full: "No, without animations" },
    },
    home: {
      title: "Wheel & Brackets for you and your friends",
      description:
        "A wheel to draw names and brackets to run tournaments among friends. Free and with no account: everything stays in your browser.",
      heading: ["Wheel picks,", "you play."],
      lead: "A wheel for draws and brackets for tournaments. No account: everything stays in your browser.",
      drawing:
        "A wheel with eight names lands on Javi, and a line carries that name to a match in the tournament bracket.",
    },
    tools: {
      wheel: {
        name: "Wheel",
        open: "Open the wheel",
        lead: "Type the names, spin and you’re done. Choose what happens to whoever comes up:",
        items: Object.values(modes.en),
        note: "Someone deserves better odds? Give them more weight and they take up more space.",
        drawing:
          "A wheel with sectors of different sizes. Benja’s is the largest and Nico’s is empty because that name already came up.",
      },
      brackets: {
        name: "Brackets",
        open: "Build a bracket",
        lead: "Add the players, from 2 to 64, and mark who wins. The bracket or the table takes care of itself.",
        items: Object.values(formats.en),
        note: "Who plays whom? Draw the matchups at random, set them by hand or keep the best apart as seeds.",
        drawing: "Example of a single-elimination bracket. Javi beats Seba 2 to 1 in the final.",
      },
    },
    wheelTool: {
      title: "Random name picker wheel",
      description: "Type the names, spin the wheel and one comes up at random. No account: the list stays in your browser.",
      noScript: "The wheel needs JavaScript. Turn it on in your browser to use it.",
      heading: "Wheel",
      drawing: "Wheel. Names: {count}.",
      spin: "Spin",
      spinning: "Spinning…",
      hurry: "Speed up",
      ready: "Ready to spin.",
      needTwo: "Add at least two names to spin.",
      result: "It picked",
      expand: "Full screen",
      collapse: "Exit full screen",
      names: "Names",
      count: "{count} of {max}",
      addLabel: "Add a name",
      addHint: "You can also paste a list, with one name per line.",
      add: "Add",
      addNames: "Add names",
      example: "Try an example",
      nameLabel: "Name {n}",
      remove: "Delete {name}",
      shuffle: "Shuffle",
      shuffled: "Names shuffled.",
      clear: "Delete all",
      cleared: "List deleted.",
      undo: "Undo",
      full: "The wheel holds {max} names. Not added: {count}.",
      tooLong: "That text is too long to paste here.",
      damaged: "The saved list is damaged and can’t be read. It stays there until you write a new one.",
      mode: "What happens to whoever comes up",
      modes: modes.en,
      last: "Only one left:",
      allOut: "Everyone has come up.",
      left: "{count} left on the wheel.",
      points: "Points for {name}: {count}.",
      out: "Already out",
      restart: "Start over",
      allBack: "Everyone is back on the wheel.",
      pointsCleared: "Points back to zero.",
      useWeights: "Use weights",
      weightHint: "From 1 to {max}. Weight 2 has twice the chances of weight 1.",
      weightLabel: "Weight for {name}",
      soundOn: "Turn sound on",
      soundOff: "Turn sound off",
      motionOn: "Turn animations on",
      motionOff: "Turn animations off",
      importFile: "Import",
      importHint: "Import a .txt with one name per line, or a .csv with the name and, if you like, the weight.",
      imported: "Names imported: {count}.",
      badFile: "It couldn’t be read. It has to be a text or CSV file of up to {size} KB.",
      emptyFile: "That file has no names.",
      share: "Share",
      linkCopied: "Link copied. Whoever opens it will see these names.",
      linkOffer: "This link has another list. Names: {count}. Use it instead of yours?",
      linkUse: "Use the one in the link",
      linkKeep: "Keep mine",
      linkUsed: "List from the link loaded.",
      linkDamaged: "The link is cut off or damaged and can’t be read. Your list hasn’t changed.",
      close: "Close",
      copyByHand: "Your browser won’t let this page copy. Copy this text:",
      copyText: "Text to copy",
      history: "History",
      copy: "Copy",
      historyCopied: "History copied, in the order they came up.",
      clearHistory: "Delete history",
      historyCleared: "History deleted.",
      historyFull: "The last {max} results are kept.",
      toBracket: "Take to a tournament",
      toBracketHint: "Creates a tournament with these names, in the order they came up. You can change them before you start.",
      toBracketFull: "The first {max} fit.",
      unsaved: "Your browser won’t let the list be saved: it will be lost when you close this page.",
    },
    bracketTool: {
      title: "Tournament bracket maker",
      description:
        "Run single-elimination, double-elimination or league tournaments for 2 to 64 players and record who wins. Free and with no account.",
      noScript: "The brackets need JavaScript. Turn it on in your browser to use them.",
      heading: "Brackets",
      motionOn: "Turn animations on",
      motionOff: "Turn animations off",
      needTwo: "Add at least two players to start.",
      ready: "All set. Matches: {count}.",
      byes: "Byes in the first round: {count}.",
      roundCount: "Rounds: {count}.",
      start: "Start",
      preview: "Preview",
      bracket: "Bracket",
      calendar: "Schedule and standings",
      left: "Matches left to play: {count}.",
      hint: "Choose a match to record who won.",
      champion: "Winner:",
      shared: "Sharing first place: {names}.",
      second: "Second place: {name}.",
      third: "Third place",
      thirdPlace: "Third place: {name}.",
      roundNames: ["Final", "Semifinals", "Quarterfinals", "Round of 16"],
      round: "Round {n}",
      winners: { name: "Winners bracket", round: "Winners, round {n}", final: "Winners final" },
      losers: { name: "Losers bracket", round: "Losers, round {n}", final: "Losers final" },
      grandFinal: "Grand final",
      extra: "Second match",
      extraHint: "If the player from the losers bracket wins, they play a second match.",
      resting: "Sitting out: {name}.",
      table: "Standings",
      place: "Place",
      player: "Player",
      columns: {
        played: { short: "P", name: "Played" },
        won: { short: "W", name: "Won" },
        tied: { short: "T", name: "Tied" },
        lost: { short: "L", name: "Lost" },
        difference: { short: "Diff", name: "Score difference" },
        points: { short: "Pts", name: "Points" },
      },
      tableHint: `A win is worth ${POINTS.win} points and a tie, ${POINTS.tie}. If players are level on points, whoever earned more in the matches between them goes first; then, whoever has the better score difference. If they’re still level, they share the place.`,
      match: "Match {n}",
      previous: "Previous round",
      next: "Next round",
      goRound: "Up next: {name}",
      tbd: "To be decided",
      drawn: "To be drawn",
      bye: "Bye",
      won: "won",
      tie: "Tie",
      versus: "versus",
      whoWon: "Who won?",
      score: "Score for {name}",
      scoreHint: "The score is optional. If it’s a tie, mark who goes through.",
      leagueHint: "The score is optional and breaks ties in the standings.",
      pickWinner: "Mark who won.",
      pickResult: "Mark who won or whether they tied.",
      bothScores: "Enter both scores or leave both empty.",
      tieScores: "In a tie, both scores are the same.",
      willClear: "If you change who won or delete this result, the ones that depend on it are deleted too: {count}.",
      save: "Save",
      saveAndClear: "Save and delete the dependent ones ({count})",
      clearResult: "Delete result",
      cancel: "Cancel",
      resultsCleared: "Deleted results that depended on that match: {count}.",
      players: "Players",
      format: "Format",
      formats: formats.en,
      count: "{count} of {max}",
      pairing: "How the matchups are set",
      pairings: {
        random: { name: "Random", text: "The matchups are drawn when you start." },
        list: { name: "In order", text: "They play in pairs, following the order of the list." },
        seeds: { name: "Seeded", text: "Order the list from best to worst: the best meet as late as possible." },
      },
      addLabel: "Add a player",
      addHint: "You can also paste a list, with one name per line.",
      add: "Add",
      example: "Try an example",
      useThird: "Play for third place",
      nameLabel: "Player {n}",
      up: "Move {name} up",
      down: "Move {name} down",
      remove: "Delete {name}",
      clear: "Delete all",
      cleared: "List deleted.",
      full: "There’s room for {max} players. Not added: {count}.",
      tooLong: "That text is too long to paste here.",
      fixNames: "You can fix a name without losing results.",
      edit: "Change players",
      restart: "Delete results",
      editHint: "Changing the players or the format undoes the tournament and deletes its results.",
      drawCleared: "The tournament was undone.",
      allCleared: "Results deleted.",
      undo: "Undo",
      damaged: "The saved tournament is damaged and can’t be read. It stays there until you write a new one.",
      changedElsewhere: "The tournament changed in another tab. This is the latest version.",
      share: "Share",
      linkCopied: "Link copied. Whoever opens it will see a copy of this tournament.",
      linkLong: "Link copied, but it’s long and some apps may cut it off. If that happens, export the tournament and send the file.",
      linkOffer: "There’s another tournament to open. Players: {count}. Use it instead of yours?",
      linkUse: "Use the new one",
      linkKeep: "Keep mine",
      linkUsed: "Tournament loaded.",
      linkDamaged: "The link is cut off or damaged and can’t be read. Your tournament hasn’t changed.",
      close: "Close",
      copyByHand: "Your browser won’t let this page copy. Copy this text:",
      copyText: "Text to copy",
      print: "Print",
      exportFile: "Export",
      fileName: "tournament.json",
      importFile: "Import",
      importHint: "Export the tournament to a .json file to keep it, or to open it on another device with “Import”.",
      badFile: "It can’t be read. It has to be a tournament exported from here, up to {size} KB. Your tournament hasn’t changed.",
      unsaved: "Your browser won’t let the tournament be saved: it will be lost when you close this page.",
    },
    help: {
      wheel: {
        stepsTitle: "How to use it",
        steps: [
          {
            name: "Add the names",
            text: "Type them one by one, paste a list with one name per line or import a .txt or .csv file.",
          },
          {
            name: "Choose what happens to whoever comes up",
            text: "They can stay on the wheel, leave it or score a point. If someone should have better odds, turn on the weights.",
          },
          {
            name: "Spin",
            text: "The name under the pointer comes up and goes into the history.",
          },
        ],
        questionsTitle: "Frequently asked questions",
        questions: [
          {
            question: "Is the draw fair?",
            answer:
              "Yes. It uses your browser’s secure random number generator. Without weights, every name on the list has the same chance; a repeated name counts each time it appears.",
          },
          {
            question: "How do weights work?",
            answer: `They go from 1 to ${MAX_WEIGHT}. A name with weight 3 takes up three times the space of one with weight 1 and is three times as likely to come up.`,
          },
          {
            question: "Where are my lists kept?",
            answer:
              "In your browser. There are no accounts and no server receiving them, so they don’t show up on another device and are lost if you clear your browser data.",
          },
          {
            question: "How do I share my wheel?",
            answer:
              "“Share” copies a link with the names, the mode and, if you use them, the weights. It’s a copy: if you change your list later, the link isn’t updated. Anyone with the link can see the names.",
          },
          {
            question: "How many names fit?",
            answer: `Up to ${MAX_NAMES}. The history keeps the last ${MAX_HISTORY} results.`,
          },
        ],
      },
      brackets: {
        stepsTitle: "How to use it",
        steps: [
          { name: "Add the players", text: "Type them one by one or paste a list with one name per line. You can also bring the results of the wheel from its history." },
          {
            name: "Choose the format and the matchups",
            text: "Single elimination, double elimination or league. The matchups are set at random, in list order or, in a bracket, with seeds.",
          },
          { name: "Record who wins", text: "Choose a match, mark who won and, if you like, the score. The bracket moves on by itself and the league table is updated." },
        ],
        questionsTitle: "Frequently asked questions",
        questions: [
          {
            question: "How does double elimination work?",
            answer:
              "After a first loss, players drop to the losers bracket and keep playing; a second loss knocks them out. The winners of each bracket meet in the grand final. If the one from the losers bracket wins, both have one loss and they play a second match.",
          },
          {
            question: "How are the league standings ordered?",
            answer: `By points: ${POINTS.win} for a win and ${POINTS.tie} for a tie. Ties are settled by the matches between the players who are level and then by score difference.`,
          },
          {
            question: "What is a bye?",
            answer:
              "When the players don’t fill the bracket, some go to the second round without playing. With seeds, it goes to the first ones on the list; at random, anyone can get it.",
          },
          {
            question: "Can I correct a result?",
            answer:
              "Yes. Choose the match again and change it. If someone else goes through, the results that depended on that match are deleted, and you’re told before it happens.",
          },
          {
            question: "Is the draw for the matchups fair?",
            answer: "Yes. It uses your browser’s secure random number generator and every order is equally likely.",
          },
          {
            question: "Where is my tournament kept?",
            answer:
              "In your browser, which remembers one tournament at a time. There are no accounts and no server receiving it, so it doesn’t show up on another device and is lost if you clear your browser data. To keep it, export it to a file.",
          },
          {
            question: "How do I share my tournament?",
            answer:
              "“Share” copies a link with the players and the results. It’s a copy: if you record another result later, the link isn’t updated. Anyone with the link can see the names.",
          },
          { question: "How many players fit?", answer: `From 2 to ${MAX_PLAYERS}. They can be people or teams.` },
        ],
      },
    },
    shareImage: "Next to the text “Wheel picks, you play”, a wheel lands on Javi and a line leads to a match against Seba.",
    privacy: "No accounts, no server. What you create stays in your browser.",
    code: "Code on GitHub",
    notFound: {
      title: "Page not found",
      heading: "That one went out of bounds.",
      lead: "This page doesn’t exist or has moved.",
      back: "Back to the home page",
    },
  },
};
