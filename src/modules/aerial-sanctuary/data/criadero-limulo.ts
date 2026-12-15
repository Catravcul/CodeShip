import type { HollowPlan } from "./montana";
import { AGUJERO_NEGRO as AGUJERO_NEGRO_CG, libreDelSistemaSolar } from "./centro-galactico";
import { COMPUERTAS_S2, compuerta, dondeCompuerta } from "./compuertas";
import { ESFERA } from "./esfera";
import { ENTRADA_S2, PASO_ARRIBA } from "./fondo-marino";
import { CABE_CUNA, CRIANZA_LIMULO, adultoLimulo, etapasEnCriadero } from "../domain/limulo";
import { NAVE_KRAKEN } from "../domain/kraken";
import { caminoLibre, largoCamino } from "../domain/camino-libre";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";

/**
 * THE HORSESHOE CRAB'S NURSERY IN THE SHIP (T111, D145; nuestro; apart from data/emblema-s2.ts, which data/montana.ts
 * imports while it loads): once born it leaves the black hole and grows outside it, on the ship's lower wall (the young of the real one live on the bottom of shallow water by their beach): the place on that wall,
 * between the polar angles of `CRIADERO` from the lower pole, with the widest free ball round it — clear of the floors'
 * bubbles, the trunks of the building-trees, the black hole with its disc, the Sun and the planets on their rounds and
 * the gates — up to what the adult needs. Its middle, its «up» (towards the ship's middle), its free radius and the
 * stages that fit. Worked out from the layout (ESFERA, the trees, the gates: they change with the ship, T110).
 */
export const CRIADERO = { polarMin: 30, polarMax: 75, paso: 2.5, margen: 25, tronco: 35, compuerta: 120, source: "nuestro (T111)" } as const;
export interface CriaderoLimulo {
  readonly c: { readonly x: number; readonly y: number; readonly z: number };
  readonly arriba: { readonly x: number; readonly y: number; readonly z: number };
  /** Where its feet are: the wall's point under its middle. */
  readonly suelo: { readonly x: number; readonly y: number; readonly z: number };
  readonly r: number;
  /** Its heading round the wall (rad, from +x towards +z), along the wall's tangent. */
  readonly az: number;
  readonly polar: number;
}
export function criaderoLimulo(L: { readonly hollow: Pick<HollowPlan, "obstaculos" | "trees"> }): CriaderoLimulo {
  const E = ESFERA;
  const C = E.centre;
  const objetivo = adultoLimulo() / 2 / CABE_CUNA + 1;
  const puertas = COMPUERTAS_S2.map((g) => dondeCompuerta({ ...C, r: E.r }, g));
  const BH = AGUJERO_NEGRO_CG;
  let mejor: CriaderoLimulo | undefined;
  for (let th = CRIADERO.polarMin; th <= CRIADERO.polarMax + 1e-9; th += CRIADERO.paso)
    for (let az = 0; az < 360; az += CRIADERO.paso) {
      const t = (th * Math.PI) / 180;
      const f = (az * Math.PI) / 180;
      // Its direction from the middle (polar from the LOWER pole), the wall point and its middle a little off the wall.
      const d = { x: Math.sin(t) * Math.cos(f), y: -Math.cos(t), z: Math.sin(t) * Math.sin(f) };
      const libre = (r: number): boolean => {
        const k = E.r - Math.max(3, 0.25 * r);
        const p = { x: C.x + d.x * k, y: C.y + d.y * k, z: C.z + d.z * k };
        if (Math.hypot(p.x - BH.centro.x, p.y - BH.centro.y, p.z - BH.centro.z) < BH.alcance + r + CRIADERO.margen) return false;
        for (const o of L.hollow.obstaculos) if (Math.hypot(p.x - o.c.x, p.y - o.c.y, p.z - o.c.z) < o.r + r + CRIADERO.margen) return false;
        for (const tr of L.hollow.trees) if (Math.hypot(p.x - tr.x, p.z - tr.z) < CRIADERO.tronco + r + CRIADERO.margen) return false;
        for (const g of puertas) if (Math.hypot(p.x - g.x, p.y - g.y, p.z - g.z) < CRIADERO.compuerta + r) return false;
        // D8 (T131): with the spheres where they stand at the turn's start.
        return libreDelSistemaSolar(p, r + CRIADERO.margen, 0);
      };
      if (!libre(1)) continue;
      // The widest free ball here (to the adult's), by halving.
      let lo = 1;
      let hi = objetivo;
      if (libre(hi)) lo = hi;
      else for (let n = 0; n < 18; n++) { const m = (lo + hi) / 2; if (libre(m)) lo = m; else hi = m; }
      if (!mejor || lo > mejor.r + 1e-6) {
        const k = E.r - Math.max(3, 0.25 * lo);
        mejor = { c: { x: C.x + d.x * k, y: C.y + d.y * k, z: C.z + d.z * k }, suelo: { x: C.x + d.x * E.r, y: C.y + d.y * E.r, z: C.z + d.z * E.r }, arriba: { x: -d.x, y: -d.y, z: -d.z }, r: lo, az: f + Math.PI / 2, polar: th };
      }
    }
  return mejor ?? { c: { x: C.x, y: C.y - E.r + 3, z: C.z }, suelo: { x: C.x, y: C.y - E.r, z: C.z }, arriba: { x: 0, y: 1, z: 0 }, r: 0, az: 0, polar: 0 };
}
/** The stages it lives in its nursery (none with `CRIANZA_LIMULO.donde` «fondo»). */
export const etapasDelCriadero = (c: Pick<CriaderoLimulo, "r">) => (CRIANZA_LIMULO.donde === "nave" ? etapasEnCriadero(c.r) : []);

/**
 * T120 (D158): ITS WAY OUT, SEEN (Berón saw it rise off the wall and vanish: with its 466 m it would go through floors and
 * planets). Grown, it leaves its nursery by a FREE WAY worked out from what is in the ship (domain/camino-libre.ts): off
 * the wall, clear of the floors' bubbles, the black hole, the trunks, the Sun and the planets, by `r` m all round (its
 * half width and a margin: it swims along the way, its length behind it), up into the kraken's free cylinder round the
 * axis (data/emblema-s2: the kraken is never under `NAVE_KRAKEN.suelo` nor nearer the axis than `NAVE_KRAKEN.eje`, so
 * the way is free of it wherever it crawls) and up the axis to the top hatch (made for it, T110) and into its shaft.
 * Nuestro. Checked in emblema-s2.test.ts.
 */
export const SALIDA_LIMULO = { margen: 20, paso: 80, source: "nuestro (T120)" } as const;
export interface SalidaLimulo {
  /** Its way, from its nursery's floor to inside the hatch's shaft. */
  readonly camino: readonly { readonly x: number; readonly y: number; readonly z: number }[];
  /** What it keeps free all round, m. */
  readonly r: number;
  /** How far up the way the shaft starts (its last stretch, past the wall), 0–1. */
  readonly pozo: number;
}
const MEMO_SALIDA = new WeakMap<object, SalidaLimulo>();
/** Is `p` free for a crab of `r` m round it in the ship (not counting the hatch's shaft)? */
export function libreParaLimulo(L: { readonly hollow: Pick<HollowPlan, "obstaculos" | "trees"> }, p: { readonly x: number; readonly y: number; readonly z: number }, r: number): boolean {
  const C = ESFERA.centre;
  if (Math.hypot(p.x - C.x, p.y - C.y, p.z - C.z) > ESFERA.r - r) return false;
  const BH = AGUJERO_NEGRO_CG;
  if (Math.hypot(p.x - BH.centro.x, p.y - BH.centro.y, p.z - BH.centro.z) < BH.alcance + r) return false;
  for (const o of L.hollow.obstaculos) if (Math.hypot(p.x - o.c.x, p.y - o.c.y, p.z - o.c.z) < o.r + r) return false;
  for (const t of L.hollow.trees) if (Math.hypot(p.x - t.x, p.z - t.z) < CRIADERO.tronco + r) return false;
  if (p.y - C.y > NAVE_KRAKEN.suelo - r && Math.hypot(p.x - C.x, p.z - C.z) > NAVE_KRAKEN.eje - r) return false;
  return libreDelSistemaSolar(p, r, 0);
}
export function salidaLimulo(L: { readonly hollow: Pick<HollowPlan, "obstaculos" | "trees"> }, cr: CriaderoLimulo = criaderoLimulo(L)): SalidaLimulo {
  const hit = MEMO_SALIDA.get(L);
  if (hit) return hit;
  const E = ESFERA;
  const C = E.centre;
  const largoSale = etapasDelCriadero(cr).at(-1)?.real ?? 0;
  const r = (PASO_ARRIBA.anchoParte * largoSale * ESCALA_EMBLEMA) / 2 + SALIDA_LIMULO.margen;
  const up = cr.arriba;
  const desde = { x: cr.suelo.x + up.x * 3, y: cr.suelo.y + up.y * 3, z: cr.suelo.z + up.z * 3 };
  const fuera = { x: cr.suelo.x + up.x * (r + 10), y: cr.suelo.y + up.y * (r + 10), z: cr.suelo.z + up.z * (r + 10) };
  const g = compuerta("compuerta-arriba")!;
  const boca = dondeCompuerta({ ...C, r: E.r }, g, r + 10);
  const pozo = dondeCompuerta({ ...C, r: E.r }, g, -ENTRADA_S2.pozoR - largoSale * ESCALA_EMBLEMA);
  const medio = caminoLibre(fuera, boca, (p) => libreParaLimulo(L, p, r), { paso: SALIDA_LIMULO.paso, centro: C, alcance: E.r }) ?? [fuera, { x: C.x, y: C.y + NAVE_KRAKEN.suelo - r, z: C.z }, boca];
  const camino = [desde, ...medio, { x: pozo.x, y: pozo.y, z: pozo.z }];
  const total = largoCamino(camino);
  const out: SalidaLimulo = { camino, r, pozo: total > 0 ? (total - largoCamino(camino.slice(-2))) / total : 1 };
  MEMO_SALIDA.set(L, out);
  return out;
}
