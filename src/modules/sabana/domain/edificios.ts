import { ESCALA_CONVIVENCIA } from "@modules/lengai/data/convivencia-plano";
import { ESCALA_RESIDENCIAS } from "@modules/lengai/data/residencias-plano";
import { PLANO_SAB002_MODELO } from "@modules/lengai/data/sab002-plano";
import { ESCALA_SAB006, GRUPOS_SAB006, PLANO_SAB006 as PLANO_MODELO_SAB006 } from "@modules/lengai/data/sab006-grupos";
import { EDIFICIO_CENTRO } from "@modules/lengai/domain/centro-entrenamiento";
import { EDIFICIO_CONVIVENCIA } from "@modules/lengai/domain/convivencia";
import { EdificioArbol } from "@modules/lengai/domain/edificio-arbol";
import { EDIFICIO_MATRIZ } from "@modules/lengai/domain/matriz";
import { EDIFICIO_RESIDENCIAS } from "@modules/lengai/domain/residencias";
import { SALAS_EN_SITIO, muebleEn, type SalaEnSitio } from "@modules/lengai/domain/salas-sitio";
import { emplazamiento, type Emplazamiento } from "../data/sab-map";

/**
 * LOS EDIFICIOS-ÁRBOL EN SU SITIO DE LA SABANA. Cada uno, lejos de los demás (data/sab-map.ts EMPLAZAMIENTOS), con su
 * exterior en su claro y su interior como escena aparte (Berón 2026-12-25: «el interior no se renderiza desde fuera y el
 * exterior no se renderiza desde dentro… debe haber una puerta para entrar en el edificio y una salida»).
 *
 * El primero, SAB-002 (la variación del edificio de estudio): su modelo (tools/blender/sab002.py) trae su plano, el de la
 * escuela con su subida por detrás del tronco central, por el que se anda (sus rampas y terrazas), girado y puesto en su
 * sector. Aquí, dónde queda su puerta en el mapa: una por edificio, en el
 * suelo (Berón 2026-12-26: «solo hay una entrada y una salida»). El segundo, SAB-006 (el Centro de Alimentación), en G3, con
 * su plano (terrazas, pasarelas, el caracol bajo el salón y sus escaleras). Y los tres de la sabana de Lengai (la Matriz Fundacional, las
 * Residencias y la Convivencia), traídos tal cual a su sector: abajo, «Los tres de Lengai». Puro.
 */
let unidos = true;
/**
 * Whether the rooms' furniture stands on the buildings' own decks (settings.interioresUnidos) or each inside is a scene
 * apart (Berón 2026-12-27: «agrega una setting para realizar la separación o no»). The humans' ways go round it in both.
 */
export const unirInteriores = (si: boolean): void => void (unidos = si);
const mueblesDe = (id: string) => {
  const salas = SALAS_EN_SITIO[id] ?? [];
  return (bx: number, by: number, pies: number): boolean => unidos && muebleEn(salas, bx, by, pies);
};

export const SITIO_SAB002: Emplazamiento = emplazamiento("SAB-002")!;

/**
 * The foot of its ramp from the ground (the plan's way «entrada», which sab002.py moves round the back of the central
 * tree), and the way out from it, away from the trunk and turned 40° north, off the left tree's roots (the ramp's foot
 * now runs on along its curve, towards that tree): the patio and the building's own door follow the model.
 */
const PIE_SAB002 = PLANO_SAB002_MODELO.sendas.find((s) => s.id === "entrada")!.pts[0];
const FUERA_SAB002 = Math.atan2(PIE_SAB002[1], PIE_SAB002[0]) - (40 * Math.PI) / 180;
const desdePie = (d: number): { bx: number; by: number } => ({ bx: PIE_SAB002[0] + Math.cos(FUERA_SAB002) * d, by: PIE_SAB002[1] + Math.sin(FUERA_SAB002) * d });

/** Its decks, ramps and trunks, at its site: heights over its clearing's ground. */
export const PLANO_SAB002 = new EdificioArbol(PLANO_SAB002_MODELO, {
  en: { x: SITIO_SAB002.x, z: SITIO_SAB002.z, yaw: SITIO_SAB002.mira },
  llano: { r: 48, funde: 70 },
  patio: { ...desdePie(12), r: 5 }, // (clear of the left tree's root bell, 10.5 m round its trunk at (−23, −8))
}, mueblesDe("SAB-002"));

/** Its own door on the ground, in its plan: out from the foot of its ramp (the catalogue puts its door there too). */
export const PUERTA_PLANO_SAB002 = desdePie(13.5);

export interface PuertaSabana {
  readonly edificio: string;
  /** Its middle on the map, its floor over the clearing's ground, and its reach, m. */
  readonly x: number;
  readonly z: number;
  readonly y: number;
  readonly r: number;
}

/** SAB-002's door, on the ground out from the foot of its ramp. */
export const PUERTAS_SAB002: readonly PuertaSabana[] = [{ edificio: SITIO_SAB002.id, ...PLANO_SAB002.aEscena(PUERTA_PLANO_SAB002.bx, PUERTA_PLANO_SAB002.by), y: 0, r: 4 }];

/** The door she stands at: within its reach and on its floor (`y`: her feet over the clearing's ground). The nearest for its size. */
export function puertaEn(x: number, z: number, y: number, puertas: readonly PuertaSabana[] = PUERTAS_SAB002): PuertaSabana | undefined {
  let mejor: PuertaSabana | undefined;
  let k = Infinity;
  for (const p of puertas) {
    if (Math.abs(y - p.y) > 1.5) continue;
    const d = Math.hypot(x - p.x, z - p.z) / p.r;
    if (d <= 1 && d < k) [mejor, k] = [p, d];
  }
  return mejor;
}

/** The floor of SAB-002 under her (over the clearing's ground), «pared», or undefined off it. */
export const pisoSab002 = (x: number, z: number, y: number): number | "pared" | undefined => PLANO_SAB002.piso(x, z, y);

// ── SAB-006, el Centro de Alimentación (sector G3) ──────────────────────────────────────────────────────────────────
export const SITIO_SAB006: Emplazamiento = emplazamiento("SAB-006")!;
/** Its door in its plan: the gate of the winding stair under its hall. */
export const PUERTA_PLANO_SAB006 = { bx: 6.6 * ESCALA_SAB006, by: 1.7 * ESCALA_SAB006 } as const;

/**
 * Its decks, bridges and stairs, and what is solid on its ground (its roots, the rocks and the lake), at its site: the plan
 * its script reads off the model (tools/blender/sab006.py). One goes up by the winding stair under its hall (to N0, and
 * on to N1), and from N1 by its flights of steps to the greenhouses' decks and the high terrace.
 */
export const PLANO_SAB006 = new EdificioArbol(PLANO_MODELO_SAB006, {
  en: { x: SITIO_SAB006.x, z: SITIO_SAB006.z, yaw: SITIO_SAB006.mira },
  llano: { r: PLANO_MODELO_SAB006.suelo.r, funde: 95 * ESCALA_SAB006 },
  patio: { ...PUERTA_PLANO_SAB006, r: 9 },
}, mueblesDe("SAB-006"));

/** How thick its apple trees are at her height (their braided trunks: the plan only knows their bark), m. */
const TRONCO_SAB006 = 4.5 * ESCALA_SAB006;
/** Its three living trunks (A behind; B and C in front): walls to her. Their tops, about 120 m up. */
export const TRONCOS_SAB006: readonly { readonly x: number; readonly z: number; readonly r: number }[] = GRUPOS_SAB006.filter((g) => g.id.startsWith("arbol")).map((g) => ({ ...PLANO_SAB006.aEscena(g.bx, g.by), r: TRONCO_SAB006 }));
const ALTO_SAB006 = 60 * ESCALA_SAB006;

/** SAB-006's door: the gate of the winding stair under its hall, on the ground. */
export const PUERTAS_SAB006: readonly PuertaSabana[] = [{ edificio: SITIO_SAB006.id, ...PLANO_SAB006.aEscena(PUERTA_PLANO_SAB006.bx, PUERTA_PLANO_SAB006.by), y: 0, r: 4 }];

/** The floor of SAB-006 under her (over its clearing's ground), «pared» (a trunk, a root, a rock, the lake, a rail), or undefined off it. */
export function pisoSab006(x: number, z: number, y: number): number | "pared" | undefined {
  if (y < ALTO_SAB006) for (const t of TRONCOS_SAB006) if (Math.hypot(x - t.x, z - t.z) < t.r) return "pared";
  return PLANO_SAB006.piso(x, z, y);
}

// ── Los tres de Lengai: la Matriz Fundacional (SAB-003, B2), las Residencias (SAB-004, B4) y la Convivencia (SAB-005, F7) ──

/** A tree-building of Lengai's savanna brought to its site here: the same model and plan, moved. */
export interface EdificioTraido {
  readonly sitio: Emplazamiento;
  /** Its decks, stairs, bridges and what is solid on its ground, at its site here. */
  readonly plano: EdificioArbol;
  readonly puertas: readonly PuertaSabana[];
  /** Its door in its own plan (the catalogue's). */
  readonly entrada: { readonly bx: number; readonly by: number };
}

/**
 * Brings one of Lengai's buildings (Berón 2026-12-26, to the coordinator's «Matriz, Residencias y Convivencia: llevarlas a
 * su sitio en la sabana nueva, como el edificio de estudio y el SAB-006»: «las demás recomendaciones me parecen bien»).
 * Nothing of it is remade: its plan is the one its Blender script wrote, set at its sector with its way in to the south.
 * Its door, on the ground where Lengai's Mapa leaves her before it (`entrada`, in its plan), is the one way into its rooms
 * (lengai/domain/interior-edificio.ts). (Ours: the plates draw no door on the ground.)
 */
function traer(id: string, de: EdificioArbol, entrada: { readonly bx: number; readonly by: number }): EdificioTraido {
  const sitio = emplazamiento(id)!;
  const plano = new EdificioArbol(de.plano, { en: { x: sitio.x, z: sitio.z, yaw: sitio.mira }, llano: de.sitio.llano, patio: de.sitio.patio }, mueblesDe(id));
  return { sitio, plano, puertas: [{ edificio: id, ...plano.aEscena(entrada.bx, entrada.by), y: 0, r: 4 }], entrada };
}

export const EDIFICIOS_TRAIDOS: readonly EdificioTraido[] = [
  traer("SAB-003", EDIFICIO_MATRIZ, { bx: 36, by: -23 }),
  traer("SAB-004", EDIFICIO_RESIDENCIAS, { bx: -4 * ESCALA_RESIDENCIAS, by: -20 * ESCALA_RESIDENCIAS }),
  traer("SAB-005", EDIFICIO_CONVIVENCIA, { bx: -7 * ESCALA_CONVIVENCIA, by: -34 * ESCALA_CONVIVENCIA }),
];

/**
 * From where each is seen whole (plan metres from its origin: east, south; and how far up she looks): the Matriz, 180 m
 * tall, from the edge of its clearing and looking higher; the Residencias, whose three trees stand in a row west of
 * its origin, from before their middle.
 */
const MIRADORES: Readonly<Record<string, { readonly este: number; readonly sur: number; readonly hacia: number; readonly pitch?: number }>> = {
  "SAB-003": { este: 0, sur: 192, hacia: 0, pitch: 0.36 },
  "SAB-004": { este: -34 * ESCALA_RESIDENCIAS, sur: 108 * ESCALA_RESIDENCIAS, hacia: -34 * ESCALA_RESIDENCIAS },
  "SAB-005": { este: 6 * ESCALA_CONVIVENCIA, sur: 96 * ESCALA_CONVIVENCIA, hacia: 0 },
};
const enSitio = (t: EdificioTraido): EdificioEnSitio => {
  const m = MIRADORES[t.sitio.id]!;
  return {
    sitio: t.sitio,
    puertas: t.puertas,
    piso: (x, z, y) => t.plano.piso(x, z, y),
    mirador: { x: t.sitio.x + m.este, z: t.sitio.z + m.sur, yaw: Math.atan2(m.este - m.hacia, m.sur), ...(m.pitch === undefined ? {} : { pitch: m.pitch }) },
  };
};

// ── SAB-001, el Centro de Entrenamiento Físico (sector C7), traído también de Lengai ────────────────────────────────
export const SITIO_SAB001: Emplazamiento = emplazamiento("SAB-001")!;
/**
 * The training centre (Berón 2026-12-26: «trae de Lengai… el edificio de entrenamiento»): its plan at its site, its stair to the south. It has no closed
 * rooms: its tower, halls, discs and terraces are all walked in the open, up the winding stair of the south tree.
 */
export const PLANO_SAB001 = new EdificioArbol(EDIFICIO_CENTRO.plano, {
  en: { x: SITIO_SAB001.x, z: SITIO_SAB001.z, yaw: SITIO_SAB001.mira },
  llano: EDIFICIO_CENTRO.sitio.llano,
  patio: EDIFICIO_CENTRO.sitio.patio,
});
/** Its way in, in its plan: the yard at the stair's foot. */
export const PUERTA_PLANO_SAB001 = { bx: EDIFICIO_CENTRO.sitio.patio.bx, by: EDIFICIO_CENTRO.sitio.patio.by } as const;
export const PUERTAS_SAB001: readonly PuertaSabana[] = [{ edificio: SITIO_SAB001.id, ...PLANO_SAB001.aEscena(PUERTA_PLANO_SAB001.bx, PUERTA_PLANO_SAB001.by), y: 0, r: 4 }];

/** The plan of the building at a site, moved there. */
export const planoDe = (id: string): EdificioArbol | undefined =>
  ({ "SAB-001": PLANO_SAB001, "SAB-002": PLANO_SAB002, "SAB-006": PLANO_SAB006 } as Record<string, EdificioArbol>)[id] ?? EDIFICIOS_TRAIDOS.find((t) => t.sitio.id === id)?.plano;

interface Llegada {
  readonly bx: number;
  readonly by: number;
  readonly mira: { readonly bx: number; readonly by: number };
}
/** What one has clear in front on arriving at a room, m. */
const VISTA = 5;
/**
 * Where one arrives at a room on its own deck (salas-sitio.ts), in the building's plan: flat clear floor a metre round,
 * as near the room's edge as there is, on the side of its ways in if it can be told (a dome's door: towards its deck);
 * and where one looks then.
 */
export function llegadaSitio(plano: EdificioArbol, s: SalaEnSitio): Llegada {
  const llano = (bx: number, by: number): boolean => {
    for (let k = 0; k <= 8; k++) {
      const d = k ? 0.9 : 0;
      const p = plano.aEscena(bx + Math.cos((k * Math.PI) / 4) * d, by + Math.sin((k * Math.PI) / 4) * d);
      const h = plano.piso(p.x, p.z, s.z);
      if (typeof h !== "number" || Math.abs(h - s.z) > 0.2) return false;
    }
    return true;
  };
  /** How far one sees from there that way before something as tall as oneself, up to VISTA. */
  const abierto = (bx: number, by: number, a: number): number => {
    for (let d = 0.5; d < VISTA; d += 0.25) {
      const p = plano.aEscena(bx + Math.cos(a) * d, by + Math.sin(a) * d);
      if (plano.piso(p.x, p.z, s.z) === "pared") return d;
    }
    return VISTA;
  };
  const madre = plano.plano.pisos.filter((q) => Math.abs(q.z - s.z) < 0.4 && Math.hypot(q.bx - s.x, q.by - s.y) > 1).sort((a, b) => Math.hypot(a.bx - s.x, a.by - s.y) - Math.hypot(b.bx - s.x, b.by - s.y))[0];
  const hacia = madre ? Math.atan2(madre.by - s.y, madre.bx - s.x) : -Math.PI / 2;
  for (let d = s.r * 0.8; d > 0.5; d -= 0.5)
    for (let i = 0; i < 24; i++) {
      const a = hacia + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 12);
      const p = { bx: s.x + Math.cos(a) * d, by: s.y + Math.sin(a) * d };
      if (!llano(p.bx, p.by)) continue;
      const m = plano.aEscena(s.x, s.y);
      // (round a deck with the tree up its middle, along it: a quarter of the way round)
      const vuelta = typeof plano.piso(m.x, m.z, s.z) === "number" ? 0 : Math.PI / 2;
      const recto = vuelta ? Math.atan2(s.y + Math.sin(a + vuelta) * d - p.by, s.x + Math.cos(a + vuelta) * d - p.bx) : a + Math.PI;
      // …and if a trunk or a post is right in front, the nearest side that is open (an eighth at a time)
      const giros = [0, 1, -1, 2, -2, 3, -3].map((k) => recto + (k * Math.PI) / 8);
      const ve = giros.find((g) => abierto(p.bx, p.by, g) >= VISTA) ?? giros.reduce((x, g) => (abierto(p.bx, p.by, g) > abierto(p.bx, p.by, x) ? g : x));
      return { ...p, mira: { bx: p.bx + Math.cos(ve) * 4, by: p.by + Math.sin(ve) * 4 } };
    }
  return { bx: s.x, by: s.y, mira: { bx: s.x, by: s.y + 1 } };
}

/** A tree-building standing in the savanna: its site, its doors, what of it she steps on, and from where it is seen whole. */
export interface EdificioEnSitio {
  readonly sitio: Emplazamiento;
  readonly puertas: readonly PuertaSabana[];
  /** Its floor under her (over its clearing's ground), «pared», or undefined off it. */
  piso(x: number, z: number, y: number): number | "pared" | undefined;
  /** Where the Mapa leaves her: south of it, far enough to see its trees whole, looking at it (`yaw` as `Paseo.poner`; `pitch`: how far up, if not the usual). */
  readonly mirador: { readonly x: number; readonly z: number; readonly yaw: number; readonly pitch?: number };
}
/** How much nearer another building must be to take over from the one drawn (walking the line between two, no flicker), m. */
const HOLGURA_EXTERIOR = 40;
/**
 * The one building whose heavy exterior is fetched and drawn from a point: the nearest, within `radio` (the plate's
 * middle radius); none beyond it. Never two (Berón 2026-12-25: «siendo que los edificios son tan pesados se colocan
 * separados entre sí»): two sites can both be within that radius (SAB-002 and the Matriz stand 2 km apart), and then
 * the farther one is seen as its bulk. `ahora`: the one drawn so far, kept until another is clearly nearer.
 */
export function exteriorCerca(x: number, z: number, radio: number, ahora?: string): string | undefined {
  let mejor: string | undefined;
  let dm = radio;
  for (const e of EDIFICIOS_SABANA) {
    const d = Math.hypot(x - e.sitio.x, z - e.sitio.z) - (e.sitio.id === ahora ? HOLGURA_EXTERIOR : 0);
    if (d < dm) [mejor, dm] = [e.sitio.id, d];
  }
  return mejor;
}

export const EDIFICIOS_SABANA: readonly EdificioEnSitio[] = [
  { sitio: SITIO_SAB001, puertas: PUERTAS_SAB001, piso: (x, z, y) => PLANO_SAB001.piso(x, z, y), mirador: { x: SITIO_SAB001.x + 8, z: SITIO_SAB001.z + 100, yaw: Math.atan2(8, 100) } },
  { sitio: SITIO_SAB002, puertas: PUERTAS_SAB002, piso: pisoSab002, mirador: { x: SITIO_SAB002.x + 8, z: SITIO_SAB002.z + 100, yaw: Math.atan2(8, 100) } },
  { sitio: SITIO_SAB006, puertas: PUERTAS_SAB006, piso: pisoSab006, mirador: { x: SITIO_SAB006.x + 20, z: SITIO_SAB006.z + 200, yaw: Math.atan2(10, 100) } },
  ...EDIFICIOS_TRAIDOS.map(enSitio),
];
