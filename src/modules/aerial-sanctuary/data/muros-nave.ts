import { HOLLOW, NAVE } from "./montana";

/**
 * THE ART ON THE HALL'S WALLS AND ROOF (docs/design/montana-hueca.md «Muros: paneles, registros y el sol»; Berón
 * 2026-11-28: «podemos usar algunas áreas de las paredes de la pirámide con geroglíficos… los paneles de las paredes
 * pueden ser más grandes para que la pared no se vea tan cargada… geroglíficos gigantes para ser visibles a la
 * distancia, también se pueden colocar pinturas o florituras griegas… a sus dioses olímpicos… juntar los paneles para
 * formar soles y planetas»).
 *
 * The composition (nuestro): the walls keep the station's panels, bigger (one 40 m panel a tile, `WALL_ART.panelM`);
 * one register two panels high (80–160 m over the sea) runs round the hall at intervals, three plaques a wall of four
 * panels each (160 × 80 m) with five panels of bare wall between them. Each wall's middle plaque is Egyptian (its
 * hieroglyphs in columns, as on a temple's wall) and its two side plaques Greek (the twelve Olympians in relief on a blue
 * ground between meanders and palmettes, as on the Parthenon's east frieze); on the north wall the residence takes the
 * middle (data/residencia-pared.ts), so it is flanked by two Egyptian plaques under the sun. A meander (greca) runs along
 * the walls' top as a cornice. On the north face of the roof, the one seen in front on coming in by the south gates,
 * panels are gathered into the sun and its eight planets on their orbits. Whatever stands on a wall (the residence, a
 * floor built on it) keeps its place: a plaque or cornice stretch that would touch it is left out (`wallArt` keepOut).
 */

/** A sign of Gardiner's list: its code, what it shows, its sound or meaning. REAL. */
export interface GardinerSign {
  readonly code: string;
  readonly shows: string;
  readonly value: string;
}

const GARDINER_SRC =
  "A. H. Gardiner, Egyptian Grammar (3.ª ed., Griffith Institute, Oxford, 1957), Sign List; https://en.wikipedia.org/wiki/List_of_Egyptian_hieroglyphs";

/** The signs drawn on the walls (Gardiner's codes). REAL: their shapes are drawn by our code from the sign list. */
export const GARDINER: readonly GardinerSign[] = [
  { code: "D4", shows: "ojo", value: "ỉr (hacer)" },
  { code: "D21", shows: "boca", value: "r" },
  { code: "D36", shows: "antebrazo", value: "ꜥ" },
  { code: "F35", shows: "corazón y tráquea", value: "nfr (bueno, perfecto)" },
  { code: "M17", shows: "junco florido", value: "ỉ" },
  { code: "M23", shows: "junco (sut)", value: "sw (rey, en nswt)" },
  { code: "N1", shows: "cielo", value: "pt (cielo)" },
  { code: "N5", shows: "disco solar", value: "rꜥ (sol, Ra)" },
  { code: "N14", shows: "estrella", value: "sbꜣ (estrella)" },
  { code: "N16", shows: "tierra con granos de arena", value: "tꜣ (tierra)" },
  { code: "N35", shows: "onda de agua", value: "n" },
  { code: "O1", shows: "planta de una casa", value: "pr (casa)" },
  { code: "Q3", shows: "taburete", value: "p" },
  { code: "R4", shows: "pan sobre una estera", value: "ḥtp (ofrenda, paz)" },
  { code: "R8", shows: "mástil con banderola", value: "nṯr (dios)" },
  { code: "R11", shows: "pilar djed", value: "ḏd (estabilidad)" },
  { code: "S34", shows: "anj (correa de sandalia)", value: "ꜥnḫ (vida)" },
  { code: "S38", shows: "cayado", value: "ḥqꜣ (gobernar)" },
  { code: "S40", shows: "cetro uas", value: "wꜣs (dominio)" },
  { code: "V30", shows: "cesta", value: "nb (señor)" },
  { code: "X1", shows: "pan", value: "t" },
  { code: "X8", shows: "pan cónico", value: "dỉ (dar)" },
  { code: "Y5", shows: "tablero de senet", value: "mn" },
  { code: "Z1", shows: "trazo", value: "ideograma (la cosa misma)" },
];

/** A phrase written on a plaque: its signs (left to right, top to bottom), its transliteration and meaning. REAL. */
export interface GlyphPhrase {
  readonly id: string;
  readonly signs: readonly string[];
  readonly translit: string;
  readonly es: string;
  /** Written inside a cartouche (V10), as a royal or a god's name. */
  readonly cartouche?: boolean;
}

/** Real phrases of temples and tombs (Gardiner 1957 and its sign list; Allen, Middle Egyptian, 2014). REAL. */
export const GLYPH_PHRASES: readonly GlyphPhrase[] = [
  { id: "anj-dyed-uas", signs: ["S34", "R11", "S40"], translit: "ꜥnḫ ḏd wꜣs", es: "vida, estabilidad, dominio" },
  { id: "ra", signs: ["D21", "D36", "N5"], translit: "rꜥ", es: "Ra, el sol", cartouche: true },
  { id: "amon", signs: ["M17", "Y5", "N35"], translit: "ỉmn", es: "Amón", cartouche: true },
  { id: "hetep-di-nesu", signs: ["M23", "X1", "R4", "X8"], translit: "ḥtp dỉ nswt", es: "una ofrenda que el rey da (comienzo de la fórmula de ofrendas)" },
  { id: "neb-tawy", signs: ["V30", "N16", "N16"], translit: "nb tꜣwy", es: "señor de las Dos Tierras" },
  { id: "netjer-nefer", signs: ["R8", "F35"], translit: "nṯr nfr", es: "el dios perfecto" },
  { id: "pet", signs: ["Q3", "X1", "N1"], translit: "pt", es: "el cielo" },
  { id: "seba", signs: ["N14"], translit: "sbꜣ", es: "estrella" },
  { id: "per", signs: ["O1", "Z1"], translit: "pr", es: "casa" },
  { id: "heqa", signs: ["S38"], translit: "ḥqꜣ", es: "gobernante" },
  { id: "ir", signs: ["D4"], translit: "ỉr", es: "hacer" },
];
export const GLYPH_SOURCE = `${GARDINER_SRC}; J. P. Allen, Middle Egyptian (3.ª ed., Cambridge, 2014)`;

/** One of the twelve Olympians as the Parthenon's east frieze shows them, with the attribute that tells who they are. */
export interface Olympian {
  readonly id: string;
  readonly name: string;
  readonly greek: string;
  readonly attribute: string;
}

/** REAL: the twelve gods of the Parthenon's east frieze (British Museum; Burkert, Greek Religion, 1985) and their attributes. */
export const OLYMPIANS: readonly Olympian[] = [
  { id: "zeus", name: "Zeus", greek: "ΖΕΥΣ", attribute: "rayo y cetro" },
  { id: "hera", name: "Hera", greek: "ΗΡΑ", attribute: "corona (polos) y cetro" },
  { id: "poseidon", name: "Poseidón", greek: "ΠΟΣΕΙΔΩΝ", attribute: "tridente" },
  { id: "demeter", name: "Deméter", greek: "ΔΗΜΗΤΗΡ", attribute: "espigas de trigo" },
  { id: "atenea", name: "Atenea", greek: "ΑΘΗΝΑ", attribute: "casco, lanza y escudo" },
  { id: "ares", name: "Ares", greek: "ΑΡΗΣ", attribute: "casco y espada" },
  { id: "apolo", name: "Apolo", greek: "ΑΠΟΛΛΩΝ", attribute: "lira" },
  { id: "artemisa", name: "Artemisa", greek: "ΑΡΤΕΜΙΣ", attribute: "arco" },
  { id: "hermes", name: "Hermes", greek: "ΕΡΜΗΣ", attribute: "caduceo y pétaso alado" },
  { id: "afrodita", name: "Afrodita", greek: "ΑΦΡΟΔΙΤΗ", attribute: "espejo" },
  { id: "hefesto", name: "Hefesto", greek: "ΗΦΑΙΣΤΟΣ", attribute: "martillo" },
  { id: "dioniso", name: "Dioniso", greek: "ΔΙΟΝΥΣΟΣ", attribute: "tirso y cántaro" },
];
export const OLYMPIAN_SOURCE =
  "Friso este del Partenón, bloques IV–VI (British Museum, https://www.britishmuseum.org/collection/object/G_1816-0610-19); W. Burkert, Greek Religion (Harvard, 1985); fondo azul pintado: G. Verri, British Museum, 2009 (restos de azul egipcio en el friso)";

/** A planet of the sun's group: its real diameter (Earth = 1) and colour. REAL (NASA); the drawn sizes and orbits: nuestro. */
export interface Planet {
  readonly id: string;
  readonly name: string;
  readonly diameter: number;
  readonly colour: number;
  readonly ring?: boolean;
}
export const PLANETS: readonly Planet[] = [
  { id: "mercurio", name: "Mercurio", diameter: 0.383, colour: 0x9c9a96 },
  { id: "venus", name: "Venus", diameter: 0.949, colour: 0xe2c37a },
  { id: "tierra", name: "Tierra", diameter: 1, colour: 0x3f78c9 },
  { id: "marte", name: "Marte", diameter: 0.532, colour: 0xc1502a },
  { id: "jupiter", name: "Júpiter", diameter: 11.21, colour: 0xd3a06c },
  { id: "saturno", name: "Saturno", diameter: 9.45, colour: 0xe0c98a, ring: true },
  { id: "urano", name: "Urano", diameter: 4.01, colour: 0x9bd3dc },
  { id: "neptuno", name: "Neptuno", diameter: 3.88, colour: 0x4766d1 },
];
export const PLANET_SOURCE = "NASA, Planetary Fact Sheet (https://nssdc.gsfc.nasa.gov/planetary/factsheet/planet_table_ratio.html): diámetros relativos a la Tierra y orden";

/** The composition's sizes, m (nuestro). */
export const WALL_ART = {
  /** One wall panel (a tile of the texture): bigger than the 24 m tile of 2 × 2 panels before, so the wall is calmer. */
  panelM: 40,
  /** The register: two panel rows, over the shore's plants (the tallest Carboniferous trees reach ~40 m). */
  register: { y0: 80, y1: 160 },
  /** A plaque: 4 panels wide; its first panel column on each wall (of 32), and how far it stands out (relief). */
  plaqueCols: 4,
  slots: [5, 14, 23],
  depth: 1.2,
  /** Each wall's plaques, left to right as one sees it from inside (walls: 0 south, 1 east, 2 north, 3 west). */
  pattern: [
    ["griego", "egipcio", "griego"],
    ["griego", "egipcio", "griego"],
    ["egipcio", "egipcio", "egipcio"],
    ["griego", "egipcio", "griego"],
  ] as const,
  /** The cornice's meander along the walls' top. */
  cornice: { h: 12, depth: 0.8 },
  /** Room left around whatever stands on a wall. */
  clear: 6,
} as const;

/** The sun's group on the north face of the roof (nuestro): its middle up the slope, the sun and the orbits, m. */
export const SOLAR = {
  /** The face (as the walls: 2 = north, the one in front of the south gates). */
  face: 2,
  /** The sun's middle, m up the slope from the face's foot (along the face, from the middle of its base). */
  v: 470,
  sunR: 56,
  rays: { n: 16, r0: 61, r1: 82 },
  orbits: [100, 124, 148, 172, 198, 226, 254, 282],
  /** Each planet's angle on its orbit, degrees from the face's «right» (along u), counterclockwise. */
  angles: [200, 35, 140, 300, 230, 20, 115, 330],
  /** A planet's drawn radius: 8 m plus 5 m × √diameter (a visible Mercury, a Jupiter not 30 times as big). */
  r: (d: number) => 8 + 5 * Math.sqrt(d),
  orbitW: 4,
  /** How far its panels stand out of the roof. */
  depth: 0.6,
} as const;

export type ArtKind = "egipcio" | "griego";

/** A rectangle on a wall: `u` m along it from its first corner (as the hall's walls are drawn), `y` m over the sea. */
export interface WallRect {
  readonly wall: number;
  readonly u0: number;
  readonly u1: number;
  readonly y0: number;
  readonly y1: number;
}

export interface Plaque extends WallRect {
  readonly id: string;
  readonly kind: ArtKind;
  /** Its phrases (egipcio) or its gods (griego). */
  readonly content: readonly string[];
}

export interface WallArtPlan {
  readonly plaques: readonly Plaque[];
  /** The cornice's stretches (along the walls' top, broken where something stands on the wall). */
  readonly cornice: readonly WallRect[];
}

/** The four walls' corners, in the order the hall draws them (adapters/three/s3-mountain.ts), and their length. */
const X0 = HOLLOW.x - NAVE.half;
const X1 = HOLLOW.x + NAVE.half;
const Z0 = HOLLOW.z - NAVE.half;
const Z1 = HOLLOW.z + NAVE.half;
export const WALL_CORNERS: readonly { readonly x: number; readonly z: number }[] = [
  { x: X0, z: Z0 },
  { x: X1, z: Z0 },
  { x: X1, z: Z1 },
  { x: X0, z: Z1 },
];
export const WALL_LEN = 2 * NAVE.half;

/** World (x, y, z) of a point on a wall. */
export function wallPoint(wall: number, u: number, y: number): { x: number; y: number; z: number } {
  const a = WALL_CORNERS[wall]!;
  const b = WALL_CORNERS[(wall + 1) % 4]!;
  const t = u / WALL_LEN;
  return { x: a.x + (b.x - a.x) * t, y, z: a.z + (b.z - a.z) * t };
}

/** Where a box (world, x/y/z ranges) touches a wall (within `near` m of it), as a rectangle on that wall. */
export function wallRectOf(box: { x0: number; x1: number; y0: number; y1: number; z0: number; z1: number }, near = 3): WallRect[] {
  const out: WallRect[] = [];
  const along = (wall: number, p0: number, p1: number) => {
    const a = WALL_CORNERS[wall]!;
    const b = WALL_CORNERS[(wall + 1) % 4]!;
    const horiz = a.z === b.z;
    const s = horiz ? Math.sign(b.x - a.x) : Math.sign(b.z - a.z);
    const o = horiz ? a.x : a.z;
    const u0 = (p0 - o) * s;
    const u1 = (p1 - o) * s;
    out.push({ wall, u0: Math.min(u0, u1), u1: Math.max(u0, u1), y0: box.y0, y1: box.y1 });
  };
  const spanX = box.x1 > X0 && box.x0 < X1;
  const spanZ = box.z1 > Z0 && box.z0 < Z1;
  const clampX = (v: number) => Math.min(X1, Math.max(X0, v));
  const clampZ = (v: number) => Math.min(Z1, Math.max(Z0, v));
  if (spanX && box.z0 <= Z0 + near && box.z1 >= Z0 - near) along(0, clampX(box.x0), clampX(box.x1));
  if (spanZ && box.x1 >= X1 - near && box.x0 <= X1 + near) along(1, clampZ(box.z0), clampZ(box.z1));
  if (spanX && box.z1 >= Z1 - near && box.z0 <= Z1 + near) along(2, clampX(box.x0), clampX(box.x1));
  if (spanZ && box.x0 <= X0 + near && box.x1 >= X0 - near) along(3, clampZ(box.z0), clampZ(box.z1));
  return out;
}

const touches = (a: WallRect, b: WallRect, m: number) =>
  a.wall === b.wall && a.u0 < b.u1 + m && b.u0 < a.u1 + m && a.y0 < b.y1 + m && b.y0 < a.y1 + m;

/** Deal `items` over `n` bins as evenly as possible, in order. */
function deal<T>(items: readonly T[], n: number): T[][] {
  const bins: T[][] = Array.from({ length: n }, () => []);
  if (n === 0) return bins;
  items.forEach((it, i) => bins[Math.floor((i * n) / items.length)]!.push(it));
  return bins;
}

/**
 * The plaques and the cornice, leaving out what touches `keepOut` (whatever stands on a wall). Every phrase and every
 * Olympian is shown however many plaques are left: they are dealt over the plaques of their kind.
 */
export function wallArt(keepOut: readonly WallRect[] = []): WallArtPlan {
  const P = WALL_ART.panelM;
  const free = (r: WallRect) => !keepOut.some((k) => touches(r, k, WALL_ART.clear));
  const slots: { wall: number; u0: number; kind: ArtKind }[] = [];
  for (let wall = 0; wall < 4; wall++)
    WALL_ART.slots.forEach((col, i) => {
      const r = { wall, u0: col * P, u1: (col + WALL_ART.plaqueCols) * P, ...WALL_ART.register };
      if (free(r)) slots.push({ wall, u0: r.u0, kind: WALL_ART.pattern[wall]![i]! });
    });
  const eg = slots.filter((s) => s.kind === "egipcio");
  const gr = slots.filter((s) => s.kind === "griego");
  const phrases = deal(GLYPH_PHRASES.map((p) => p.id), eg.length);
  const gods = deal(OLYMPIANS.map((o) => o.id), gr.length);
  const plaques = slots.map((s): Plaque => {
    const list = s.kind === "egipcio" ? eg : gr;
    const k = list.indexOf(s);
    return {
      id: `${s.kind}-${s.wall}-${Math.round(s.u0 / P)}`,
      kind: s.kind,
      wall: s.wall,
      u0: s.u0,
      u1: s.u0 + WALL_ART.plaqueCols * P,
      ...WALL_ART.register,
      content: (s.kind === "egipcio" ? phrases : gods)[k]!,
    };
  });
  // The cornice: each wall's top, cut around what stands on it.
  const cornice: WallRect[] = [];
  const y1 = NAVE.wallTopY;
  const y0 = y1 - WALL_ART.cornice.h;
  for (let wall = 0; wall < 4; wall++) {
    const cuts = keepOut
      .filter((k) => k.wall === wall && k.y1 > y0 - WALL_ART.clear && k.y0 < y1 + WALL_ART.clear)
      .map((k) => [k.u0 - WALL_ART.clear, k.u1 + WALL_ART.clear] as const)
      .sort((a, b) => a[0] - b[0]);
    let u = 0;
    for (const [c0, c1] of cuts) {
      if (c0 > u) cornice.push({ wall, u0: u, u1: c0, y0, y1 });
      u = Math.max(u, c1);
    }
    if (u < WALL_LEN) cornice.push({ wall, u0: u, u1: WALL_LEN, y0, y1 });
  }
  return { plaques, cornice };
}

/** The roof's slope length, from a face's foot to the apex, m. */
export const FACE_SLOPE_M = Math.hypot(NAVE.half, NAVE.apexY - NAVE.wallTopY);

/**
 * World (x, y, z) of a point on a roof face: `u` m along it from the middle of its base (the same way as its wall), `v` m
 * up the slope from its foot.
 */
export function facePoint(face: number, u: number, v: number): { x: number; y: number; z: number } {
  const base = wallPoint(face, NAVE.half + u, NAVE.wallTopY);
  const t = v / FACE_SLOPE_M;
  return { x: base.x + (HOLLOW.x - base.x) * t, y: NAVE.wallTopY + (NAVE.apexY - NAVE.wallTopY) * t, z: base.z + (HOLLOW.z - base.z) * t };
}

/** How far a point (u, v) of a face is inside its triangle (its nearest edge), m along the face. */
export function insideFace(u: number, v: number): number {
  const k = NAVE.half / FACE_SLOPE_M;
  const side = (NAVE.half * (1 - v / FACE_SLOPE_M) - Math.abs(u)) / Math.hypot(1, k);
  return Math.min(v, side);
}

export interface SolarBody {
  readonly id: string;
  /** On the face: u along, v up the slope, m; its drawn radius (a ring's outer radius for Saturn), m. */
  readonly u: number;
  readonly v: number;
  readonly r: number;
  readonly outer: number;
  readonly orbit: number;
  readonly colour: number;
  readonly ring: boolean;
}

/** The sun's group, on its face: each planet on its orbit at its angle. */
export function solarGroup(): { readonly face: number; readonly sun: { u: number; v: number; r: number; outer: number }; readonly planets: readonly SolarBody[] } {
  const planets = PLANETS.map((p, i): SolarBody => {
    const orbit = SOLAR.orbits[i]!;
    const a = (SOLAR.angles[i]! * Math.PI) / 180;
    const r = SOLAR.r(p.diameter);
    return { id: p.id, u: orbit * Math.cos(a), v: SOLAR.v + orbit * Math.sin(a), r, outer: p.ring ? r * 2.1 : r, orbit, colour: p.colour, ring: !!p.ring };
  });
  return { face: SOLAR.face, sun: { u: 0, v: SOLAR.v, r: SOLAR.sunR, outer: SOLAR.rays.r1 }, planets };
}
