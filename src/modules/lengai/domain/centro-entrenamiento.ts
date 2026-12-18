import { CARACOLES_CENTRO, CELDA_CENTRO_M, PISOS_CENTRO, PUENTES_CENTRO, SUELO_CENTRO, TRONCOS_CENTRO } from "../data/centro-plano";

/**
 * EL CENTRO DE ENTRENAMIENTO FÍSICO, el primer edificio-árbol de la sabana, según la lámina ORIGINAL de Berón (2026-12-18:
 * «el diseño que realmente buscamos recrear es el original […] las estructuras son muy altas, de hecho si lo ves tiene una
 * estructura central descubierta y la que ahora esta de central asoma detrás»): 72 × 65 m de planta y 48 m de alto, sobre
 * árboles vivos con soportes añadidos, con plantas en tejados y bordes.
 *
 * La regla de los edificios-árbol: «la idea es que estas edificaciones sean muy altas para que no molesten a la flora y
 * fauna del lugar». La acacia más alta mide 20 m; aquí se pisa de los 24 m para arriba, y debajo sigue la sabana.
 *
 * Modelado por código (tools/blender/centro_arbol.py → public/modelos/centro-entrenamiento.glb.gz), que escribe también el
 * plano por donde se anda (data/centro-plano.ts), leído de la malla: lo que se ve es lo que se pisa. Puro.
 *
 * El plano, en metros de Blender: bx al este, by al norte (la subida, al sur), el origen bajo la plataforma central.
 */
export const LAMINAS_CENTRO = "Berón 2026-12-18: su lámina «Centro de Entrenamiento Físico» sin número (la original); las numeradas, 01 a 15, para las piezas";

export const MEDIDAS_CENTRO = { anchoM: 72, fondoM: 65, altoM: 48, plataformaM: 25 } as const;

/** Where it stands on the plain, its way up towards where she starts. */
export const CENTRO_EN = { x: -20, z: 30, yaw: -2.18 } as const;
/** The plain is level under it (its posts and its stair's foot) and swells again by `funde`. */
export const LLANO_CENTRO = { r: 50, funde: 72 } as const;
/** The trodden yard at the stair's foot, the only ground it takes from the grass: its middle (plan) and radius. */
export const PATIO_CENTRO = { bx: 0, by: -30, r: 11 } as const;

/** From the scene to the model's plan, and back (glTF puts Blender's y at −z; then the turn about the vertical). */
export function aPlano(x: number, z: number): { bx: number; by: number } {
  const dx = x - CENTRO_EN.x;
  const dz = z - CENTRO_EN.z;
  const c = Math.cos(CENTRO_EN.yaw);
  const s = Math.sin(CENTRO_EN.yaw);
  return { bx: dx * c - dz * s, by: -(dx * s + dz * c) };
}
export function aEscena(bx: number, by: number): { x: number; z: number } {
  const c = Math.cos(CENTRO_EN.yaw);
  const s = Math.sin(CENTRO_EN.yaw);
  return { x: CENTRO_EN.x + bx * c - by * s, z: CENTRO_EN.z - bx * s - by * c };
}

const PATIO_EN = aEscena(PATIO_CENTRO.bx, PATIO_CENTRO.by);
export const enClaro = (x: number, z: number): boolean => Math.hypot(x - PATIO_EN.x, z - PATIO_EN.z) < PATIO_CENTRO.r;
/** Where no wild tree grows: in the yard, or with its crown (radius `copa`) into one of the building's trees or posts. */
export function ocupaCentro(x: number, z: number, copa: number): boolean {
  const { bx, by } = aPlano(x, z);
  return Math.hypot(x - PATIO_EN.x, z - PATIO_EN.z) < PATIO_CENTRO.r + copa || TRONCOS_CENTRO.some(([tx, ty, r]) => Math.hypot(bx - tx, by - ty) < r + copa);
}
/** How much of the plain's swell is left at a point: 0 under the building, 1 away from it. */
export function ondulacion(x: number, z: number): number {
  const u = Math.min(1, Math.max(0, (Math.hypot(x - CENTRO_EN.x, z - CENTRO_EN.z) - LLANO_CENTRO.r) / (LLANO_CENTRO.funde - LLANO_CENTRO.r)));
  return u * u * (3 - 2 * u);
}

// ── What stops her: the cells with something solid between knee and head, read off the mesh ───────────────────────────

const rejillas = new Map<string, Uint8Array>();
function solido(ocupado: string, r: number, celda: number, dx: number, dy: number): boolean {
  const n = Math.ceil((2 * r) / celda);
  const i = Math.floor((dx + r) / celda);
  const j = Math.floor((dy + r) / celda);
  if (i < 0 || j < 0 || i >= n || j >= n) return false;
  let b = rejillas.get(ocupado);
  if (!b) rejillas.set(ocupado, (b = Uint8Array.from(atob(ocupado), (c) => c.charCodeAt(0))));
  const k = j * n + i;
  return ((b[k >> 3]! >> (7 - (k & 7))) & 1) === 1;
}

type Piso = (typeof PISOS_CENTRO)[number];
interface Apoyo {
  readonly z: number;
  readonly piso?: Piso;
  readonly caracol?: true;
}

/** Everything one could stand on at a point of the plan, its edges `mas` metres further out. */
function apoyos(bx: number, by: number, mas = 0): Apoyo[] {
  const out: Apoyo[] = [];
  for (const p of PISOS_CENTRO) {
    const d = Math.hypot(bx - p.bx, by - p.by);
    if (d < p.r - 0.05 + mas && (!p.hueco || d > p.hueco - mas)) out.push({ z: p.z, piso: p });
  }
  for (const { p, q, ancho, cae } of PUENTES_CENTRO) {
    const dx = q[0] - p[0];
    const dy = q[1] - p[1];
    const L = Math.hypot(dx, dy);
    const t = ((bx - p[0]) * dx + (by - p[1]) * dy) / (L * L);
    if (t < 0 || t > 1 || Math.abs((bx - p[0]) * dy - (by - p[1]) * dx) / L > ancho / 2 - 0.12 + mas) continue;
    out.push({ z: p[2] + (q[2] - p[2]) * t - 4 * cae * t * (1 - t) });
  }
  for (const c of CARACOLES_CENTRO) {
    const r = Math.hypot(bx - c.bx, by - c.by);
    if (r < c.r0 - mas || r > c.r1 + 0.2 + mas) continue;
    const vuelta = Math.PI * 2;
    // Turns still to climb at this angle, from the last one down.
    const falta = ((((c.fin - Math.atan2(by - c.by, bx - c.bx)) % vuelta) + vuelta) % vuelta) / vuelta;
    const margen = mas / (vuelta * Math.max(r, 0.3));
    for (let t = falta > 1 - margen ? falta - 1 : falta; t <= c.vueltas + margen; t++) {
      const z = c.z1 - ((c.z1 - c.z0) * t) / c.vueltas;
      if (z > 0.05) out.push({ z, caracol: true });
    }
  }
  return out;
}

/** Up to how high over her feet a floor still takes her (a step, or rising through it in the air). */
const PASO = 0.5;

/**
 * The floor under her at a point of the scene when her feet are at `y`: its height; «pared», something stops her there;
 * undefined, nothing of the centre (the plain's own ground). Of the floors one over another, the highest she can step on.
 */
export function pisoCentro(x: number, z: number, y: number): number | "pared" | undefined {
  if (Math.hypot(x - CENTRO_EN.x, z - CENTRO_EN.z) > LLANO_CENTRO.r + 4) return undefined;
  const { bx, by } = aPlano(x, z);
  let mejor: Apoyo | undefined;
  for (const a of apoyos(bx, by)) if (a.z <= y + PASO && (!mejor || a.z > mejor.z)) mejor = a;
  // At the height of a deck, a bridge or a stair she does not step off it: its railing (flying over it, she does). Nor
  // does she fit under a stair's low end.
  if ((!mejor || y - mejor.z > 0.9) && apoyos(bx, by, 0.7).some((a) => y - a.z > (a.caracol ? -1.9 : -PASO) && y - a.z < 0.9)) return "pared";
  const p = mejor?.piso;
  if (p && y < p.z + 1.5 && solido(p.ocupado, p.r, CELDA_CENTRO_M, bx - p.bx, by - p.by)) return "pared";
  if (mejor) return mejor.z;
  return y < 1.5 && solido(SUELO_CENTRO.ocupado, SUELO_CENTRO.r, SUELO_CENTRO.celda, bx, by) ? "pared" : undefined;
}

export interface SitioCentro {
  readonly id: string;
  readonly nombre: string;
  readonly desc: string;
  readonly x: number;
  readonly z: number;
  /** Her feet there, and what she looks at. */
  readonly y: number;
  readonly mira: { readonly x: number; readonly z: number };
}
const piso = (id: Piso["id"]): Piso => PISOS_CENTRO.find((p) => p.id === id)!;
/** A place on a floor: `d` metres from its middle towards the plan angle `a`, looking across it. */
function sitio(id: string, en: Piso["id"], d: number, a: number, nombre: string, desc: string): SitioCentro {
  const p = piso(en);
  return { id: `centro:${id}`, nombre, desc, ...aEscena(p.bx + Math.cos(a) * d, p.by + Math.sin(a) * d), y: p.z, mira: aEscena(p.bx - Math.cos(a) * 2, p.by - Math.sin(a) * 2) };
}
const SUR = -Math.PI / 2;
/** The Mapa's places in it (the sheet's numbered list). */
export const SITIOS_CENTRO: readonly SitioCentro[] = [
  { id: "centro:entrada", nombre: "El centro de entrenamiento", desc: "El primer edificio-árbol de la sabana: plataformas a 25 m del suelo sobre árboles vivos, por encima de las acacias. La escalera de caracol sube por el árbol del sur", ...aEscena(0, -52), y: 0, mira: aEscena(0, 0) },
  sitio("plataforma", "plataforma", 9, SUR, "La plataforma central", "El gran círculo descubierto del loto, con la torre detrás y un puente a cada sala"),
  sitio("torre", "torre", 5.6, SUR, "La torre: los vestuarios", "Taquillas, duchas y baños de contraste; la escalera del tronco sube a las otras dos plantas"),
  sitio("meditacion", "meditacion", 4.6, 0, "La sala de meditación", "Segunda planta de la torre: cojines en corro y el altar"),
  sitio("descanso", "descanso", 4.6, 0, "El área de descanso", "Tercera planta de la torre, bajo el gran tejado de plantas: tumbonas y fuente, y los dos puentes altos a las torres"),
  sitio("yoga", "yoga", 5.6, Math.atan2(-16.2, 26), "La sala de yoga", "Esterillas y cojines en corro, y el altar con la figura que medita"),
  sitio("yogaAlto", "yogaAlto", 4, Math.PI / 2, "La torre del oeste", "La planta alta de yoga, con su corro de cojines y el puente alto a la torre"),
  sitio("gimnasio", "gimnasio", 5.8, Math.atan2(12.8, 26.2), "El gimnasio de fuerza", "Barras de dominadas, anillas, pesas de piedra, sacos y bancos inclinados; encima, el disco de práctica al aire libre"),
  sitio("marciales", "marciales", 5, 2.47, "La sala de artes marciales", "El tatami con sus bancos, muñecos de madera, postes de golpeo y sacos; encima, otro disco de práctica"),
  sitio("observacion", "mirador", 3.2, Math.PI, "La torre de observación", "Su planta alta, para ver la llanura entera"),
  sitio("este", "tatami", 3, Math.PI, "Las terrazas del este", "El tatami al aire libre y, detrás, el mirador cubierto"),
  sitio("jardin", "jardin", 2.4, 3.97, "El jardín colgante", "Jardineras y fuente camino de la torre de observación"),
];
