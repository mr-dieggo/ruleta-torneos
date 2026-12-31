import { MAX_NAMES } from "../lib/names";
import { MAX_HISTORY, MAX_WEIGHT, type Mode } from "../lib/wheel-list";
import type { Lang, Tool } from "./routes";

type ModeText = Record<Mode, { name: string; text: string }>;

interface ToolText {
  name: string;
  open: string;
  see: string;
  /** Lo que todavía falta. Se quita cuando la herramienta está completa. */
  status?: string;
  lead: string;
  items: { name: string; text: string }[];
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
  unsaved: string;
}

interface Text {
  site: string;
  skip: string;
  mainNav: string;
  toDark: string;
  toLight: string;
  switchTo: string;
  home: {
    title: string;
    /** Para buscadores y al compartir. Solo promete lo que ya funciona. */
    description: string;
    /** Una entrada por línea del título. */
    heading: [string, string];
    lead: string;
    status: string;
    drawing: string;
  };
  tools: Record<Tool, ToolText>;
  wheelTool: WheelText;
  /** Va debajo de la ruleta. */
  help: {
    stepsTitle: string;
    steps: { name: string; text: string }[];
    questionsTitle: string;
    questions: { question: string; answer: string }[];
  };
  /** Describe la imagen que se ve al compartir el sitio. */
  shareImage: string;
  privacy: string;
  code: string;
  notFound: { title: string; heading: string; lead: string; back: string };
}

/** Los mismos textos en la portada y en la herramienta. */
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
    home: {
      title: "Ruleta y torneos entre amigos",
      description:
        "Una ruleta para sortear nombres entre amigos, gratis y sin cuenta. Los torneos con llaves están en construcción.",
      heading: ["Gira, sale uno", "y a jugar."],
      lead: "Una ruleta para sortear y llaves para jugar torneos. Sin cuenta: todo queda en tu navegador.",
      status: "La ruleta ya funciona. Los torneos están en construcción.",
      drawing:
        "Una ruleta con ocho nombres marca a Javi, y una línea lo lleva a su partido en la llave del torneo.",
    },
    tools: {
      wheel: {
        name: "Ruleta",
        open: "Abrir ruleta",
        see: "Ver la ruleta",
        lead: "Escribe los nombres, gira y listo. Elige qué pasa con quien sale:",
        items: Object.values(modes.es),
        note: "¿Alguien con más opciones? Dale más peso y ocupará más espacio.",
        drawing:
          "Una ruleta con sectores de distinto tamaño. El de Benja es el más grande y el de Nico está vacío porque ya salió.",
      },
      brackets: {
        name: "Torneos",
        open: "Armar torneo",
        see: "Ver los torneos",
        status: "En construcción: todavía no se puede usar.",
        lead: "Anota a los participantes, de 2 a 64, y marca quién gana. La llave avanza sola.",
        items: [
          { name: "Simple", text: "Quien pierde queda fuera." },
          { name: "Doble", text: "Quien pierde baja a otra llave y puede llegar a la final." },
          { name: "Liga", text: "Todos contra todos, con tabla de posiciones." },
        ],
        note: "¿Prefieres sortear los cruces? Trae los resultados de la ruleta, en el orden en que salieron.",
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
      unsaved: "Tu navegador no deja guardar la lista: se perderá al cerrar esta página.",
    },
    help: {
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
    home: {
      title: "Wheel & Brackets for you and your friends",
      description:
        "A wheel to draw names among friends, free and with no account. Tournament brackets are under construction.",
      heading: ["Wheel picks,", "you play."],
      lead: "A wheel for draws and brackets for tournaments. No account: everything stays in your browser.",
      status: "The wheel is ready to use. The brackets are under construction.",
      drawing:
        "A wheel with eight names lands on Javi, and a line carries that name to a match in the tournament bracket.",
    },
    tools: {
      wheel: {
        name: "Wheel",
        open: "Open the wheel",
        see: "See the wheel",
        lead: "Type the names, spin and you’re done. Choose what happens to whoever comes up:",
        items: Object.values(modes.en),
        note: "Someone deserves better odds? Give them more weight and they take up more space.",
        drawing:
          "A wheel with sectors of different sizes. Benja’s is the largest and Nico’s is empty because that name already came up.",
      },
      brackets: {
        name: "Brackets",
        open: "Build a bracket",
        see: "See the brackets",
        status: "Under construction: not available yet.",
        lead: "Add the players, from 2 to 64, and mark who wins. The bracket moves on by itself.",
        items: [
          { name: "Single", text: "Lose once and you’re out." },
          { name: "Double", text: "Losers drop to a second bracket and can still reach the final." },
          { name: "League", text: "Everyone plays everyone, with a standings table." },
        ],
        note: "Rather draw the matchups? Bring in the wheel results, in the order they came up.",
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
      unsaved: "Your browser won’t let the list be saved: it will be lost when you close this page.",
    },
    help: {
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
