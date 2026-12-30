import type { Lang, Tool } from "./routes";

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
    description: string;
    /** Una entrada por línea del título. */
    heading: [string, string];
    lead: string;
    status: string;
    drawing: string;
  };
  tools: Record<Tool, ToolText>;
  wheelTool: WheelText;
  privacy: string;
  code: string;
  notFound: { title: string; heading: string; lead: string; back: string };
}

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
        "Una ruleta para sortear y llaves para jugar torneos. Sin cuenta: todo queda en tu navegador.",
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
        status: "Por ahora solo tiene el modo normal, sin pesos.",
        lead: "Escribe los nombres, gira y listo. Elige qué pasa con quien sale:",
        items: [
          { name: "Normal", text: "Sigue en la ruleta y puede volver a salir." },
          { name: "Eliminación", text: "Sale de la ruleta hasta que quede uno." },
          { name: "Acumulación", text: "Suma un punto cada vez que gana." },
        ],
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
      unsaved: "Tu navegador no deja guardar la lista: se perderá al cerrar esta página.",
    },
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
        "A wheel for draws and brackets for tournaments. No account: everything stays in your browser.",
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
        status: "For now it only has the normal mode, without weights.",
        lead: "Type the names, spin and you’re done. Choose what happens to whoever comes up:",
        items: [
          { name: "Normal", text: "Stays on the wheel and can come up again." },
          { name: "Elimination", text: "Leaves the wheel until only one is left." },
          { name: "Accumulation", text: "Scores a point with every win." },
        ],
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
      unsaved: "Your browser won’t let the list be saved: it will be lost when you close this page.",
    },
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
