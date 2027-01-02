/**
 * The spells' icons on the grimorio's buttons (T23; magia/data/hechizos.ts), 24×24 line drawings in currentColor like
 * ui/icons.ts: each one draws what the spell takes from its insect (the size's two figures, the hornet's eye, the
 * mantis's arm…). A spell with no drawing of its own gets a star.
 */
import { FUNDIDOS } from "@modules/magia/data/hechizos";

const svg = (body: string) => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

export const SPELL_ICON: Readonly<Record<string, string>> = {
  /** A big figure and a small one, with an arrow between. */
  talla: svg('<circle cx="7" cy="5" r="2.2"/><path d="M7 8v8M4 11h6M5 21l2-5 2 5"/><circle cx="18" cy="13" r="1.4"/><path d="M18 15v4M16.5 21l1.5-2 1.5 2"/><path d="M11 9l4 3M15 9v3h-3"/>'),
  /** T45: a figure flying up, with the lines of the air under her (the gravity control). */
  volar: svg('<circle cx="15" cy="5" r="2"/><path d="M14 8l-4 6M10 14l-3 2M12 11l4 2M10 14l2 4"/><path d="M3 20h5M5 17h3M14 21h6"/>'),
  /** T56 (D52): the sizes of «Talla»: a little insect, her own figure, a big one, a colossus over a tree. */
  "talla:insecto": svg('<ellipse cx="12" cy="14" rx="3" ry="4.5"/><circle cx="12" cy="7.5" r="2"/><path d="M11 6l-2-3M13 6l2-3M9 12l-4-2M15 12l4-2M9 15l-4 1M15 15l4 1M9.5 17.5l-3 3M14.5 17.5l3 3"/>'),
  "talla:humana": svg('<circle cx="12" cy="4.5" r="2.5"/><path d="M12 7v8M7 10h10M9 22l3-7 3 7"/>'),
  "talla:gigante": svg('<circle cx="12" cy="4" r="2.5"/><path d="M12 6.5v8M6 9.5h12M8.5 22l3.5-7.5 3.5 7.5"/><path d="M2 22h20M3 16v6M21 16v6"/>'),
  "talla:colosal": svg('<circle cx="15" cy="3.5" r="2.2"/><path d="M15 6v8M10.5 9h9M12.5 22l2.5-8 2.5 8"/><path d="M5 22v-6M2.5 17.5L5 14l2.5 3.5M3 20l2-2.5 2 2.5M1 22h22"/>'),
  /** T56 (D53): «Rastrear»: an eye with the waves of what it finds round it. */
  rastrear: svg('<path d="M3 12s3.5-5 9-5 9 5 9 5-3.5 5-9 5-9-5-9-5z"/><circle cx="12" cy="12" r="2.2"/><path d="M1.5 6.5a12 12 0 0 1 3-2.5M22.5 6.5a12 12 0 0 0-3-2.5M1.5 17.5a12 12 0 0 0 3 2.5M22.5 17.5a12 12 0 0 1-3 2.5"/>'),
  /** T56: «Impulso»: a figure running with the lines of speed behind. */
  impulso: svg('<circle cx="15" cy="4" r="2"/><path d="M14 7l-3 5 4 3-1 6M11 12l-4 1M14 9l4 2"/><path d="M2 9h5M1 13h4M3 17h4"/>'),
  /** T56: «Cuidar»: a heart held in two hands. */
  cuidar: svg('<path d="M12 11.5s-4-2.6-4-5.2A2.2 2.2 0 0 1 12 5a2.2 2.2 0 0 1 4 1.3c0 2.6-4 5.2-4 5.2z"/><path d="M3 13l4 5h7l4-3M21 13l-3 2"/>'),
  /** T56: «Elemental»: the four elements, a quarter each (fire, water, air, earth). */
  elemental: svg('<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/><path d="M7.5 9.5c1-1.5 1.5-2.5 1-4 1.5 1 2 2.5 1.5 4M15 8.5a1.6 1.6 0 0 0 3.2 0c0-1.2-1.6-3-1.6-3s-1.6 1.8-1.6 3M5.5 15.5h4M6.5 17.5h3M14.5 17.5l2-2.5 2 2.5z"/>'),
  /** T44, T54: an insect's round head and antennae over a standing human figure, with the turning arrow of a change. */
  "cambio-de-forma": svg('<circle cx="10" cy="6" r="3"/><path d="M8 3.5L6 1M12 3.5l2-2.5M10 9v7M6 12h8M7.5 22l2.5-6 2.5 6"/><path d="M18 8a4 4 0 0 1 0 8M18 16l-2 1M18 16l1 2"/>'),
  /** T105 (D137): «Abismo»: a swimmer under the waves, with the bubbles of her breath and the weight of the deep over her. */
  abismo: svg('<path d="M2 5c2-1.5 3-1.5 5 0s3 1.5 5 0 3-1.5 5 0 3 1.5 5 0"/><circle cx="8" cy="14" r="1.8"/><path d="M10 14.5l6 1.5 4 -1M12.5 15l-1 3M15 16l1 3"/><circle cx="6" cy="9.5" r=".8"/><circle cx="4.5" cy="11.5" r=".6"/><path d="M12 8v3M10.5 9.5L12 11l1.5-1.5"/>'),
  /** T105 (D137): «Luz»: a glowing ball with its rays (D10: from her eyes; same icon). */
  luz: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>'),
  /** D10: «Ecovisión»: an eye with the arcs of the echo going out and a dot it found. */
  ecovision: svg('<path d="M2 12s3-4 7-4 7 4 7 4-3 4-7 4-7-4-7-4z"/><circle cx="9" cy="12" r="1.6"/><path d="M18 8a6 6 0 0 1 0 8M20.5 5.5a9.5 9.5 0 0 1 0 13"/>'),
  /** A heart line (the body read at a glance). */
  "lectura-del-cuerpo": svg('<path d="M2 12h4l2-5 3 10 2-6 2 3h7"/>'),
  /** A spring. */
  resorte: svg('<path d="M6 4h12M6 20h12M8 7l8 2-8 2 8 2-8 2 8 2"/>'),
  /** Three dots joined by a rope. */
  "cuerda-de-hormigas": svg('<circle cx="5" cy="15" r="2"/><circle cx="12" cy="11" r="2"/><circle cx="19" cy="15" r="2"/><path d="M7 14l3-2M14 12l3 2M3 20h18"/>'),
  /** Mountain peaks. */
  "aire-de-las-cumbres": svg('<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M16 4c1 0 2 1 3 0"/>'),
  /** A cluster of round backs. */
  "abrigo-del-grupo": svg('<circle cx="8" cy="14" r="4"/><circle cx="16" cy="14" r="4"/><circle cx="12" cy="8" r="4"/>'),
  /** A needle and a thread. */
  "hilo-de-seda": svg('<path d="M4 20L18 6"/><circle cx="19" cy="5" r="1.6"/><path d="M4 20c4-1 6 1 9-1s5-1 7 1"/>'),
  /** A figure-of-eight dance with its heading. */
  "rumbo-de-la-danza": svg('<path d="M12 12c-3-4-8-4-8 0s5 4 8 0 8-4 8 0-5 4-8 0z"/><path d="M12 12V3M9 6l3-3 3 3"/>'),
  /** A fuzzy round body. */
  "pelo-de-abejorro": svg('<circle cx="12" cy="12" r="5"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2 2M16.4 16.4l2 2M5.6 18.4l2-2M16.4 7.6l2-2"/>'),
  /** A heavy weight. */
  "fuerza-de-escarabajo": svg('<path d="M4 9h16l-2 11H6z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/>'),
  /** A watchful eye. */
  centinela: svg('<path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v2M12 20v2"/>'),
  /** A folded raptorial arm. */
  "brazo-raptor": svg('<path d="M4 20l5-9 7-4"/><path d="M16 7l4 4-5 2"/><path d="M9 11l4 3"/>'),
  /** Wind lines. */
  "viento-en-los-cercos": svg('<path d="M3 8h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 18h7"/>'),
  /** Six short arms round a centre. */
  "seis-manos": svg('<circle cx="12" cy="12" r="2.5"/><path d="M12 9.5V3M12 14.5V21M9.8 10.8L4.5 7.5M14.2 13.2l5.3 3.3M9.8 13.2l-5.3 3.3M14.2 10.8l5.3-3.3"/>'),
  /** A drop with a jet behind. */
  "chorro-de-ninfa": svg('<path d="M14 4s5 6 5 9a5 5 0 0 1-10 0c0-3 5-9 5-9z"/><path d="M3 14h4M3 18h5M4 10h3"/>'),
  /** A gyroscope. */
  halterio: svg('<circle cx="12" cy="12" r="8"/><ellipse cx="12" cy="12" rx="8" ry="3"/><path d="M12 2v20"/>'),
  /** Hovering: a body over two little waves. */
  cernirse: svg('<ellipse cx="12" cy="8" rx="5" ry="2.5"/><path d="M4 15c2-2 4 2 6 0M14 15c2-2 4 2 6 0M7 19c2-2 4 2 6 0"/>'),
  /** A drop and a cross (care). */
  uncion: svg('<path d="M12 3s5 6 5 10a5 5 0 0 1-10 0c0-4 5-10 5-10z"/><path d="M12 11v5M9.5 13.5h5"/>'),
  // T55 (D50: the spells at hand, each one told apart at a glance): the six powerful ones of sanctuary 1 and the four
  // elementals, which had the star.
  /** Paw prints going away (the wolf's trail). */
  rastro: svg('<circle cx="6" cy="18" r="1.6"/><circle cx="10" cy="13" r="1.6"/><circle cx="14" cy="9" r="1.6"/><circle cx="18" cy="4.5" r="1.6"/><path d="M4 21h4M16 7.5l1-1"/>'),
  /** A nose over a snow line, smelling what is below. */
  "olfato-del-oso": svg('<path d="M5 9a7 5 0 0 1 14 0c0 2-2 3-4 3H9c-2 0-4-1-4-3z"/><circle cx="10" cy="9" r="1"/><circle cx="14" cy="9" r="1"/><path d="M3 16h18M7 19.5h2M12 19.5h2M17 19.5h1"/>'),
  /** Whiskers round a muzzle. */
  "bigotes-de-morsa": svg('<circle cx="12" cy="10" r="3.5"/><path d="M8.5 11L2 9M8.5 12.5L2 14M15.5 11L22 9M15.5 12.5L22 14M10 13.5l-1 7M14 13.5l1 7"/>'),
  /** A whale's song: sound waves going far. */
  "canto-lejano": svg('<path d="M3 13c2-4 6-5 9-3l2 2-2 2c-3 2-7 1-9-1z"/><path d="M16 8c2 1 2 7 0 8M19 5c3 2 3 12 0 14"/>'),
  /** A howling head under the moon. */
  "aullido-de-la-manada": svg('<circle cx="18" cy="5" r="2.5"/><path d="M4 21l3-8 2-6 2 3 4-2-1 4 2 2-5 1-2 6"/>'),
  /** Echo rings from a dot. */
  "eco-de-orca": svg('<circle cx="5" cy="12" r="2"/><path d="M9 8a6 6 0 0 1 0 8M13 5a10 10 0 0 1 0 14M17 3a13 13 0 0 1 0 18"/>'),
  /** A flame. */
  fuego: svg('<path d="M12 2c4 5 7 8 7 13a7 7 0 0 1-14 0c0-3 2-5 3-7 1 2 2 3 4 3-1-3-1-6 0-9z"/><path d="M12 21a3 3 0 0 1-3-3c0-2 3-4 3-6 1 2 3 4 3 6a3 3 0 0 1-3 3z"/>'),
  /** A drop and the rain under it. */
  agua: svg('<path d="M12 2s5 6 5 9.5a5 5 0 0 1-10 0C7 8 12 2 12 2z"/><path d="M6 18l-1 3M12 18l-1 3M18 18l-1 3"/>'),
  /** A whirlwind. */
  aire: svg('<path d="M3 5h15M5 9h12M7 13h9M9 17h6M11 21h2"/>'),
  /** A rock resting on the ground. */
  tierra: svg('<path d="M5 17l2-8 5-4 6 3 2 9z"/><path d="M9 9l3 3 4-2M2 21h20"/>'),
};

/**
 * T54 (D49): which state spells are on now (volar, talla, cambio de forma), for the mark on their icon. The level's
 * grimorio sets it (src/grimorio-jugadora.ts); without it, none.
 */
let activo: (id: string) => boolean = () => false;
export function marcarActivos(f: (id: string) => boolean): void {
  activo = f;
}
/** T54: the mark of a state spell that is on: a green disc with a tick, at the icon's top right. */
const MARCA = '<circle cx="20" cy="4.5" r="4.2" fill="#55d16a" stroke="none"/><path d="M18 4.6l1.5 1.5 2.7-3" stroke="#0e2e16" stroke-width="1.8"/>';

/**
 * A spell's icon (a star for one with no drawing); a state spell that is on carries its mark (`marca`: by default, the
 * player's grimorio; false for someone else's, as the bee's card).
 */
/** T56: an option of a spell that joined others («rastrear:eco») draws what the spell it was drew (`FUNDIDOS`). */
const ANTES: Readonly<Record<string, string>> = Object.fromEntries(Object.entries(FUNDIDOS).map(([antes, clave]) => [clave, antes]));

export const spellIcon = (id: string, marca = activo(id)): string => {
  const i = SPELL_ICON[id] ?? SPELL_ICON[ANTES[id] ?? ""] ?? svg('<path d="M12 2l3 7h7l-5.5 4.5 2 7.5L12 16.5 5.5 21l2-7.5L2 9h7z"/>');
  return marca ? i.replace("</svg>", `${MARCA}</svg>`) : i;
};
