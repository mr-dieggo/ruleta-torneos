import type { Lang, Tool } from "./routes";

interface ToolText {
  name: string;
  open: string;
  see: string;
  lead: string;
  items: { name: string; text: string }[];
  note: string;
  drawing: string;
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
  notReady: string;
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
      status: "En construcción: por ahora solo puedes ver cómo serán.",
      drawing:
        "Una ruleta con ocho nombres marca a Javi, y una línea lo lleva a su partido en la llave del torneo.",
    },
    tools: {
      wheel: {
        name: "Ruleta",
        open: "Abrir ruleta",
        see: "Ver la ruleta",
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
    notReady: "En construcción: todavía no se puede usar.",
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
      status: "Under construction: for now, you can only see what they’ll be like.",
      drawing:
        "A wheel with eight names lands on Javi, and a line carries that name to a match in the tournament bracket.",
    },
    tools: {
      wheel: {
        name: "Wheel",
        open: "Open the wheel",
        see: "See the wheel",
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
    notReady: "Under construction: not available yet.",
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
