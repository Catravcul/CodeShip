import { PLANO_RESIDENCIAS } from "../data/residencias-plano";
import { SITIO_CONVIVENCIA } from "../data/salas-sitio-convivencia";
import { SITIO_RESIDENCIAS } from "../data/salas-sitio-residencias";
import { SITIO_SAB006 } from "../data/salas-sitio-sab006";
import { SALAS_SAB002 } from "../data/sab002-salas";
import { SALAS_INTERIORES } from "./salas-interiores";

/**
 * LAS SALAS EN SU SITIO DEL EDIFICIO, con el interior «unido» al exterior (settings.interioresUnidos; Berón 2026-12-27:
 * «al retirarla con la setting podré navegar por el edificio completo»): los muebles de cada sala sobre su propia terraza o
 * dentro de su cúpula, por donde se llega andando por los puentes y las escaleras. Los coloca
 * tools/blender/salas_en_sitio.py con la regla de separación (docs/design/reglas.md §2.15): pegados, o con 2 m para pasar.
 *
 * Plano del edificio: metros de Blender, bx al este, by al norte. Puro.
 */
export interface SalaEnSitio {
  /** The room (salas-interiores.ts). */
  readonly id: string;
  /** Its furniture's model, under public/modelos/, without «.glb.gz»; none, the building's own model has it there. */
  readonly glb?: string;
  /** The deck or dome it is on. */
  readonly piso: string;
  /** Its middle and its floor in the building's plan, and its turn (radians, from the east to the north). */
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly giro: number;
  /** Its reach, and the cells (0.2 m, a square of side 2r) where something stands between knee and head, as bits (base64). */
  readonly r: number;
  readonly ocupado: string;
}
export const CELDA_SITIO = 0.2;

/** The domes that share a room's model: the first one brings its cells. */
const conCeldas = (l: readonly SalaEnSitio[]): readonly SalaEnSitio[] => l.map((s) => (s.ocupado ? s : { ...s, ocupado: l.find((q) => q.glb === s.glb)!.ocupado }));

/** The rooms of each building, by its site's id. The training centre (SAB-001) has its things out on its decks already. */
export const SALAS_EN_SITIO: Readonly<Record<string, readonly SalaEnSitio[]>> = {
  // Its plan already has their furniture: it was read off the whole model.
  "SAB-002": SALAS_SAB002.map((s) => ({ id: `sab-002:${s.id}`, glb: `sab-002-${s.id}-sitio`, piso: s.id, x: s.bx, y: s.by, z: s.z, giro: 0, r: s.r, ocupado: "" })),
  // The glass rooms cut from its model are its own floors: the same model, where it was cut from.
  "SAB-003": SALAS_INTERIORES.flatMap((s) => {
    const o = s.origen;
    if (s.edificio !== "Matriz Fundacional" || !o || s.forma.tipo !== "redonda") return [];
    // (the hanging pods' halls are drawn wider apart: here, the pod's own inside; its plan has their furniture already)
    return [{ id: s.id, glb: o.ancha ? `${s.glb}-sitio` : s.glb, piso: s.id.slice(7), x: o.bx, y: o.by, z: o.z, giro: 0, r: s.forma.r / (o.ancha ?? 1), ocupado: "" }];
  }),
  // Its greenhouse is one of the building's own, planted already.
  "SAB-004": [...conCeldas(SITIO_RESIDENCIAS), ...PLANO_RESIDENCIAS.pisos.filter((p) => p.id === "inv-A01").map((p) => ({ id: "residencias:huerto", piso: p.id, x: p.bx, y: p.by, z: p.z, giro: 0, r: p.r, ocupado: "" }))],
  "SAB-005": SITIO_CONVIVENCIA,
  "SAB-006": SITIO_SAB006,
};

const bits = new Map<string, Uint8Array>();
/** Whether a room's furniture stands at a point of the building's plan, her feet at `pies`. */
export function muebleEn(salas: readonly SalaEnSitio[], bx: number, by: number, pies: number): boolean {
  for (const s of salas) {
    if (!s.ocupado) continue;
    const dx = bx - s.x;
    const dy = by - s.y;
    if (pies < s.z - 0.9 || pies > s.z + 1.5 || Math.hypot(dx, dy) > s.r) continue;
    const c = Math.cos(s.giro);
    const n = Math.sin(s.giro);
    const u = dx * c + dy * n;
    const v = dy * c - dx * n;
    let b = bits.get(s.ocupado);
    if (!b) bits.set(s.ocupado, (b = Uint8Array.from(atob(s.ocupado), (q) => q.charCodeAt(0))));
    const lado = Math.ceil((2 * s.r) / CELDA_SITIO);
    const k = Math.floor((v + s.r) / CELDA_SITIO) * lado + Math.floor((u + s.r) / CELDA_SITIO);
    if ((b[k >> 3]! >> (7 - (k & 7))) & 1) return true;
  }
  return false;
}
