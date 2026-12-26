import { CELDA_OBSTACULOS, OBSTACULOS_CONVIVENCIA } from "../data/convivencia-obstaculos";
import { INTERIORES_MATRIZ } from "../data/matriz-interiores";
import { SALAS_APARTE_MATRIZ } from "../data/matriz-salas";
import { PLANO_SAB002_MODELO } from "../data/sab002-plano";
import { SALAS_SAB002 } from "../data/sab002-salas";
import { CELDA_SALAS_SAB006, SALAS_SAB006 } from "../data/sab006-salas";
import { CELDA_RESIDENCIAS, LLEGADAS_RESIDENCIAS, OBSTACULOS_RESIDENCIAS } from "../data/residencias-obstaculos";
import { EDIFICIO_CONVIVENCIA } from "./convivencia";
import { EDIFICIO_ESCUELA } from "./escuela";
import { EdificioArbol } from "./edificio-arbol";
import { EDIFICIO_MATRIZ } from "./matriz";
import { EDIFICIO_RESIDENCIAS } from "./residencias";

/**
 * LAS SALAS INTERIORES, escena aparte (Berón 2026-12-21 20:50: «cada edificio tendrá su interior como si fuese una escena
 * aparte, desde fuera solo se ve el exterior y quizás una ficción del interior, para realmente ver e interactuar con el
 * interior 3d es necesario entrar en el árbol»; 20:52: «mundos aparte… sin dar importancia a la coherencia
 * interior-exterior»). Cada sala es un modelo suelto, idéntico a su lámina, con la sabana pintada tras sus cristales
 * (tools/blender/residencias_salas.py, convivencia_salas.py → public/modelos/<glb>.glb.gz); se entra por una puerta del
 * exterior (el botón naranja «Entrar») o desde el Mapa, y «Salir» devuelve a donde estaba.
 *
 * Para añadir las salas de otro edificio-árbol: su modelo, una entrada en SALAS_INTERIORES (forma del suelo, muebles que
 * paran, llegada) y sus puertas en PUERTAS_SALAS (docs/edificios-arbol/README.md «Interiores»).
 *
 * Plano de la sala: metros, 0 su centro, x e y como en Blender (en la escena, x y −z), el suelo a 0. Puro.
 */

/** Where one walks in a room. redonda: a round floor (a dome over it); ovalo: an oval with a neck to its door (+x). */
export type FormaSala =
  | { readonly tipo: "redonda"; readonly r: number }
  | { readonly tipo: "ovalo"; readonly a: number; readonly b: number; readonly cuello?: { readonly hasta: number; readonly medio: number } };

/** Something that stops her (a bed, a table, a bar): a circle of the room's plan. */
export interface Obstaculo {
  readonly x: number;
  readonly y: number;
  readonly r: number;
}

export interface SalaInterior {
  readonly id: string;
  /** The building it belongs to (the Mapa's group, the line at the corner). */
  readonly edificio: string;
  readonly nombre: string;
  readonly desc: string;
  /** Its sheet. */
  readonly lamina: string;
  /** Its model, under public/modelos/, without «.glb.gz». */
  readonly glb: string;
  readonly forma: FormaSala;
  readonly obstaculos: readonly Obstaculo[];
  /** The ceiling's height (in a dome, over its middle: it falls to the floor at the wall). */
  readonly alto: number;
  readonly cupula: boolean;
  /** Where she appears and what she looks at (the sheet's view, for the rooms that are a picture). */
  readonly llegada: { readonly x: number; readonly y: number; readonly mira: { readonly x: number; readonly y: number } };
  /**
   * A room with floors over its floor (galleries and their stairs, the Matriz): the floor she steps on at a point with
   * her feet at `pies`, or undefined where something stops her. Without it, the floor is flat at 0 and `obstaculos` stop.
   */
  readonly piso?: (x: number, y: number, pies: number) => number | undefined;
  /**
   * A room cut from its building's own model: where its middle and floor are in that building's plan. The humans there
   * on their jornada are then seen in it (each where they are, moved to the room). `ancha`: a room drawn wider than
   * its place in the building has its things, and so its people, that many times as far from its middle.
   */
  readonly origen?: { readonly edificio: EdificioArbol; readonly bx: number; readonly by: number; readonly z: number; readonly ancha?: number };
  /**
   * Its points: the way out of the building and its doors to other rooms. Without them, one point: the way out, where
   * she arrives (`pasosDe`).
   */
  readonly pasos?: readonly PasoSala[];
}

/**
 * A POINT OF A ROOM where the button is offered, marked by a light on its floor (Berón 2026-12-25: «veo el botón de salir
 * siempre en lugar de mostrarse solo en el punto de salida… se debería colocar una luz o similar en los puntos de entrada
 * y salida y en los puntos para pasar a otras salas sería de otro color»). Without `a`, the way out of the building
 * («Salir»); with it, the door to that room («Pasar»). Common to every tree-building's rooms.
 */
export interface PasoSala {
  readonly x: number;
  readonly y: number;
  /** How near she must stand, m. */
  readonly r: number;
  /** The room this door leads to (a `SalaInterior` id); none: the way out. */
  readonly a?: string;
}
/** How near a point she must stand for its button, m. */
export const ALCANCE_PASO = 2.4;

/** A room's points. One that declares none has its way out where she arrives. */
export function pasosDe(s: SalaInterior): readonly PasoSala[] {
  return s.pasos ?? (SALIDAS.get(s) ?? SALIDAS.set(s, [{ x: s.llegada.x, y: s.llegada.y, r: ALCANCE_PASO }]).get(s)!);
}
const SALIDAS = new WeakMap<SalaInterior, readonly PasoSala[]>();

/**
 * The point she stands at (the nearest, if two reach her), or none: then no button. pies: her height over the room's
 * floor; in a room of several levels (`piso`) a point is only on the floor its light stands on, not a gallery over it.
 */
export function pasoEn(s: SalaInterior, x: number, y: number, pies = 0): PasoSala | undefined {
  let mejor: PasoSala | undefined;
  let k = 1;
  for (const p of pasosDe(s)) {
    if (s.piso && Math.abs(pies - (sueloSala(s, p.x, p.y, 0) ?? 0)) > 1) continue;
    const d = Math.hypot(x - p.x, y - p.y) / p.r;
    if (d <= k) [mejor, k] = [p, d];
  }
  return mejor;
}

/** Where she appears in a room coming through the door from another (`desde`, its id): before the door back, looking at the room's middle; from outside, or with no such door, where one always arrives. */
export function llegadaPor(s: SalaInterior, desde?: string): SalaInterior["llegada"] {
  const p = desde === undefined ? undefined : pasosDe(s).find((q) => q.a === desde);
  return p ? { x: p.x, y: p.y, mira: { x: 0, y: 0 } } : s.llegada;
}

/**
 * A door in the exterior: standing within `r` of its middle (cx, cz) at its floor's height, the orange button offers its
 * room; on leaving it, she stands at (x, z) on that floor (y), if she came from the Mapa.
 */
export interface PuertaSala {
  readonly sala: string;
  readonly cx: number;
  readonly cz: number;
  readonly r: number;
  readonly x: number;
  readonly z: number;
  readonly y: number;
}

const RAD = Math.PI / 180;
const polar = (r: number, grados: number) => ({ x: r * Math.cos(grados * RAD), y: r * Math.sin(grados * RAD) });
/** A curved bench or a sofa: circles along an arc. */
const arco = (a0: number, a1: number, r: number, grueso: number): Obstaculo[] => {
  const n = Math.max(2, Math.ceil(((a1 - a0) * RAD * r) / grueso));
  return Array.from({ length: n + 1 }, (_, i) => ({ ...polar(r, a0 + ((a1 - a0) * i) / n), r: grueso / 2 + 0.05 }));
};

// ── The Residencias' rooms (tools/blender/residencias_salas.py; their furniture's cells and their doors' arrival come
// from its mode «obstaculos»: data/residencias-obstaculos.ts) ───────────────────────────────────────────────────────────
const C_R = 9.0;
const celdas = (k: string): Obstaculo[] => (OBSTACULOS_RESIDENCIAS[k] ?? []).map(([x, y]) => ({ x, y, r: CELDA_RESIDENCIAS * 0.6 }));
/** A room of the Residencias whose arrival and furniture the model gives; it looks at the room's middle. */
const residencia = (k: string, s: Omit<SalaInterior, "id" | "edificio" | "glb" | "obstaculos" | "llegada">): SalaInterior => {
  const l = LLEGADAS_RESIDENCIAS[k]!;
  return { id: `residencias:${k}`, edificio: "Residencias Comunitarias", glb: `residencias-${k}`, obstaculos: celdas(k), llegada: { ...l, mira: { x: 0, y: 0 } }, ...s };
};
const VIVIENDA = residencia("vivienda", {
  nombre: "La vivienda",
  desc: "S04: la cápsula de cúpula, la cama bajo el altillo, la cocinita y el baño, la mesa redonda",
  lamina: "SAB-004 S04",
  forma: { tipo: "redonda", r: 3.9 },
  alto: 4.5,
  cupula: true,
});
const DORMITORIO = residencia("dormitorio", {
  nombre: "La vivienda grande",
  desc: "N1: la cama sobre su alfombra redonda, el escritorio curvo, el baño de cristal, el árbol de agua y el ventanal",
  lamina: "SAB-004 N1",
  forma: { tipo: "ovalo", a: 3.1, b: 2.15 },
  alto: 2.6,
  cupula: false,
});
const COCINA = residencia("cocina", {
  nombre: "La cocina",
  desc: "N3: la isla de estantes con su palmera de cristal, los fogones, el horno de cúpula, la nevera y la despensa",
  lamina: "SAB-004 N3",
  forma: { tipo: "redonda", r: 4.4 },
  alto: 2.85,
  cupula: false,
});
const SALON = residencia("salon", {
  nombre: "El salón",
  desc: "N4: el sofá curvo, las sillas huevo, los pufs y la mesa de frutas bajo el rosetón, entre librerías y ventanales",
  lamina: "SAB-004 N4",
  forma: { tipo: "redonda", r: 3.9 },
  alto: 3.3,
  cupula: false,
});
const BANO = residencia("bano", {
  nombre: "El baño",
  desc: "N5: el lavabo doble bajo los espejos redondos, la ducha de cristal, la bañera exenta y la flor de luz del suelo",
  lamina: "SAB-004 N5",
  forma: { tipo: "redonda", r: 3.9 },
  alto: 3.3,
  cupula: false,
});
const COMEDOR: SalaInterior = {
  id: "residencias:comedor",
  edificio: "Residencias Comunitarias",
  nombre: "El comedor del árbol de agua",
  desc: "S14: mesas redondas con sillas de tonel alrededor del árbol de agua, bajo la bóveda de troncos vivos",
  lamina: "SAB-004 S14",
  glb: "residencias-comedor",
  forma: { tipo: "redonda", r: C_R - 1.1 },
  obstaculos: [
    { x: 0, y: 0, r: 2.5 }, // the round bar and the tree of water
    ...Array.from({ length: 8 }, (_, i) => ({ ...polar(i % 2 ? 5.2 : 5.6, 292.5 + 45 * i), r: 1.25 })), // the tables
    ...arco(168, 200, C_R - 1.5, 0.9),
    ...arco(340, 372, C_R - 1.5, 0.9), // the sofas by the glass
  ],
  alto: 6.8,
  cupula: true,
  llegada: { x: 0, y: -7.4, mira: { x: 0, y: 0 } },
};
const HUERTO = residencia("huerto", {
  nombre: "El invernadero",
  desc: "S06: el árbol en Y que vierte el agua de su copa al depósito, las ocho zonas de cultivo, torres, estantes y mesas",
  lamina: "SAB-004 S06",
  forma: { tipo: "redonda", r: 7.3 },
  alto: 8.4,
  cupula: true,
});
const CRIANZA = residencia("crianza", {
  nombre: "La crianza",
  desc: "S15: bajo la cúpula baja, el árbol de agua en el núcleo y seis zonas: alcobas con dosel, juego con casita del árbol y tobogán, estudio, talleres, salud y convivencia",
  lamina: "SAB-004 S15",
  forma: { tipo: "ovalo", a: 11, b: 8 },
  alto: 7.5,
  cupula: false,
});
const SALAS_RESIDENCIAS = [VIVIENDA, DORMITORIO, COCINA, SALON, BANO, COMEDOR, HUERTO, CRIANZA];

// ── The Centro de Convivencia's fifteen (tools/blender/convivencia_salas.py: one shell, the door to +x) ─────────────
const OVALO = { a: 6.1, b: 4.1, grosor: 0.35, cuello: 6.1 + 1.8, medio: 1.2, alto: 4.1 };
const CONVIVENCIA: readonly (readonly [string, string, string, "sala" | "jardin"])[] = [
  ["S04-R01", "El taller de pintura", "Caballetes, lienzos y estantes de botes de color", "sala"],
  ["S04-R02", "El taller de cerámica", "Tornos, el horno y las peanas de piezas", "sala"],
  ["S04-R03", "La sala de música", "Piano, arpa, batería y paneles de ondas", "sala"],
  ["S04-R04", "La sala de danza", "Espejos, barras y colchonetas", "sala"],
  ["S04-R05", "La sala de teatro", "El escenario, el tocador y el burro de vestuario", "sala"],
  ["S05-R01", "La sala de juegos", "Tableros y la mesa del mapa", "sala"],
  ["S05-R02", "La sala de lectura", "Islas de lectura y lámparas de pie", "sala"],
  ["S05-R03", "La sala de reuniones", "La mesa anillo y el panel de comunicación", "sala"],
  ["S05-R04", "La sala de meditación", "La fuente, las sales y el carillón", "sala"],
  ["S06-R01", "El comedor", "El bufé y las mesas largas con velas", "sala"],
  ["S06-R02", "La cocina", "Islas de fuego, el horno y las neveras", "sala"],
  ["S06-R03", "La sala de degustación", "El mostrador de frutas y la vitrina", "sala"],
  ["S07-R01", "El jardín", "La terraza de jardineras con su pérgola y sus faroles", "jardin"],
  ["S07-R02", "El jardín sensorial", "Jardineras de aromas y texturas", "jardin"],
  ["S07-R03", "El huerto comunitario", "Bancales elevados de verdura, el semillero y el armario de herramientas", "jardin"],
];
const SALAS_CONVIVENCIA: readonly SalaInterior[] = CONVIVENCIA.map(([id, nombre, desc, tipo]) => ({
  id: `convivencia:${id}`,
  edificio: "Centro de Convivencia",
  nombre,
  desc: `${id}: ${desc}`,
  lamina: `SAB-005 ${id}`,
  glb: `convivencia-${id}`,
  forma: {
    tipo: "ovalo",
    a: OVALO.a - 0.45,
    b: OVALO.b - 0.45,
    ...(tipo === "sala" ? { cuello: { hasta: OVALO.cuello - 0.4, medio: OVALO.medio - OVALO.grosor } } : {}),
  },
  obstaculos: (OBSTACULOS_CONVIVENCIA[id] ?? []).map(([x, y]) => ({ x, y, r: CELDA_OBSTACULOS * 0.7 })),
  alto: OVALO.alto,
  cupula: false,
  llegada: tipo === "sala" ? { x: OVALO.a + 1.0, y: 0, mira: { x: 0, y: 0 } } : { x: OVALO.a - 1.2, y: 0, mira: { x: 0, y: 0 } },
}));

// ── The Matriz Fundacional's nine glass rooms (tools/blender/matriz_fundacional.py, mode «salas»: each round its middle,
// its floor at 0). Their galleries and stairs are walked on the building's own plan, moved to the room. ───────────────
const MATRIZ: Readonly<Record<string, readonly [string, string, string]>> = {
  "A-n4": ["El salón central", "El salón del árbol de agua bajo la gran cúpula, con su galería sobre pilares-árbol dorados", "SAB-003 S06"],
  "A-oeste": ["Los talleres", "Mostradores blancos, el holograma y el gran brazo robot; la galería al fondo", "SAB-003 S05/S11 N3"],
  "A-este": ["La sala de salud", "Pantallas sobre pie, mostradores y plantas grandes; la galería al fondo", "SAB-003 S05/S11 N6"],
  "A-biblioteca": ["La sala de formación", "El suelo redondo ceñido de luz y las jardineras bajas; la galería al fondo", "SAB-003 S05/S11 N5"],
  "A-control": ["El control de la energía", "Venas de luz azul por la bóveda y las consolas; la galería al fondo", "SAB-003 S05/S11 N7"],
  "B-n2": ["La cocina comunitaria", "La cápsula colgante del árbol oeste: mostrador de producto y bancales de verdura", "SAB-003 S11 N1"],
  "C-n2": ["La residencia", "La cápsula colgante del árbol este: las nueve camas de ropa blanca", "SAB-003 S11 N2"],
  "B-n3": ["El invernadero oeste", "El bancal redondo alrededor del tronco y las plantas de hoja grande", "SAB-003 S05"],
  "C-n3": ["El invernadero este", "El bancal redondo alrededor del tronco y las plantas de hoja grande", "SAB-003 S05"],
};
const SALAS_MATRIZ: readonly SalaInterior[] = INTERIORES_MATRIZ.map(({ id, ojo, medio, semi }) => {
  const [cx, cy, zm] = medio;
  const z0 = zm - semi[2];
  const alto = 2 * semi[2];
  const piso = (x: number, y: number, pies: number): number | undefined => {
    const q = EDIFICIO_MATRIZ.aEscena(cx + x, cy + y);
    const h = EDIFICIO_MATRIZ.piso(q.x, q.z, z0 + pies);
    // Down a stair's well or up a post past the room's ceiling are other rooms: walls here.
    // (The room's floor is 0 whatever the rounding of its box's numbers: the search for a clear spot asks for exactly 0.)
    return typeof h === "number" && h - z0 > -0.3 && h - z0 < alto - 2.2 ? (h - z0 < 0.01 ? 0 : h - z0) : undefined;
  };
  const r = semi[0] - (id.endsWith("-n2") ? 1.5 : 0.6);
  // Where she appears: the room's painted eye (off its middle, where a trunk, a post or the tree stands), or the nearest
  // clear spot round it, looking at the middle.
  const e = [ojo[0] - cx, ojo[1] - cy] as const;
  const d0 = Math.hypot(e[0], e[1]);
  const a0 = Math.atan2(e[1], e[0]);
  let llegada = { x: e[0], y: e[1] };
  busca: for (const da of [0, 0.2, -0.2, 0.4, -0.4, 0.8, -0.8, 1.6, -1.6, 3.1])
    for (const dd of [0, 1, -1, 2, -2, 3]) {
      const p = { x: Math.cos(a0 + da) * (d0 + dd), y: Math.sin(a0 + da) * (d0 + dd) };
      const ok = [[0, 0], [0.25, 0], [-0.25, 0], [0, 0.25], [0, -0.25]].every(([u, v]) => piso(p.x + u!, p.y + v!, 0) === 0);
      if (ok && Math.hypot(p.x, p.y) < r - 0.3) {
        llegada = p;
        break busca;
      }
    }
  const [nombre, desc, lamina] = MATRIZ[id]!;
  // The hanging pods' rooms are wide halls of their own (S11 N1, N2): a flat floor, their furniture as obstacles, and
  // one arrives at the sheet's view.
  const aparte = SALAS_APARTE_MATRIZ[id];
  if (aparte)
    return {
      id: `matriz:${id}`,
      edificio: "Matriz Fundacional",
      nombre,
      desc,
      lamina,
      glb: `matriz-${id}`,
      forma: { tipo: "redonda", r: aparte.r },
      obstaculos: aparte.paran.map(([x, y, r_]) => ({ x, y, r: r_ })),
      alto: aparte.alto,
      cupula: false,
      llegada: { x: aparte.llegada[0], y: aparte.llegada[1], mira: { x: aparte.mira[0], y: aparte.mira[1] } },
      origen: { edificio: EDIFICIO_MATRIZ, bx: cx, by: cy, z: z0, ancha: aparte.ancha },
    };
  return {
    id: `matriz:${id}`,
    edificio: "Matriz Fundacional",
    nombre,
    desc,
    lamina,
    glb: `matriz-${id}`,
    forma: { tipo: "redonda", r },
    obstaculos: [],
    alto,
    cupula: true,
    llegada: { ...llegada, mira: { x: 0, y: 0 } },
    piso,
    origen: { edificio: EDIFICIO_MATRIZ, bx: cx, by: cy, z: z0 },
  };
});

// ── SAB-002, the variation of the school (Berón 2026-12-24; tools/blender/sab002_juego.py): its five closed rooms, each
// cut from its model (what stands inside them is no longer drawn outside). The school's own plan, moved to the room: its
// furniture stops her. Not in the savanna yet: seen from the buildings' catalog (edificios-galeria.ts) and, later, the
// new savanna. ───────────────────────────────────────────────────────────────────────────────────────────────────────
const SAB002: Readonly<Record<string, readonly [string, string]>> = {
  quimica: ["El pabellón de química", "Matraces de luz, su aula, vitrinas de gases, bancos de laboratorio y armarios de reactivos bajo la carpa"],
  fisica: ["El pabellón de física y mecánica", "Su aula, la bobina de Tesla, el plasma, el péndulo, el banco óptico, los engranajes, la esfera armilar y el brazo mecánico"],
  biologia: ["El invernadero de biología", "Bancales, estanque de nenúfares, cabina de bioseguridad, biorreactor, microscopios y acuarios bajo la cúpula de cristal"],
  biblioteca: ["La biblioteca", "Estanterías, mesas de lectura, aula de matemáticas y armarios de servidores"],
  observatorio: ["El observatorio", "El gran telescopio bajo la cúpula abierta"],
};
export const EDIFICIO_SAB002 = "SAB-002 · Centro de Formación Intelectual";
// Its own plan (tools/blender/sab002.py: the school with its package's changes), at the school's site: only its rooms' floors are read.
const PLAN_SAB002 = new EdificioArbol(PLANO_SAB002_MODELO, EDIFICIO_ESCUELA.sitio);
// Its doors between rooms (Berón 2026-12-25: «las salas de un edificio comunican entre sí por puertas»): the two labs on
// the low decks with each other, the greenhouse and the library on the high ones, each lab with the room over it on its
// side of the tree, and the observatory with the two under it.
const VECINAS_SAB002: Readonly<Record<string, readonly string[]>> = {
  quimica: ["fisica", "biologia"],
  fisica: ["quimica", "biblioteca"],
  biologia: ["biblioteca", "observatorio", "quimica"],
  biblioteca: ["biologia", "fisica", "observatorio"],
  observatorio: ["biologia", "biblioteca"],
};
const SALAS_SAB002_SUELTAS: readonly SalaInterior[] = SALAS_SAB002.map(({ id, bx, by, z, r, alto }) => {
  const piso = (x: number, y: number, pies: number): number | undefined => {
    const q = PLAN_SAB002.aEscena(bx + x, by + y);
    const h = PLAN_SAB002.piso(q.x, q.z, z + pies);
    return typeof h === "number" && h - z > -0.3 && h - z < alto - 2.2 ? (Math.abs(h - z) < 0.05 ? 0 : h - z) : undefined;
  };
  // A point three can stand at together: its floor flat and clear 1 m round (§2.15 of docs/design/reglas.md).
  const holgado = (x: number, y: number): boolean => {
    for (let d = 0; d <= 1.2001; d += 0.3)
      for (let k = 0; k < (d ? 12 : 1); k++) if (piso(x + Math.cos((k * Math.PI) / 6) * d, y + Math.sin((k * Math.PI) / 6) * d, 0) !== 0) return false;
    return true;
  };
  // The clear spot nearest the wall at plan angle g (degrees), trying a little to either side.
  const junto = (g: number): { x: number; y: number } | undefined => {
    for (const d of [r - 2.2, r - 2.8, r - 3.5, r - 1.6, r - 4.5])
      for (const dg of [0, 8, -8, 16, -16, 24, -24, 32, -32]) {
        const p = { x: Math.cos((g + dg) * RAD) * d, y: Math.sin((g + dg) * RAD) * d };
        if (holgado(p.x, p.y)) return p;
      }
    return undefined;
  };
  // Where she appears and leaves: by the room's south side (the way in), looking at its middle.
  const llegada = junto(-90) ?? { x: 0, y: -(r - 1.5) };
  const pasos: PasoSala[] = [{ ...llegada, r: ALCANCE_PASO }];
  for (const v of VECINAS_SAB002[id] ?? []) {
    const o = SALAS_SAB002.find((s) => s.id === v)!;
    // Towards the other room in the plan, or as near that as there is a clear spot apart from the other points.
    const g = (Math.atan2(o.by - by, o.bx - bx) * 180) / Math.PI;
    for (const dg of [0, 20, -20, 40, -40, 60, -60, 80, -80, 100, -100, 120, -120, 140, -140, 160, -160, 180]) {
      const p = junto(g + dg);
      if (p && pasos.every((q) => Math.hypot(q.x - p.x, q.y - p.y) > 2 * ALCANCE_PASO + 0.1)) {
        pasos.push({ ...p, r: ALCANCE_PASO, a: `sab-002:${v}` });
        break;
      }
    }
  }
  const [nombre, desc] = SAB002[id]!;
  return { id: `sab-002:${id}`, edificio: EDIFICIO_SAB002, nombre, desc, lamina: "SAB-002 V1.0", glb: `sab-002-${id}`, forma: { tipo: "redonda", r }, obstaculos: [], alto, cupula: id !== "quimica" && id !== "fisica", llegada: { ...llegada, mira: { x: 0, y: 0 } }, piso, pasos, origen: { edificio: PLAN_SAB002, bx, by, z } };
});
// A door only where the other room has its door back (one with no clear spot for it keeps the way round).
export const SALAS_INTERIOR_SAB002: readonly SalaInterior[] = SALAS_SAB002_SUELTAS.map((s) => ({
  ...s,
  pasos: s.pasos!.filter((p) => !p.a || SALAS_SAB002_SUELTAS.find((o) => o.id === p.a)!.pasos!.some((q) => q.a === s.id)),
}));

// ── SAB-006, the Centro de Alimentación (Berón 2026-12-25; tools/blender/sab006_salas.py): its eleven round rooms, each a
// scene apart after its own sheet (S03-C … S08-A), a living trunk (or the kitchen's column) at the middle of each. The way
// in and out is the door at its south side; its furniture, the cells its script reads off the model between knee and head.
// Each is its sheet's room made wider, its furniture as large as drawn and further apart, so that three walk abreast
// through it; and it has doors to its neighbours, up and down its tree and along its level (`pasos`).
const SAB006: Record<string, string> = {
  escuela: "Los puestos de cocina de los aprendices alrededor del árbol, bajo los arcos dorados",
  preparacion: "Islas de lavado y corte, cubetas de verdura y fregaderos",
  procesamiento: "Tanques, cintas y máquinas que transforman la cosecha",
  laboratorio: "Microscopios, analizadores y vitrinas de muestras",
  camara: "El evaporador, los arcones de cristal y las estanterías del frío",
  conservacion: "Depósitos, cámaras y vitrinas donde la comida aguanta",
  almacen: "Estanterías curvas de cajas, sacos y botes",
  comedor: "Mesas redondas para todos los tamaños, sofás con jardineras y la línea de servicio",
  distribucion: "Mostradores con vitrina y dos puertas, por donde sale la comida",
  invernadero: "Canteros curvos bajo la cúpula de cristal, depósitos y semilleros",
  cocina: "La gran columna dorada, tres islas y los fogones bajo las campanas, de noche",
};
export const EDIFICIO_SAB006 = "SAB-006 · Centro de Alimentación";
/** A room's cells of furniture (bits, row by row from its south-west corner) as circles of its plan. */
const celdasSab006 = (ocupado: string, r: number): Obstaculo[] => {
  const n = Math.ceil((2 * r) / CELDA_SALAS_SAB006);
  const b = Uint8Array.from(atob(ocupado), (c) => c.charCodeAt(0));
  const out: Obstaculo[] = [];
  for (let k = 0; k < n * n; k++) {
    if (((b[k >> 3]! >> (7 - (k & 7))) & 1) === 0) continue;
    out.push({ x: ((k % n) + 0.5) * CELDA_SALAS_SAB006 - r, y: (Math.floor(k / n) + 0.5) * CELDA_SALAS_SAB006 - r, r: CELDA_SALAS_SAB006 * 0.7 });
  }
  return out;
};
export const SALAS_INTERIOR_SAB006: readonly SalaInterior[] = SALAS_SAB006.map(({ id, r, alto, cupula, medio, nombre, lamina, llegada, salida, pasos, ocupado }) => ({
  id: `sab-006:${id}`,
  edificio: EDIFICIO_SAB006,
  nombre,
  desc: SAB006[id]!,
  lamina: `SAB-006 ${lamina}`,
  glb: `sab-006-${id}`,
  forma: { tipo: "redonda", r },
  obstaculos: [{ x: 0, y: 0, r: medio }, ...celdasSab006(ocupado, r)],
  alto,
  cupula,
  llegada: { x: llegada[0], y: llegada[1], mira: { x: 0, y: 0 } },
  pasos: [{ x: salida[0], y: salida[1], r: ALCANCE_PASO }, ...pasos.map(([x, y, a]) => ({ x, y, r: ALCANCE_PASO, a: `sab-006:${a}` }))],
}));

export const SALAS_INTERIORES: readonly SalaInterior[] = [...SALAS_RESIDENCIAS, ...SALAS_CONVIVENCIA, ...SALAS_MATRIZ];
export const salaInterior = (id: string): SalaInterior | undefined => SALAS_INTERIORES.find((s) => s.id === id);

/** Whether a point of the room's plan is on its floor and clear of its furniture, `margen` metres in. */
export function libreEnSala(s: SalaInterior, x: number, y: number, margen = 0): boolean {
  if (s.piso && s.forma.tipo === "redonda")
    return Math.hypot(x, y) <= s.forma.r - margen && [[0, 0], [margen, 0], [-margen, 0], [0, margen], [0, -margen]].every(([u, v]) => s.piso!(x + u!, y + v!, 0) === 0);
  const f = s.forma;
  const enForma =
    f.tipo === "redonda"
      ? Math.hypot(x, y) <= f.r - margen
      : (x / (f.a - margen)) ** 2 + (y / (f.b - margen)) ** 2 <= 1 || (!!f.cuello && x >= 0 && x <= f.cuello.hasta - margen && Math.abs(y) <= f.cuello.medio - margen);
  return enForma && s.obstaculos.every((o) => Math.hypot(x - o.x, y - o.y) >= o.r + margen);
}

/** A point of the exterior scene in the room's (x, y up, z = −plan y), for a room cut from its building; or undefined. */
export function enSala(s: SalaInterior, x: number, y: number, z: number): { x: number; y: number; z: number } | undefined {
  const o = s.origen;
  if (!o) return undefined;
  const p = o.edificio.aPlano(x, z);
  const k = o.ancha ?? 1;
  return { x: (p.bx - o.bx) * k, y: y - o.z, z: -(p.by - o.by) * k };
}

/** And back: a point of the room in the exterior scene. */
export function deSala(s: SalaInterior, x: number, y: number, z: number): { x: number; y: number; z: number } | undefined {
  const o = s.origen;
  if (!o) return undefined;
  const k = o.ancha ?? 1;
  const q = o.edificio.aEscena(o.bx + x / k, o.by - z / k);
  return { x: q.x, y: y + o.z, z: q.z };
}

/** Whether a point of the room (as enSala gives it) is inside it: within its walls, between its floor and its top. */
export function dentroDeSala(s: SalaInterior, p: { x: number; y: number; z: number }): boolean {
  const f = s.forma;
  const r = f.tipo === "redonda" ? f.r + 0.5 : Math.max(f.a, f.cuello?.hasta ?? 0) + 0.5;
  return Math.hypot(p.x, p.z) < r && p.y > -0.6 && p.y < s.alto;
}

/**
 * Her floor in the room with her feet at `pies`: 0 where she can stand (or a gallery's or a stair's height, in a room
 * with floors over its floor), undefined where a wall or a piece of furniture stops her.
 */
export function sueloSala(s: SalaInterior, x: number, y: number, pies = 0): number | undefined {
  if (s.piso && s.forma.tipo === "redonda") return Math.hypot(x, y) <= s.forma.r ? s.piso(x, y, pies) : undefined;
  return libreEnSala(s, x, y) ? 0 : undefined;
}

/** The ceiling over a point (a dome falls towards the wall). */
export const techoSala = (s: SalaInterior, x: number, y: number): number => {
  if (!s.cupula || s.forma.tipo !== "redonda") return s.alto;
  const R = s.forma.r + 0.6;
  return Math.max(2.2, s.alto * Math.sqrt(Math.max(0, 1 - (Math.hypot(x, y) / R) ** 2)));
};

/** The third-person camera kept in the room: pulled towards her until it is inside the walls and under the ceiling. */
export function camaraEnSala(s: SalaInterior, ojo: { x: number; y: number; z: number }, cam: { x: number; y: number; z: number }): { x: number; y: number; z: number } {
  const dentro = (p: { x: number; y: number }) => {
    const f = s.forma;
    return f.tipo === "redonda"
      ? Math.hypot(p.x, p.y) <= f.r + 0.3
      : (p.x / (f.a + 0.2)) ** 2 + (p.y / (f.b + 0.2)) ** 2 <= 1 || (!!f.cuello && p.x >= 0 && p.x <= f.cuello.hasta + 0.2 && Math.abs(p.y) <= f.cuello.medio + 0.2);
  };
  for (let k = 1; k >= 0; k -= 0.1) {
    const p = { x: ojo.x + (cam.x - ojo.x) * k, y: ojo.y + (cam.y - ojo.y) * k, z: ojo.z + (cam.z - ojo.z) * k };
    if (dentro(p) && p.z <= techoSala(s, p.x, p.y) - 0.25) return p;
  }
  return ojo;
}

/** A clear spot on a floor of a building, near `grados` from its middle: tried at these distances, then all round. */
function puntoLibre(e: EdificioArbol, pisoId: string, grados: number, ds: readonly number[]): { x: number; z: number; y: number } {
  const p = e.plano.pisos.find((q) => q.id === pisoId);
  if (!p) throw new Error(`sin piso ${pisoId}`);
  for (const da of [0, 20, -20, 45, -45, 90, -90, 135, -135, 180])
    for (const d of ds) {
      const a = (grados + da) * RAD;
      const q = e.aEscena(p.bx + Math.cos(a) * d, p.by + Math.sin(a) * d);
      const h = e.piso(q.x, q.z, p.z);
      if (typeof h === "number" && Math.abs(h - p.z) < 0.3) return { ...q, y: p.z };
    }
  return { ...e.aEscena(p.bx, p.by), y: p.z };
}

/** A pod's floor radius, from the building's plan. */
const rPod = (id: string): number => EDIFICIO_RESIDENCIAS.plano.pisos.find((p) => p.id === id)!.r;

/** A door round a clear spot of a floor (its reach `r` round that spot, or round the floor's middle if `todo`). */
function puerta(sala: string, e: EdificioArbol, pisoId: string, grados: number, ds: readonly number[], r: number, todo = false): PuertaSala {
  const q = puntoLibre(e, pisoId, grados, ds);
  const p = e.plano.pisos.find((f) => f.id === pisoId)!;
  const c = todo ? e.aEscena(p.bx, p.by) : q;
  return { sala, cx: c.x, cz: c.z, r, ...q };
}

/**
 * The doors in the exteriors. Residencias: each of the 18 homes (its pod) to the S04 home, the big pods (7 m and
 * more) to N1's; the dining deck round the great tree to S14; a spot by the rim of the other decks to the kitchen (N3),
 * the lounge (N4) and the bathroom (N5); the two greenhouses to S06; the upbringing pod to S15. Centro de Convivencia: where the exterior paints rooms lit — four workshops round the central tree at N2 (not
 * behind its trunk), the theatre in the arched pavilion at N4, games/reading/meetings/meditation at N3, dining and kitchen
 * by the east glass dome, tasting in the west kiosk — a garden on each side tree and the vegetable garden on the east tree's upper deck. Matriz: each glass room's floor.
 */
export const PUERTAS_SALAS: readonly PuertaSala[] = [
  ...EDIFICIO_RESIDENCIAS.plano.pisos
    .filter((p) => /^V\d\d$/.test(p.id))
    .map((p) => puerta(p.r >= 7 ? DORMITORIO.id : VIVIENDA.id, EDIFICIO_RESIDENCIAS, p.id, 0, [0, 1, 2], p.r * 0.85, true)),
  puerta(COMEDOR.id, EDIFICIO_RESIDENCIAS, "A01-N1", 250, [8, 7.5, 8.5], 10.5, true),
  puerta(COCINA.id, EDIFICIO_RESIDENCIAS, "A01-N2", 0, [8, 7.5, 9], 1.8),
  puerta(SALON.id, EDIFICIO_RESIDENCIAS, "A01-N3", 210, [7.5, 7, 8.5], 1.8),
  puerta(SALON.id, EDIFICIO_RESIDENCIAS, "A02-N1", 180, [7, 6.5, 8], 1.8),
  puerta(BANO.id, EDIFICIO_RESIDENCIAS, "A02-N2", 295, [5.5, 6, 6.5], 1.8),
  puerta(BANO.id, EDIFICIO_RESIDENCIAS, "A03-N1", 90, [4.5, 4, 5], 1.8),
  puerta(CRIANZA.id, EDIFICIO_RESIDENCIAS, "crianza", 0, [0, 1, 2], rPod("crianza") * 0.85, true),
  puerta(HUERTO.id, EDIFICIO_RESIDENCIAS, "inv-A01", 0, [0, 1.5, 3], rPod("inv-A01") * 0.85, true),
  puerta(HUERTO.id, EDIFICIO_RESIDENCIAS, "inv-A02", 0, [0, 1.5, 3], rPod("inv-A02") * 0.85, true),
  ...[25, 45, 135, 155].map((g, i) => puerta(SALAS_CONVIVENCIA[i]!.id, EDIFICIO_CONVIVENCIA, "centro", g, [7.5, 7, 8, 6.5], 1.2)),
  puerta(SALAS_CONVIVENCIA[4]!.id, EDIFICIO_CONVIVENCIA, "centro-4", 200, [1.5, 0, 3], 3, true),
  ...SALAS_CONVIVENCIA.slice(5, 9).map((s, i) => puerta(s.id, EDIFICIO_CONVIVENCIA, "centro-3", 162.5 + 25 * i, [8, 7.5, 8.5, 7], 1.2)),
  puerta(SALAS_CONVIVENCIA[9]!.id, EDIFICIO_CONVIVENCIA, "domo-este", 180, [5.4, 5, 5.8], 1.2),
  puerta(SALAS_CONVIVENCIA[10]!.id, EDIFICIO_CONVIVENCIA, "domo-este", 0, [5.4, 5, 5.8], 1.2),
  puerta(SALAS_CONVIVENCIA[11]!.id, EDIFICIO_CONVIVENCIA, "kiosco", 0, [0, 1, 2], 2.4, true),
  puerta(SALAS_CONVIVENCIA[12]!.id, EDIFICIO_CONVIVENCIA, "oeste", 90, [5, 4, 6, 3], 1.8),
  puerta(SALAS_CONVIVENCIA[13]!.id, EDIFICIO_CONVIVENCIA, "este", 90, [5, 4, 6, 3], 1.8),
  puerta(SALAS_CONVIVENCIA[14]!.id, EDIFICIO_CONVIVENCIA, "este-3", 90, [4, 3, 5, 2], 1.8),
  // The Matriz: anywhere on a glass room's floor (its painted inside is seen from it).
  ...SALAS_MATRIZ.map((s, i) => {
    const k = s.id.slice(7);
    const r = INTERIORES_MATRIZ[i]!.semi[0];
    return puerta(s.id, EDIFICIO_MATRIZ, k, 270, [r * 0.45, r * 0.6, r * 0.3], r * 0.85, true);
  }),
];

/** The door she stands at (its floor under her feet, within its reach), the nearest for its size if several. */
export function puertaCerca(x: number, z: number, y: number, puertas: readonly PuertaSala[] = PUERTAS_SALAS): PuertaSala | undefined {
  let mejor: PuertaSala | undefined;
  let k = Infinity;
  for (const p of puertas) {
    if (Math.abs(y - p.y) > 1.2) continue;
    const d = Math.hypot(x - p.cx, z - p.cz) / p.r;
    if (d <= 1 && d < k) [mejor, k] = [p, d];
  }
  return mejor;
}
