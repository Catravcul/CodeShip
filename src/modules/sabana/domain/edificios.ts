import { PLANO_SAB002_MODELO } from "@modules/lengai/data/sab002-plano";
import { SALAS_SAB002 } from "@modules/lengai/data/sab002-salas";
import { GRUPOS_SAB006, PLANO_SAB006 as PLANO_MODELO_SAB006 } from "@modules/lengai/data/sab006-grupos";
import { SALAS_SAB006 } from "@modules/lengai/data/sab006-salas";
import { EDIFICIO_CENTRO } from "@modules/lengai/domain/centro-entrenamiento";
import { EDIFICIO_CONVIVENCIA } from "@modules/lengai/domain/convivencia";
import { EdificioArbol } from "@modules/lengai/domain/edificio-arbol";
import { EDIFICIO_MATRIZ } from "@modules/lengai/domain/matriz";
import { EDIFICIO_RESIDENCIAS } from "@modules/lengai/domain/residencias";
import { PUERTAS_SALAS } from "@modules/lengai/domain/salas-interiores";
import { emplazamiento, type Emplazamiento } from "../data/sab-map";

/**
 * LOS EDIFICIOS-ÁRBOL EN SU SITIO DE LA SABANA. Cada uno, lejos de los demás (data/sab-map.ts EMPLAZAMIENTOS), con su
 * exterior en su claro y sus salas como escenas aparte (Berón 2026-12-25: «el interior no se renderiza desde fuera y el
 * exterior no se renderiza desde dentro… debe haber una puerta para entrar en el edificio y una salida»).
 *
 * El primero, SAB-002 (la variación del edificio de estudio): su modelo (tools/blender/sab002.py) trae su plano, el de la
 * escuela con su subida por detrás del tronco central, por el que se anda (sus rampas y terrazas), girado y puesto en su
 * sector. Aquí, dónde quedan sus puertas en el mapa. El segundo, SAB-006
 * (el Centro de Alimentación), en G3: con su plano (terrazas, pasarelas, el caracol bajo el salón y sus escaleras) y una
 * puerta por sala en su terraza, además de la del suelo. Y los tres de la sabana de Lengai (la Matriz Fundacional, las
 * Residencias y la Convivencia), traídos tal cual a su sector: abajo, «Los tres de Lengai». Puro.
 */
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
});

/** Its own door on the ground, in its plan: out from the foot of its ramp (the catalogue puts its door there too). */
export const PUERTA_PLANO_SAB002 = desdePie(13.5);

export interface PuertaSabana {
  readonly edificio: string;
  /** The room it opens (a `SalaInterior` id); none: the foot of its stair (SAB-001, all of it walked in the open). */
  readonly sala?: string;
  /** Its middle on the map, its floor over the clearing's ground, and its reach, m. */
  readonly x: number;
  readonly z: number;
  readonly y: number;
  readonly r: number;
  /** The building's own way in from the ground (the others are each room's, up on its deck). */
  readonly principal: boolean;
  /** Its light stands where the catalogue has her stand at it (a free spot of its floor), not moved out to its ring. */
  readonly luzEnSuPunto?: true;
}

const SALA = (id: string): string => `sab-002:${id}`;
/** How far out of a closed room's wall its door is offered: on the ring of deck around it, m. */
const ANTE_SALA = 2.2;

/**
 * SAB-002's doors. Its own, on the ground out from the foot of its ramp, opens its lowest room (the others, from the Mapa or
 * walking up to each); and each closed room's, all around its wall on its deck.
 */
export const PUERTAS_SAB002: readonly PuertaSabana[] = [
  { edificio: SITIO_SAB002.id, sala: SALA(SALAS_SAB002[0].id), ...PLANO_SAB002.aEscena(PUERTA_PLANO_SAB002.bx, PUERTA_PLANO_SAB002.by), y: 0, r: 4, principal: true },
  ...SALAS_SAB002.map((s) => ({ edificio: SITIO_SAB002.id, sala: SALA(s.id), ...PLANO_SAB002.aEscena(s.bx, s.by), y: s.z, r: s.r + ANTE_SALA, principal: false })),
];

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

/**
 * Its decks, bridges and stairs, and what is solid on its ground (its roots, the rocks and the lake), at its site: the plan
 * its script reads off the model (tools/blender/sab006.py). One goes up by the winding stair under its hall (to N0, and
 * on to N1), and from N1 by its flights of steps to the greenhouses' decks and the high terrace.
 */
export const PLANO_SAB006 = new EdificioArbol(PLANO_MODELO_SAB006, {
  en: { x: SITIO_SAB006.x, z: SITIO_SAB006.z, yaw: SITIO_SAB006.mira },
  llano: { r: PLANO_MODELO_SAB006.suelo.r, funde: 95 },
  patio: { bx: 6.6, by: 1.7, r: 6 },
});

/** How thick its apple trees are at her height (their braided trunks: the plan only knows their bark), m. */
const TRONCO_SAB006 = 4.5;
/** Its three living trunks (A behind; B and C in front): walls to her. Their tops, about 60 m up. */
export const TRONCOS_SAB006: readonly { readonly x: number; readonly z: number; readonly r: number }[] = GRUPOS_SAB006.filter((g) => g.id.startsWith("arbol")).map((g) => ({ ...PLANO_SAB006.aEscena(g.bx, g.by), r: TRONCO_SAB006 }));
const ALTO_SAB006 = 60;

/**
 * How far from a room's middle its door is offered: past what keeps it (`fuera`) and whatever stands round that on its
 * deck (counters, tanks, planters), out to the first ring where more than half is free floor, and an anteroom more.
 * (Live, 2026-12-25: coming off the bridge towards the kitchen, the counters stopped her 40 cm short of its door.)
 */
function alcanceSab006(s: { readonly bx: number; readonly by: number; readonly z: number; readonly fuera: number }): number {
  for (let r = s.fuera + 0.3; r < s.fuera + 6; r += 0.3) {
    let libres = 0;
    for (let i = 0; i < 48; i++) {
      const a = (i * Math.PI) / 24;
      const p = PLANO_SAB006.aEscena(s.bx + r * Math.cos(a), s.by + r * Math.sin(a));
      const h = PLANO_SAB006.piso(p.x, p.z, s.z);
      if (typeof h === "number" && Math.abs(h - s.z) < 0.05) libres++;
    }
    if (libres > 24) return r + ANTE_SALA;
  }
  return s.fuera + ANTE_SALA;
}

/**
 * SAB-006's doors. Its own: the gate of the winding stair under its hall, on the ground; it opens its community dining
 * hall. And each room's, round what holds it on its deck (the pavilion round a trunk, the trunk on an open terrace, a
 * greenhouse's dome), where one walks up to it.
 */
export const PUERTAS_SAB006: readonly PuertaSabana[] = [
  { edificio: SITIO_SAB006.id, sala: "sab-006:comedor", ...PLANO_SAB006.aEscena(6.6, 1.7), y: 0, r: 4, principal: true },
  ...SALAS_SAB006.map((s) => ({ edificio: SITIO_SAB006.id, sala: `sab-006:${s.id}`, ...PLANO_SAB006.aEscena(s.bx, s.by), y: s.z, r: alcanceSab006(s), principal: false })),
];

/**
 * Where one stands at a SAB-006 room's door, in its plan (bx, by): on the room's own deck, just past what keeps it,
 * towards the south if it can (the catalogue's orange ring; its rooms now stand on decks of their own, so the arrival
 * point inside the room is no longer on the deck outside it).
 */
export function puertaPlanoSab006(s: { readonly bx: number; readonly by: number; readonly z: number; readonly fuera: number }): { bx: number; by: number } {
  for (let r = s.fuera + 0.6; r < s.fuera + 8; r += 0.3)
    for (let i = 0; i < 48; i++) {
      // From the south (−by), turning both ways.
      const a = -Math.PI / 2 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * (Math.PI / 24);
      const bx = s.bx + r * Math.cos(a);
      const by = s.by + r * Math.sin(a);
      const p = PLANO_SAB006.aEscena(bx, by);
      const h = PLANO_SAB006.piso(p.x, p.z, s.z);
      if (typeof h === "number" && Math.abs(h - s.z) < 0.05) return { bx, by };
    }
  return { bx: s.bx, by: s.by - s.fuera - ANTE_SALA };
}

/** The floor of SAB-006 under her (over its clearing's ground), «pared» (a trunk, a root, a rock, the lake, a rail), or undefined off it. */
export function pisoSab006(x: number, z: number, y: number): number | "pared" | undefined {
  if (y < ALTO_SAB006) for (const t of TRONCOS_SAB006) if (Math.hypot(x - t.x, z - t.z) < t.r) return "pared";
  return PLANO_SAB006.piso(x, z, y);
}

// ── Los tres de Lengai: la Matriz Fundacional (SAB-003, B2), las Residencias (SAB-004, B4) y la Convivencia (SAB-005, F7) ──

/**
 * A door of a building in its own space, as the catalogue keeps them (adapters/three/catalogo-edificios.ts: metres, +y
 * up, x east, z south, the origin at its middle): where she stands at it and what she looks at. Without `sala`, its own
 * way in from the ground.
 */
export interface PuertaModelo {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly mira: { readonly x: number; readonly z: number };
  readonly sala?: string;
}

/** A tree-building of Lengai's savanna brought to its site here: the same model and plan, moved. */
export interface EdificioTraido {
  readonly sitio: Emplazamiento;
  /** Its decks, stairs, bridges and what is solid on its ground, at its site here. */
  readonly plano: EdificioArbol;
  readonly puertas: readonly PuertaSabana[];
  /** The same doors in the building's own space, in the same order (the catalogue's). */
  readonly modelo: readonly PuertaModelo[];
}

/**
 * Brings one of Lengai's buildings (Berón 2026-12-26, to the coordinator's «Matriz, Residencias y Convivencia: llevarlas a
 * su sitio en la sabana nueva, como el edificio de estudio y el SAB-006»: «las demás recomendaciones me parecen bien»).
 * Nothing of it is remade: its plan is the one its Blender script wrote, set at its sector with its way in to the south,
 * and its rooms' doors are the ones Lengai has on its decks (lengai/domain/salas-interiores.ts PUERTAS_SALAS: each
 * home's pod, each glass room's floor, a spot by the rim of a deck), moved with it. Its own door, on the ground where
 * Lengai's Mapa leaves her before it (`entrada`, in its plan), opens `abre`.
 */
function traer(id: string, de: EdificioArbol, prefijo: string, entrada: { readonly bx: number; readonly by: number }, abre: string): EdificioTraido {
  const sitio = emplazamiento(id)!;
  const plano = new EdificioArbol(de.plano, { en: { x: sitio.x, z: sitio.z, yaw: sitio.mira }, llano: de.sitio.llano, patio: de.sitio.patio });
  const arriba = PUERTAS_SALAS.filter((p) => p.sala.startsWith(`${prefijo}:`)).map((p) => ({ p, c: de.aPlano(p.cx, p.cz), q: de.aPlano(p.x, p.z) }));
  return {
    sitio,
    plano,
    puertas: [
      { edificio: id, sala: abre, ...plano.aEscena(entrada.bx, entrada.by), y: 0, r: 4, principal: true },
      ...arriba.map(({ p, c }) => ({ edificio: id, sala: p.sala, ...plano.aEscena(c.bx, c.by), y: p.y, r: p.r, principal: false, luzEnSuPunto: true as const })),
    ],
    modelo: [
      { x: entrada.bx, y: 0, z: -entrada.by, mira: { x: 0, z: 0 } },
      // (standing in a pod's very middle she looks out from the building's)
      ...arriba.map(({ p, c, q }) => ({ x: q.bx, y: p.y, z: -q.by, mira: Math.hypot(c.bx - q.bx, c.by - q.by) < 0.05 ? { x: 0, z: 0 } : { x: c.bx, z: -c.by }, sala: p.sala })),
    ],
  };
}

/**
 * The three, each with the room its ground door opens: the Matriz's central hall, where the sanctuary meets; the
 * Residencias' community dining hall, on its lowest deck; the Convivencia's theatre, its covered amphitheatre.
 * (Ours: which room; the plates draw no door on the ground.)
 */
export const EDIFICIOS_TRAIDOS: readonly EdificioTraido[] = [
  traer("SAB-003", EDIFICIO_MATRIZ, "matriz", { bx: 36, by: -23 }, "matriz:A-n4"),
  traer("SAB-004", EDIFICIO_RESIDENCIAS, "residencias", { bx: -4, by: -20 }, "residencias:comedor"),
  traer("SAB-005", EDIFICIO_CONVIVENCIA, "convivencia", { bx: -7, by: -36 }, "convivencia:S04-R05"),
];
/** A brought building's doors in its own space (the catalogue's). */
export const puertasModelo = (id: string): readonly PuertaModelo[] => EDIFICIOS_TRAIDOS.find((t) => t.sitio.id === id)?.modelo ?? [];

/**
 * From where each is seen whole (plan metres from its origin: east, south; and how far up she looks): the Matriz, 180 m
 * tall, from the edge of its clearing and looking higher; the Residencias, whose three trees stand in a row west of
 * its origin, from before their middle.
 */
const MIRADORES: Readonly<Record<string, { readonly este: number; readonly sur: number; readonly hacia: number; readonly pitch?: number }>> = {
  "SAB-003": { este: 0, sur: 192, hacia: 0, pitch: 0.36 },
  "SAB-004": { este: -34, sur: 108, hacia: -34 },
  "SAB-005": { este: 6, sur: 96, hacia: 0 },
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
export const PUERTAS_SAB001: readonly PuertaSabana[] = [{ edificio: SITIO_SAB001.id, ...PLANO_SAB001.aEscena(PUERTA_PLANO_SAB001.bx, PUERTA_PLANO_SAB001.by), y: 0, r: 4, principal: true }];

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
  { sitio: SITIO_SAB006, puertas: PUERTAS_SAB006, piso: pisoSab006, mirador: { x: SITIO_SAB006.x + 10, z: SITIO_SAB006.z + 100, yaw: Math.atan2(10, 100) } },
  ...EDIFICIOS_TRAIDOS.map(enSitio),
];
