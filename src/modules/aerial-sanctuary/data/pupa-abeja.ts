import type { Rect, Solid } from "../domain/walk";
import type { AreaDef } from "./layout";
import { BEE_EGG, BEE_LIFE, CELL, beeAt } from "../domain/abeja";
import type { VientreEmblema } from "@modules/fauna/domain/vientre";
import { GIANT, HOLLOW, NAVE, type EscenaPisos, type HollowBuilder } from "./montana";
import { NUBE_ABEJA } from "./pisos-nube";
import { AGUJERO_NEGRO_TALLA } from "./agujero-negro";
import { TARIMA } from "./fixtures";
import { INNER_HALF } from "./bioma-island";
import { flancoDeEsfera, paredDeNave, paredDePanal } from "../domain/abeja-miembro";
import { poseEnPosadero, type PosaderoVertical } from "@modules/fauna/domain/posadero";
import { tallaEmblema } from "@modules/fauna/domain/emblema";

/**
 * THE BEE'S COMB AND HER PERCH (Berón 2026-11-26; 2026-12-07: «que se cree en una celda de miel… y que salga desde allí
 * hacia abajo… que luego sea miembro del santuario»; T25, D3 2026-12-08: «la celda de la abeja pasa a ser un panal real,
 * semitransparente para ver el desarrollo dentro»; D13 2026-12-09: «el panal puede ir a 90m supongo, lo que quiero es que
 * sea visible desde la entrada»; docs/design/pupa-abeja.md). A giant comb of wax floats on the hall's axis, its brood
 * cell 90 m over the lake: a real comb, a vertical sheet of horizontal hexagonal cells on both sides of a midrib, each
 * cell with two vertical walls and tilted up ~13° (Hepburn 1986, Honeybees and Wax; Winston 1987), its face to the
 * south (the gates: one sees it on coming out of any tunnel). In the middle of its south face, the brood cell: a worker
 * of the Asian honeybee (Apis cerana) lives her real development in it (domain/abeja.ts), chews out through its cap and
 * flies round the comb to the trunk she rests on (T38; `bajadaAbeja` with its end). The rest of its cells keep what a
 * real brood comb keeps round its brood: cleaned cells, a ring of pollen and capped honey above and out (Camazine 1991).
 * No perch nor deck under it since D34 (T43; Berón 2026-12-09: «no recuerdo haber pedido que den clases en una tarima de
 * la isla»): under the comb, only the lake. Her plan keeps the middle on the lake's level (`gallery`, `galleryY`: the
 * footprint the perch had), for the trunk she rests on (domain/abeja-miembro.ts troncoDeReposo); its area in the Map is
 * the comb's, and its «Ir» takes her to the lookout at the south tunnel's edge, facing it.
 *
 * D55 (T57; Berón 2026-12-11: «el panal me parece que pedí que se quitase; la abeja debe nacer del agujero negro»): the
 * comb is gone (`PANAL.activo`: its plan stays, to put it back). Her brood cell is now INSIDE the black hole at the
 * hall's middle (data/agujero-negro.ts: its shadow, 180 m across, hides it), its mouth to the gates: she lives her real
 * development in it unseen, and at birth comes out of the black hole (`salidaDelAgujero`) and flies to her place on
 * the hall's wall (`paredDeReposo`: no comb nor trunks, D55, D56), where she rests and sleeps, never on the ground.
 *
 * The cells have the proportions of a real worker cell (~4,5 mm wide, ~11 mm deep: CELL) at her size, and since D128
 * (T99) her size is the emblems' common scale (fauna/domain/emblema.ts: the pig's and the horseshoe crab's), ~8,3 m
 * (ficción); that it floats is ficción too.
 */
export const PUPA_AREA = "entrenamiento:pupa";
export const PUPA_POINT = `${PUPA_AREA}:mirador`;

/**
 * A real worker of the Asian honeybee, m (real: «obreras de unos 10 mm», Wikipedia, Apis cerana; Oldroyd y Wongsiri
 * 2006): 10,7 mm, the length a worker cell of ~4,5 mm across (Hepburn 1986) gives with CELL's proportions.
 */
export const ABEJA_LARGO_REAL = 0.0107;
/**
 * D128 (T99): her size is the emblems' common scale (fauna/domain/emblema.ts ESCALA_EMBLEMA, the pig's and the horseshoe
 * crab's): ~8,3 m long (before, ~86 m with a scale of her own, ×~8 000).
 */
export const LARGO_ABEJA = tallaEmblema(ABEJA_LARGO_REAL);

/** Its rules (ours). */
export const PUPA_RULES = {
  /**
   * The cell's corner radius, m (ficción: a worker's cell, CELL, at the bee's size; D128: her length is the emblems'
   * common scale times a real worker's, `LARGO_ABEJA`).
   */
  r: (LARGO_ABEJA * CELL.width) / Math.sqrt(3),
  /** Air kept between the colossal trees (wood, leaves, racemes) and the cell or her on her way down, m. */
  treeClear: 40,
  /** Her way down: the turns of its spiral and how far out it swings past the cell, in her lengths. */
  turns: 1.5,
  swing: 2,
  /** Air kept between the perch's edge and anything else (the carpets' 2 m and more), m. */
  clear: 8,
  /** The perch's half width, a share of her length: her legs stand ~0,6 of her length apart (ours, from photos). */
  stance: 0.3,
  /**
   * The garden round the perch, m wide (Berón 2026-11-28: «alrededor de la abeja se puede poner la tierra junto a los
   * helechos gigantes»; then «el terreno… debería ser de hierba»): the island's grass, its tree ferns in
   * data/plantas-nave.ts.
   */
  island: 16,
} as const;
/**
 * The comb (T25): how high, its rows and its midrib. Its cells are a worker's (CELL) at the bee's size (PUPA_RULES.r).
 */
export const PANAL = {
  /**
   * Whether the comb is there (D55, Berón 2026-12-11: «el panal me parece que pedí que se quitase»): false, she is born
   * of the black hole and sleeps on the wall; true puts the comb back as T25–T52 had it (her cell in it, asleep on it).
   */
  activo: false as boolean,
  /** Height of the brood cell's middle over the lake, m (D13, Berón 2026-12-09: «el panal puede ir a 90m»). */
  alto: 90,
  /**
   * Cells per row on each face, top to bottom: a small comb, a few cells round the brood cell (a real one has thousands;
   * ours: its cells are 36 m wide). The brood cell in the middle of the middle row.
   */
  filas: [6, 7, 6] as readonly number[],
  /** The midrib's thickness, m (supuesto: the wax septum between the two faces' bases, ~0,1 mm scaled up). */
  septo: 1,
  /**
   * Pollen loads' colours (real: Kirk 2006, A Colour Guide to Pollen Loads of the Honey Bee, IBRA: yellows, oranges,
   * reds and browns of the plants visited), cell by cell.
   */
  polen: [0xe8b828, 0xe07a20, 0xb8481e, 0xc8a040, 0x8a5a2a] as readonly number[],
} as const;

export type ContenidoCelda = "cria" | "vacia" | "polen" | "miel";
/** One cell of the comb: its face (−1 south, its mouth to −z; 1 north), the middle of its axis (world x and y), what it keeps. */
export interface CeldaPanal {
  readonly cara: -1 | 1;
  readonly x: number;
  readonly y: number;
  readonly contenido: ContenidoCelda;
  /** Sealed with a wax cap (honey; the brood cell is capped by its bee's own clock: domain/abeja.ts). */
  readonly operculada: boolean;
  /** For pollen: its colour (PANAL.polen). */
  readonly polen?: number;
}
export interface PanalPlan {
  /** The middle of its midrib, world m (y: the brood cell's middle, D13). */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Its cells' corner radius, width (flat to flat), depth and upward tilt (rad). */
  readonly r: number;
  readonly ancho: number;
  readonly h: number;
  readonly tilt: number;
  readonly celdas: readonly CeldaPanal[];
  /** The box round it all (its solid). */
  readonly caja: Box;
}


/** The brood cell, in the middle of the comb's south face: where it is and its size. */
export interface CeldaPlan {
  /** The middle of its base (on the midrib's south side), world m; its mouth is `h` along −z (nz) and up by the tilt. */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  /** Which way its mouth looks along z: −1, south (the gates). */
  readonly nz: -1 | 1;
  /** The height of its middle (D13: 90 m over the lake). */
  readonly midY: number;
  /** Its corner radius (a hexagon with two vertical walls), its depth and its tilt up. */
  readonly r: number;
  readonly h: number;
  readonly tilt: number;
  /** The bee's adult length here (the cell's proportions: CELL). */
  readonly beeLength: number;
  /**
   * In the black hole (D55): the cell turned (not sheared as in a comb), its axis this unit vector from its base to its
   * mouth (south and up by `tilt`).
   */
  readonly eje?: { readonly x: number; readonly y: number; readonly z: number };
  /** What holds the cell (no comb): the black hole (D55) or, since D120, her milky sphere in sanctuary 3 (her cloud, D64, until then); its middle. */
  readonly cuna?: { readonly tipo: "agujero" | "esfera"; readonly x: number; readonly y: number; readonly z: number };
}

export interface PupaPlan {
  /** The middle on the plan, world m (under the cell). */
  readonly x: number;
  readonly z: number;
  /** The square her perch had (her stance) on the lake's level, and that level (no perch since D34: a footprint). */
  readonly gallery: Rect;
  readonly galleryY: number;
  /** Round it, the square its boards had (a footprint). */
  readonly island: Rect;
  /** The brood cell, and the comb it is in, floating over it (none since D55: the cell is in the black hole). */
  readonly cell: CeldaPlan;
  readonly panal?: PanalPlan;
}
const grow = (r: Rect, m: number): Rect => ({ x0: r.x0 - m, x1: r.x1 + m, z0: r.z0 - m, z1: r.z1 + m });

type Box = Rect & { readonly y0: number; readonly y1: number };
const dist = (r: Rect, x: number, z: number) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.z0 - z, 0, z - r.z1));
const overlaps = (a: Box, b: Box, m = 0) => a.x0 < b.x1 + m && a.x1 > b.x0 - m && a.z0 < b.z1 + m && a.z1 > b.z0 - m && a.y0 < b.y1 && a.y1 > b.y0;

/** What is already built inside the hollow (its floors as slabs with the room to stand on them, its solids). */
export function hollowObstacles(b: Pick<HollowBuilder, "floors" | "solids">): Box[] {
  const inHollow = (r: Rect) => r.x1 > HOLLOW.x - INNER_HALF && r.x0 < HOLLOW.x + INNER_HALF && r.z1 > HOLLOW.z - INNER_HALF && r.z0 < HOLLOW.z + INNER_HALF;
  return [
    ...b.floors.filter((f) => inHollow(f) && f.y > HOLLOW.floorY - 2).map((f) => ({ x0: f.x0, x1: f.x1, z0: f.z0, z1: f.z1, y0: f.y - 1, y1: f.y + 2.5 })),
    ...b.solids.filter((s) => inHollow(s) && s.y1 > HOLLOW.floorY - 2),
  ];
}

/** The comb on the hall's axis, its brood cell 90 m over the lake (D13), its face to the south (the gates). */
export function panalPlan(): PanalPlan {
  const r = PUPA_RULES.r;
  const ancho = Math.sqrt(3) * r;
  const beeLength = ancho / CELL.width;
  const h = CELL.depth * beeLength;
  const tilt = CELL.tiltRad;
  const x = HOLLOW.x;
  const z = HOLLOW.z;
  const y = GIANT.deckY + PANAL.alto;
  const F = PANAL.filas;
  const mid = (F.length - 1) / 2;
  const celdas: CeldaPanal[] = [];
  let half = 0;
  for (const cara of [-1, 1] as const)
    F.forEach((n, i) => {
      // Rows from the top; in each, cells one width apart, centred (rows of n and n ± 1 interlock half a cell).
      const row = mid - i;
      const cy = y + row * 1.5 * r;
      for (let j = 0; j < n; j++) {
        const cx = x + (j - (n - 1) / 2) * ancho;
        half = Math.max(half, Math.abs(cx - x) + ancho / 2);
        // Hex distance from the face's middle (Camazine 1991: brood at the middle, a ring of pollen round it, honey
        // above and outside; the cells next to the brood cleaned for the queen to lay in: Winston 1987).
        const q = Math.round((cx - x) / ancho + row / 2);
        const d = (Math.abs(q) + Math.abs(row) + Math.abs(q - row)) / 2;
        const contenido: ContenidoCelda = row > 0 && i === 0 ? "miel" : d === 0 ? (cara === -1 ? "cria" : "vacia") : d === 1 ? "vacia" : d === 2 ? "polen" : "miel";
        celdas.push({ cara, x: cx, y: cy, contenido, operculada: contenido === "miel", ...(contenido === "polen" ? { polen: (j * 7 + i * 3 + (cara + 1)) % PANAL.polen.length } : {}) });
      }
    });
  const lift = h * Math.tan(tilt);
  const ext = mid * 1.5 * r + r + lift / 2;
  const t = PANAL.septo / 2 + h;
  return { x, y, z, r, ancho, h, tilt, celdas, caja: { x0: x - half, x1: x + half, z0: z - t, z1: z + t, y0: y - ext, y1: y + ext } };
}

/** The brood cell of a comb (its south face's middle). */
export function celdaDePanal(P: PanalPlan): CeldaPlan {
  const beeLength = P.ancho / CELL.width;
  return { x: P.x, y: P.y - (P.h * Math.tan(P.tilt)) / 2, z: P.z - PANAL.septo / 2, nz: -1, midY: P.y, r: P.r, h: P.h, tilt: P.tilt, beeLength };
}
/**
 * THE BLACK HOLE AS HER CRADLE (D55, D58): where it is, and how her cell lies in it: its axis `elevDeg` up from the
 * south (the gates), its mouth `adentro` m inside the shadow's edge past the cell's corner radius (the cell, the larva
 * and the pupa all hidden in it). Ours.
 */
export const CUNA_AGUJERO = { elevDeg: 35, adentro: 1, source: "nuestro (D55, T57): la celda dentro de la sombra, la boca al sur y arriba, sobre el lago" } as const;
/** The black hole's middle (data/centro-galactico.ts AGUJERO_NEGRO.centro: the sphere's middle). */
const centroAgujero = () => ({ x: HOLLOW.x, y: NAVE.waistY, z: HOLLOW.z });

/** Her brood cell inside the black hole (D55): a worker's cell at her size, its mouth to the south and up, hidden in the shadow. */
export function celdaEnAgujero(): CeldaPlan {
  const r = PUPA_RULES.r;
  const beeLength = (Math.sqrt(3) * r) / CELL.width;
  const h = CELL.depth * beeLength;
  const e = (CUNA_AGUJERO.elevDeg * Math.PI) / 180;
  const eje = { x: 0, y: Math.sin(e), z: -Math.cos(e) };
  const C = centroAgujero();
  const m = AGUJERO_NEGRO_TALLA.sombra - r - CUNA_AGUJERO.adentro;
  const base = { x: C.x + eje.x * (m - h), y: C.y + eje.y * (m - h), z: C.z + eje.z * (m - h) };
  return { x: base.x, y: base.y, z: base.z, nz: -1, midY: base.y + (eje.y * h) / 2, r, h, tilt: e, beeLength, eje, cuna: { tipo: "agujero", ...C } };
}

/** Her sphere's middle (data/pisos-nube.ts NUBE_ABEJA, the place her cloud had: D64): on its axis, half way down its body. */
export const centroNube = () => ({ x: NUBE_ABEJA.x, y: NUBE_ABEJA.cima - NUBE_ABEJA.grosor / 2, z: NUBE_ABEJA.z });

/**
 * HER MILKY SPHERE (D120, T94; Berón 2026-12-12: «la abeja nace en una esfera blanquecina transparente» para ver todas sus
 * fases): in the kingdom of the clouds, where her cloud was (D64, gone), a ball of whitish, translucent mist; in its
 * middle, her brood cell of translucent wax, and in it, seen through both, every real stage of her development (egg,
 * larva, prepupa, pupa, adult: domain/abeja.ts). Its radius goes with her size (`enLargos` of her length: when the
 * emblems' common scale changes her, D128, it follows); `opacidad` how milky it is drawn (adapters/three/s3-bee-pupa.ts).
 * Ficción (nuestro): a sphere of mist that holds its shape; the stages and the cell, real (Winston 1987).
 */
export const ESFERA_ABEJA = { enLargos: 1.3, opacidad: 0.2, color: 0xf2f0ea, source: "nuestro (D120, T94): una esfera de bruma blanquecina y translúcida, ficción; la celda y las etapas dentro, reales (Winston 1987)" } as const;

/** Her sphere: its middle and radius, m (she is `beeLength` long). */
export const esferaAbeja = (beeLength = celdaEnEsfera().beeLength) => ({ ...centroNube(), r: ESFERA_ABEJA.enLargos * beeLength });

/**
 * HER SPHERE AS HER CRADLE (D120): her brood cell (the same worker's cell at her size) in the middle of her sphere, its
 * axis towards the crown of Ciencias (the kingdom's start, where one looks from: NUBE_ABEJA.bocaAz) and up by
 * CUNA_AGUJERO.elevDeg (a worker's cell, real, is near level; tilted here so that from the crown one sees into it: ours).
 * At birth she crawls out of its mouth and flies out through the sphere's mist.
 */
export function celdaEnEsfera(): CeldaPlan {
  const r = PUPA_RULES.r;
  const beeLength = (Math.sqrt(3) * r) / CELL.width;
  const h = CELL.depth * beeLength;
  const e = (CUNA_AGUJERO.elevDeg * Math.PI) / 180;
  const az = (NUBE_ABEJA.bocaAz * Math.PI) / 180;
  const eje = { x: Math.cos(e) * Math.cos(az), y: Math.sin(e), z: Math.cos(e) * Math.sin(az) };
  const C = centroNube();
  const base = { x: C.x - (eje.x * h) / 2, y: C.y - (eje.y * h) / 2, z: C.z - (eje.z * h) / 2 };
  return { x: base.x, y: base.y, z: base.z, nz: eje.z < 0 ? -1 : 1, midY: C.y, r, h, tilt: e, beeLength, eje, cuna: { tipo: "esfera", ...C } };
}

/** The brood cell: in the middle of the comb's south face, or (no comb) in the black hole (D55) or, in sanctuary 3, her sphere (D120). */
export const celdaPlan = (escena: EscenaPisos = "nave"): CeldaPlan => (PANAL.activo ? celdaDePanal(panalPlan()) : escena === "nubes" ? celdaEnEsfera() : celdaEnAgujero());

/**
 * WHERE SHE RESTS AND SLEEPS WITHOUT COMB NOR TRUNKS (D55, D56; T38, D20: never on the ground): clinging head up to the
 * hall's wall over the lake, X,
 * her middle `sobreAgua` of her length over the water; more bees beside her, `paso` lengths apart. Ours.
 */
export const REPOSO_ABEJA = { azDeg: -140, sobreAgua: 0.65, paso: 1.4, source: "nuestro (D55, D56, T57: sin panal ni árboles; al suroeste, cerca de donde bajaba la raíz de su cedro, T52)" } as const;
/** Bee `n`'s place on the hall's wall (domain/abeja-miembro.ts paredDeNave). */
export function paredDeReposo(n: number): PosaderoVertical {
  const L = celdaEnAgujero().beeLength;
  const R = REPOSO_ABEJA;
  return paredDeNave({ ...centroAgujero(), r: NAVE.r }, R.azDeg, HOLLOW.lakeTop + R.sobreAgua * L, R.paso * L, n);
}

/** How far out of her sphere a bee's middle clings, in her lengths (half her body's depth: ours). */
const FUERA_ESFERA = 0.12;
/** Bee `n`'s place on her sphere (D120; domain/abeja-miembro.ts flancoDeEsfera): where she rests and sleeps, head up, facing the open sky. */
export function esferaDeReposo(n: number): PosaderoVertical {
  const L = celdaEnEsfera().beeLength;
  return flancoDeEsfera(esferaAbeja(L), NUBE_ABEJA.reposoAz, REPOSO_ABEJA.paso * L, n, FUERA_ESFERA * L);
}
/** Where bee `n` rests and sleeps with no comb: by her cradle (her sphere, D120, or the hall's wall, D55). */
export const reposoDeAbeja = (cell: Pick<CeldaPlan, "cuna">, n: number): PosaderoVertical => (cell.cuna?.tipo === "esfera" ? esferaDeReposo(n) : paredDeReposo(n));

/**
 * Where bee `n` sleeps: clinging head up to her comb's face (domain/abeja-miembro.ts paredDePanal), her middle at the
 * height of the cells' mouths (they rise with the tilt).
 */
export const suenoEnPanal = (P: PanalPlan, n: number): PosaderoVertical =>
  paredDePanal({ x: P.x, y: P.y + (P.h * Math.tan(P.tilt)) / 2, z: P.z, grosor: PANAL.septo / 2 + P.h, paso: P.ancho }, n);

type P3 = { readonly x: number; readonly y: number; readonly z: number };
/**
 * Where a member bee flying from `at` to `to` heads now so as not to go through the comb: straight there if the way is
 * clear of its box grown by `m` (her half size); round one of that box's corners if not; off the comb first if she is on
 * it (asleep on its face); and, to land on its face, from straight out in front of that spot.
 */
export function rodeoPanal(P: PanalPlan, at: P3, to: P3, m: number): P3 {
  const B = P.caja;
  const G = { x0: B.x0 - m, x1: B.x1 + m, y0: B.y0 - m, y1: B.y1 + m, z0: B.z0 - m, z1: B.z1 + m };
  const inside = (q: P3) => q.x > G.x0 + 1e-3 && q.x < G.x1 - 1e-3 && q.z > G.z0 + 1e-3 && q.z < G.z1 - 1e-3 && q.y > G.y0 && q.y < G.y1;
  /** Straight out of the grown box from a point in it (by its nearest side, on the plan). */
  const outOf = (q: P3): P3 => {
    const sides = [
      { d: q.x - G.x0, p: { x: G.x0 - 0.01, y: q.y, z: q.z } },
      { d: G.x1 - q.x, p: { x: G.x1 + 0.01, y: q.y, z: q.z } },
      { d: q.z - G.z0, p: { x: q.x, y: q.y, z: G.z0 - 0.01 } },
      { d: G.z1 - q.z, p: { x: q.x, y: q.y, z: G.z1 + 0.01 } },
    ];
    return sides.reduce((a, b) => (b.d < a.d ? b : a)).p;
  };
  /** Does the segment a→b go through the grown box (slabs; touching it is clear)? */
  const through = (a: P3, b: P3): boolean => {
    let t0 = 0;
    let t1 = 1;
    for (const [lo, hi, pa, pb] of [[G.x0 + 1e-3, G.x1 - 1e-3, a.x, b.x], [G.y0, G.y1, a.y, b.y], [G.z0 + 1e-3, G.z1 - 1e-3, a.z, b.z]] as const) {
      const d = pb - pa;
      if (Math.abs(d) < 1e-9) {
        if (pa <= lo || pa >= hi) return false;
        continue;
      }
      let u0 = (lo - pa) / d;
      let u1 = (hi - pa) / d;
      if (u0 > u1) [u0, u1] = [u1, u0];
      t0 = Math.max(t0, u0);
      t1 = Math.min(t1, u1);
      if (t0 >= t1) return false;
    }
    return true;
  };
  let goal = to;
  if (inside(to)) {
    // Landing on the comb: from straight out in front of the spot.
    const front = outOf(to);
    if (Math.hypot(at.x - front.x, at.y - front.y, at.z - front.z) < 1 || (inside(at) && Math.hypot(at.x - to.x, at.z - to.z) <= m + 1)) return to;
    goal = front;
  }
  // On the comb (asleep on its face): off it first.
  if (inside(at)) return outOf(at);
  if (!through(at, goal)) return goal;
  const e = 0.01;
  const corners = [
    { x: G.x0 - e, z: G.z0 - e },
    { x: G.x1 + e, z: G.z0 - e },
    { x: G.x0 - e, z: G.z1 + e },
    { x: G.x1 + e, z: G.z1 + e },
  ].map((c) => ({ x: c.x, y: goal.y, z: c.z }));
  let best = goal;
  let cost = Infinity;
  for (const c of corners) {
    const near = Math.hypot(c.x - at.x, c.z - at.z);
    // The corner she is at (or within a step of it, D36: go there exactly, else she swings between two corners).
    if (near < 1e-6 || through(at, c)) continue;
    const k = near + Math.hypot(goal.x - c.x, goal.z - c.z) + (through(c, goal) ? 1e6 : 0);
    if (k < cost) {
      cost = k;
      best = c;
    }
  }
  return best;
}

const smooth = (f: number) => f * f * (3 - 2 * f);

/**
 * Her way out at `f` (0 just out of her cell's mouth … 1 at its end): her middle, world m, and her heading (rad, as a
 * yaw: atan2 of her motion's x and z). Out of the brood cell along its axis (south, tilted up), on away from the comb,
 * then round it, never nearer than half her length to its box (on the plan), getting lower all the way, to `fin`: the trunk she rests on (T38) or,
 * with none, her comb's south face beside the brood cell (where she sleeps).
 */
export function bajadaAbeja(p: Pick<PupaPlan, "panal" | "cell">, f: number, fin?: { readonly x: number; readonly y: number; readonly z: number }): { x: number; y: number; z: number; ang: number } {
  const P = p.panal;
  const at = (g: number) => (P ? wayAt({ panal: P, cell: p.cell }, Math.max(0, Math.min(1, g)), fin) : salidaDelAgujero(p.cell, Math.max(0, Math.min(1, g)), fin ?? poseEnPosadero(reposoDeAbeja(p.cell, 1))));
  const a = at(f);
  const e = 1e-3;
  const b = f < 1 - e ? at(f + e) : at(f - e);
  const s = f < 1 - e ? 1 : -1;
  return { ...a, ang: Math.atan2(s * (b.x - a.x), s * (b.z - a.z)) };
}
/**
 * Out of the black hole (D55): from just out of her cell's mouth (her middle 0,6 of her length past it, in the shadow's
 * edge) on along its axis, away from it, then round to her place on the wall, coming in to it square from the hall: a
 * cubic curve, ever farther from the black hole.
 */
function salidaDelAgujero(C: CeldaPlan, f: number, fin: { readonly x: number; readonly y: number; readonly z: number }): { x: number; y: number; z: number } {
  const L = C.beeLength;
  const e = C.eje ?? { x: 0, y: Math.sin(C.tilt), z: C.nz * Math.cos(C.tilt) };
  const out = C.h + 0.6 * L;
  const s = { x: C.x + e.x * out, y: C.y + e.y * out, z: C.z + e.z * out };
  const c = C.cuna ?? centroAgujero();
  const dx = fin.x - c.x;
  const dz = fin.z - c.z;
  const d = Math.hypot(dx, dz) || 1;
  const k1 = 2 * L;
  const k2 = 2 * L;
  const p1 = { x: s.x + e.x * k1, y: s.y + e.y * k1, z: s.z + e.z * k1 };
  // She comes in to her place from the side she clings on: from the hall to its wall (towards the wall), from outside to her cloud's flank (D64).
  const lado = C.cuna?.tipo === "esfera" ? 1 : -1;
  const p2 = { x: fin.x + lado * (dx / d) * k2, y: fin.y, z: fin.z + lado * (dz / d) * k2 };
  const u = 1 - f;
  const b0 = u * u * u;
  const b1 = 3 * u * u * f;
  const b2 = 3 * u * f * f;
  const b3 = f * f * f;
  return { x: b0 * s.x + b1 * p1.x + b2 * p2.x + b3 * fin.x, y: b0 * s.y + b1 * p1.y + b2 * p2.y + b3 * fin.y, z: b0 * s.z + b1 * p1.z + b2 * p2.z + b3 * fin.z };
}
function wayAt(p: { readonly panal: PanalPlan; readonly cell: CeldaPlan }, f: number, fin?: { readonly x: number; readonly y: number; readonly z: number }): { x: number; y: number; z: number } {
  const C = p.cell;
  const P = p.panal;
  const L = C.beeLength;
  const out = C.h + 0.6 * L;
  const s = { x: C.x, y: C.y + out * Math.tan(C.tilt), z: C.z + C.nz * out };
  const end = fin ?? suenoEnPanal(P, 1);
  // Round the comb: on the plan, angle and distance from its middle, kept out of its box grown by her half length (a
  // rectangle: its south side is where she starts, 0,6 of her length out of the mouths).
  const m = 0.6 * L;
  const ax = (P.caja.x1 - P.caja.x0) / 2 + m;
  const az = (P.caja.z1 - P.caja.z0) / 2 + m;
  const th0 = Math.atan2(s.z - P.z, s.x - P.x);
  let d = Math.atan2(end.z - P.z, end.x - P.x) - th0;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  const r0 = Math.hypot(s.x - P.x, s.z - P.z);
  const r1 = Math.hypot(end.x - P.x, end.z - P.z);
  const k = smooth(f);
  // Round first (her bearing settles by 0,85), then straight out to her trunk's face, towards the middle.
  const th = th0 + d * smooth(Math.min(1, f / 0.85));
  const c = Math.cos(th);
  const n = Math.sin(th);
  const rect = Math.min(Math.abs(c) > 1e-9 ? ax / Math.abs(c) : Infinity, Math.abs(n) > 1e-9 ? az / Math.abs(n) : Infinity);
  // Out of the cell she first flies on straight away from the comb (south), then turns round it.
  const away = 0.4 * L * Math.sin(Math.PI * Math.min(1, f / 0.3));
  const rr = Math.max(r0 + (r1 - r0) * k * k, rect) + away;
  let x = P.x + c * rr;
  let z = P.z + n * rr;
  // Its end may be on the comb itself (her face, with no trunk): the last stretch straight in to it.
  const land = smooth(Math.max(0, (f - 0.8) / 0.2));
  const atEnd = { x: P.x + Math.cos(th0 + d) * Math.max(r1, rect), z: P.z + Math.sin(th0 + d) * Math.max(r1, rect) };
  x += (end.x - atEnd.x) * land;
  z += (end.z - atEnd.z) * land;
  return { x, y: s.y + (end.y - s.y) * f, z };
}

/** The perch at the hollow's middle in the room `obstacles` leave it, and the cell over it. */
export function pupaPlan(obstacles: readonly Box[], escena: EscenaPisos = "nave"): PupaPlan {
  const R = PUPA_RULES;
  const panal = PANAL.activo ? panalPlan() : undefined;
  const cell = panal ? celdaDePanal(panal) : celdaPlan(escena);
  // D64, D120: in sanctuary 3 her middle is her sphere's, her «level» its bottom.
  if (!panal && escena === "nubes") {
    const g = R.stance * cell.beeLength;
    const gallery = { x0: NUBE_ABEJA.x - g, x1: NUBE_ABEJA.x + g, z0: NUBE_ABEJA.z - g, z1: NUBE_ABEJA.z + g };
    return { x: NUBE_ABEJA.x, z: NUBE_ABEJA.z, gallery, galleryY: centroNube().y - esferaAbeja(cell.beeLength).r, island: grow(gallery, R.island), cell };
  }
  const x = HOLLOW.x;
  const z = HOLLOW.z;
  const free = Math.min(INNER_HALF, ...obstacles.map((o) => dist(o, x, z)));
  // The perch: a tarima over the island's ground (at the lake's level, as the trees' decks), as wide as her stance.
  const galleryY = GIANT.deckY + TARIMA.rise;
  const g = Math.min(free - R.clear, R.stance * cell.beeLength);
  const gallery = { x0: x - g, x1: x + g, z0: z - g, z1: z + g };
  return { x, z, gallery, galleryY, island: grow(gallery, R.island), cell, ...(panal ? { panal } : {}) };
}

/** The perch as its area tells it (the scene reads it from the layout: data/layout.ts areas), and the cell. */
export function pupaOfArea(a: Pick<AreaDef, "centre" | "half" | "floorY">): PupaPlan {
  const g = a.half.x;
  const gallery = { x0: a.centre.x - g, x1: a.centre.x + g, z0: a.centre.z - g, z1: a.centre.z + g };
  // D64: her area at her cloud is sanctuary 3's.
  const escena: EscenaPisos = Math.hypot(a.centre.x - NUBE_ABEJA.x, a.centre.z - NUBE_ABEJA.z) < 1 ? "nubes" : "nave";
  return { x: a.centre.x, z: a.centre.z, gallery, galleryY: a.floorY ?? GIANT.deckY + TARIMA.rise, island: grow(gallery, PUPA_RULES.island), cell: celdaPlan(escena), ...(PANAL.activo ? { panal: panalPlan() } : {}) };
}

/**
 * Builds the comb into the hollow (data/montana.ts calls it once the campus and the gates stand, before the carpets'
 * flights): the comb as a solid (one flying stops at it; the carpets go round it), its area in the Map and its lookout,
 * at the south tunnel's edge facing it (D34: no perch nor deck under it).
 */
export function buildPupa(b: HollowBuilder, lookout: { readonly x: number; readonly y: number; readonly z: number; readonly from: string }, escena: EscenaPisos = "nave"): PupaPlan {
  const p = pupaPlan(hollowObstacles(b), escena);
  // D64 (T65): the giant insects are the air's: the bee lives in sanctuary 3, born of her cloud; in the ship (sanctuary 2) nothing of her.
  if (!p.panal && escena === "nave") return p;
  // The comb, floating (drawn by the scene: adapters/three/s3-bee-pupa.ts); none since D55.
  const solid = pupaSolid(p);
  if (solid) b.block("oculto", solid);
  b.point(PUPA_POINT, lookout.x, lookout.y, lookout.z);
  b.link(lookout.from, PUPA_POINT);
  const c = p.cell;
  const P = p.panal;
  const etapas = "huevo, larva, prepupa, pupa y adulta";
  if (!P && escena === "nubes") {
    const E = esferaAbeja(c.beeLength);
    b.area({
      id: PUPA_AREA,
      island: "entrenamiento",
      label: "La abeja: nace en su esfera",
      desc: `En el reino de las nubes, junto a la cima de Ciencias, su esfera: una bola de bruma blanquecina y translúcida de ${Math.round(2 * E.r)} m de ancho. Dentro, en su celda de cera translúcida, se ve crecer a una obrera gigante de abeja asiática (Apis cerana, ~${Math.round(c.beeLength)} m) por sus etapas reales (${etapas}); al nacer sale de la celda, atraviesa la bruma y se agarra a la esfera por fuera, cabeza arriba, donde reposa y duerme (D120; los insectos gigantes son del aire, D64)`,
      reality: "ficcion",
      centre: { x: p.x, y: E.y, z: p.z },
      half: { x: Math.max(E.r, p.gallery.x1 - p.x), y: E.r, z: Math.max(E.r, p.gallery.z1 - p.z) },
      point: PUPA_POINT,
      floorY: p.galleryY,
    });
    return p;
  }
  b.area({
    id: PUPA_AREA,
    island: "entrenamiento",
    label: P ? "La abeja: su panal" : "La abeja: nace del agujero negro",
    desc: P
      ? `Flotando en el centro de la nave, a ${Math.round(c.midY - GIANT.deckY)} m sobre el lago, el panal de cera semitransparente de la abeja gigante (${P.celdas.length} celdas hexagonales de ${Math.round(P.ancho)} m en sus dos caras, con polen y miel operculada), con la cara hacia las compuertas: en el centro de esa cara, su celda de cría, donde nace una obrera de abeja asiática (Apis cerana) por sus etapas reales: ${etapas}; al nacer roe el opérculo, sale volando, rodea el panal y va a agarrarse al tronco de un árbol colosal. Se ve entero desde el borde del túnel de cada compuerta`
      : `En el centro de la nave, Sagitario A*, el agujero negro (su sombra, ${Math.round(2 * AGUJERO_NEGRO_TALLA.sombra)} m de ancho): dentro, sin que se vea, se desarrolla una obrera gigante de abeja asiática (Apis cerana, ~${Math.round(c.beeLength)} m) por sus etapas reales (${etapas}); al nacer sale volando del agujero negro hacia las compuertas y va a agarrarse a la pared de la nave sobre el lago, donde reposa y duerme`,
    reality: "ficcion",
    centre: { x: p.x, y: P ? c.midY : NAVE.waistY, z: p.z },
    half: { x: p.gallery.x1 - p.x, y: 2, z: p.gallery.z1 - p.z },
    point: PUPA_POINT,
    floorY: p.galleryY,
  });
  return p;
}

/** The comb as a solid: its box (nothing over it); none without it (D55). */
export const pupaSolid = (p: Pick<PupaPlan, "panal">): Solid | undefined => p.panal?.caja;

/**
 * D145 (T111): her womb, for the rule of the wombs (fauna/domain/vientre.ts): the whitish sphere of the kingdom (with her
 * brood cell in it) holds her while she is prenatal, the egg, the larva, the prepupa and the pupa (k < 1); she is BORN
 * when the adult emerges: the hatching of the egg (day 3) is not a birth for her, for the larva never leaves its cell —
 * the nurses feed it there and wax it in on day 8, it spins its cocoon and pupates in it — and beekeepers say a bee is
 * «born» («nace») when she gnaws through the cap on day 19–21. Then she leaves at once, through the mist, to her place
 * on the sphere's outside, at her adult size (she grows no more).
 */
export const VIENTRE_ABEJA: VientreEmblema = {
  santuario: 3,
  emblema: "la abeja",
  vientre: "la esfera del reino",
  nacer: "la emergencia de la adulta (día 19): roe el opérculo y sale de su celda; la larva no sale nunca de ella (la alimentan dentro y la tapan con cera el día 8)",
  fin: BEE_LIFE.landed + 0.05,
  en: (k) => {
    if (k >= BEE_LIFE.landed) return { prenatal: false, lugar: "ninguno", largo: 0 };
    if (k >= 1) return { prenatal: false, lugar: "saliendo", largo: LARGO_ABEJA };
    const b = beeAt(k);
    const parte = b.egg > 0.5 ? BEE_EGG.length : b.bee > 0 ? b.bee : b.larva;
    return { prenatal: true, lugar: "vientre", largo: parte * LARGO_ABEJA };
  },
};
