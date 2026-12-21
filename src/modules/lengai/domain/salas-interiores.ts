import { CELDA_OBSTACULOS, OBSTACULOS_CONVIVENCIA } from "../data/convivencia-obstaculos";
import { EDIFICIO_CONVIVENCIA } from "./convivencia";
import type { EdificioArbol } from "./edificio-arbol";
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

// ── The Residencias' three rooms (tools/blender/residencias_salas.py: their radius, height and furniture) ──────────────
const D_R = 6.5;
const C_R = 9.0;
const H_R = 8.0;
const pb = polar(0.4 * D_R, 76);
const DORMITORIO: SalaInterior = {
  id: "residencias:dormitorio",
  edificio: "Residencias Comunitarias",
  nombre: "La vivienda",
  desc: "S13: el dormitorio bajo la cúpula, la cama doble ante el árbol de agua, el ventanal a la sabana",
  lamina: "SAB-004 S13",
  glb: "residencias-dormitorio",
  forma: { tipo: "redonda", r: D_R - 0.6 },
  obstaculos: [
    { x: pb.x + 0.15, y: pb.y + 0.04, r: 1.45 }, // the bed on its platform
    { x: -1.5, y: -0.2, r: 0.6 }, // the low table and its orb
    { ...polar(D_R - 1.3, 165), r: 0.95 }, // the day bed under the window
    { ...polar(D_R - 2.8, -5), r: 0.65 }, // the pool step
    { ...polar(D_R - 1.7, 62), r: 0.6 }, // the niche's tree of water
  ],
  alto: 5.0,
  cupula: true,
  llegada: { x: -0.9, y: -2.3, mira: { x: 0.2, y: 3.0 } },
};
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
const HUERTO: SalaInterior = {
  id: "residencias:huerto",
  edificio: "Residencias Comunitarias",
  nombre: "El invernadero",
  desc: "S06: el árbol dorado con su canal de agua, la mesa de macetas, torres de cultivo y bancales bajo la cúpula",
  lamina: "SAB-004 S06",
  glb: "residencias-huerto",
  forma: { tipo: "redonda", r: H_R - 0.7 },
  obstaculos: [
    { x: 0, y: 0, r: 1.75 }, // the tree and its round table of pots
    ...[
      [205, 3.4],
      [160, 4.4],
      [130, 5.6],
    ].map(([a, r]) => ({ ...polar(r!, a!), r: 0.55 })), // the growing towers
    ...arco(212, 254, 3.1, 0.7),
    ...arco(286, 328, 3.1, 0.7),
    ...arco(100, 150, 3.6, 0.7),
    ...arco(30, 80, 3.6, 0.7),
    ...arco(150, 185, H_R - 1.6, 0.7),
    ...arco(15, 60, H_R - 1.6, 0.7), // the curved benches of pots
  ],
  alto: 6.5,
  cupula: true,
  llegada: { x: 0, y: -5.2, mira: { x: 0, y: 0 } },
};

// ── The Centro de Convivencia's fourteen (tools/blender/convivencia_salas.py: one shell, the door to +x) ─────────────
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

export const SALAS_INTERIORES: readonly SalaInterior[] = [DORMITORIO, COMEDOR, HUERTO, ...SALAS_CONVIVENCIA];
export const salaInterior = (id: string): SalaInterior | undefined => SALAS_INTERIORES.find((s) => s.id === id);

/** Whether a point of the room's plan is on its floor and clear of its furniture, `margen` metres in. */
export function libreEnSala(s: SalaInterior, x: number, y: number, margen = 0): boolean {
  const f = s.forma;
  const enForma =
    f.tipo === "redonda"
      ? Math.hypot(x, y) <= f.r - margen
      : (x / (f.a - margen)) ** 2 + (y / (f.b - margen)) ** 2 <= 1 || (!!f.cuello && x >= 0 && x <= f.cuello.hasta - margen && Math.abs(y) <= f.cuello.medio - margen);
  return enForma && s.obstaculos.every((o) => Math.hypot(x - o.x, y - o.y) >= o.r + margen);
}

/** Her floor in the room: 0 where she can stand, undefined where a wall or a piece of furniture stops her. */
export const sueloSala = (s: SalaInterior, x: number, y: number): number | undefined => (libreEnSala(s, x, y) ? 0 : undefined);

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

/** A door round a clear spot of a floor (its reach `r` round that spot, or round the floor's middle if `todo`). */
function puerta(sala: string, e: EdificioArbol, pisoId: string, grados: number, ds: readonly number[], r: number, todo = false): PuertaSala {
  const q = puntoLibre(e, pisoId, grados, ds);
  const p = e.plano.pisos.find((f) => f.id === pisoId)!;
  const c = todo ? e.aEscena(p.bx, p.by) : q;
  return { sala, cx: c.x, cz: c.z, r, ...q };
}

/**
 * The doors in the exteriors. Residencias: each of the 24 homes (its pod) to the S13 home; the dining deck round the
 * great tree to S14; the two greenhouses to S06. Centro de Convivencia: where the exterior paints rooms lit — four workshops round the central tree at N2 (not
 * behind its trunk), the theatre in the arched pavilion at N4, games/reading/meetings/meditation at N3, dining and kitchen
 * by the east glass dome, tasting in the west kiosk — and a garden on each side tree.
 */
export const PUERTAS_SALAS: readonly PuertaSala[] = [
  ...EDIFICIO_RESIDENCIAS.plano.pisos.filter((p) => /^V\d\d$/.test(p.id)).map((p) => puerta(DORMITORIO.id, EDIFICIO_RESIDENCIAS, p.id, 0, [0, 1, 2], p.r * 0.85, true)),
  puerta(COMEDOR.id, EDIFICIO_RESIDENCIAS, "A01-N1", 130, [9.6, 8.6, 10.4], 11.5, true),
  puerta(HUERTO.id, EDIFICIO_RESIDENCIAS, "inv-A01", 0, [0, 1.5, 3], 7.4 * 0.85, true),
  puerta(HUERTO.id, EDIFICIO_RESIDENCIAS, "inv-A02", 0, [0, 1.5, 3], 8.4 * 0.85, true),
  ...[25, 45, 135, 155].map((g, i) => puerta(SALAS_CONVIVENCIA[i]!.id, EDIFICIO_CONVIVENCIA, "centro", g, [7.5, 7, 8, 6.5], 1.2)),
  puerta(SALAS_CONVIVENCIA[4]!.id, EDIFICIO_CONVIVENCIA, "centro-4", 200, [1.5, 0, 3], 3, true),
  ...SALAS_CONVIVENCIA.slice(5, 9).map((s, i) => puerta(s.id, EDIFICIO_CONVIVENCIA, "centro-3", 162.5 + 25 * i, [8, 7.5, 8.5, 7], 1.2)),
  puerta(SALAS_CONVIVENCIA[9]!.id, EDIFICIO_CONVIVENCIA, "domo-este", 180, [5.4, 5, 5.8], 1.2),
  puerta(SALAS_CONVIVENCIA[10]!.id, EDIFICIO_CONVIVENCIA, "domo-este", 0, [5.4, 5, 5.8], 1.2),
  puerta(SALAS_CONVIVENCIA[11]!.id, EDIFICIO_CONVIVENCIA, "kiosco", 0, [0, 1, 2], 2.4, true),
  puerta(SALAS_CONVIVENCIA[12]!.id, EDIFICIO_CONVIVENCIA, "oeste", 90, [5, 4, 6, 3], 1.8),
  puerta(SALAS_CONVIVENCIA[13]!.id, EDIFICIO_CONVIVENCIA, "este", 90, [5, 4, 6, 3], 1.8),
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
