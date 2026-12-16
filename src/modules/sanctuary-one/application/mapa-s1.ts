import type { Hecho, Ligado, TareaLigada } from "@modules/tasks/application/ligado";
import type { S1Layout } from "../data/layout";
import type { Mission } from "../data/misiones";
import type { PasoInicio } from "../data/iniciacion";
import type { Place } from "../data/jornada";
import { LOBES, capOf } from "../data/site";
import { TRUNK_HALF } from "../data/paso";
import { model } from "../data/catalog";
import { chipInteres, type ChipInteres } from "@modules/aerial-sanctuary/domain/area-category";
import type { PlanoCosa, PlanoHuella } from "@modules/tasks/application/plano";
import type { LugarInicio } from "@modules/levels/domain/level";
import { AREA2_S1 } from "../data/segunda-area";

/**
 * EL MAPA Y LAS TAREAS DEL 1, SACADOS DE SU PLANO (T113, D141): la escena (src/sanctuary-one.ts) y la prueba
 * `tasks/application/ligado.test.ts` usan estas mismas funciones, así que lo que se añade al plano entra solo en el
 * Mapa, y lo que no casa (una misión o un paso de la iniciación que ya no encuentra su máquina) hace fallar la prueba.
 */

type Area = S1Layout["areas"][number];
type Cosa = S1Layout["instances"][number];

/** Las áreas del Mapa del 1: todas menos los troncos, las puntas de los frutales y el paisaje (no son destinos: T108). */
export const areasDelMapaS1 = (L: Pick<S1Layout, "areas">): Area[] => L.areas.filter((a) => !a.id.endsWith(":tronco") && !a.id.includes(":punta-") && a.id !== "paisaje");

/**
 * H2 (Berón 2026-12-15 06:48): LOS LUGARES DE INTERÉS del Mapa del 1, los que lista y adonde lleva «Ir» (como
 * `destinosTeletransporte` en el 2 y el 3): cada piso y la cima, los casquetes, el mar y el globo de agua; fuera, además
 * de los troncos, las bases del tronco (`base:*`) y los anillos de los pisos (pasillos alrededor de un piso: se llega a
 * ellos desde su piso). La prueba de ligado sigue mirando el Mapa entero (`areasDelMapaS1`). H1: todos con teletransporte.
 */
export const destinosS1 = (L: Pick<S1Layout, "areas">): Area[] => areasDelMapaS1(L).filter((a) => !a.id.startsWith("base:") && !a.id.endsWith(":anillo"));

/** H2: el chip de un lugar del 1, los mismos que en el 2 y el 3 (`chipInteres`, por su nombre). */
export const chipS1 = (a: Pick<Area, "label">): ChipInteres => chipInteres(a.label);

/** El nombre de un área en el Mapa: con su edificio, si no lo dice ya. */
export const etiquetaS1 = (a: Pick<Area, "label" | "building">): string => (a.building && !a.label.includes(a.building) ? `${a.label} (${a.building})` : a.label);

/** K7: los sitios de la segunda área del 1 llevan este prefijo en el Mapa («Ir» la carga). */
export const AREA2_PREFIJO = "area2:";

/** Un sitio de la segunda área en el Mapa: su id y su nombre (con el chip del área). */
export const lugarArea2 = (q: { readonly id: string; readonly nombre: string }): { id: string; label: string } => ({ id: `${AREA2_PREFIJO}${q.id}`, label: `${q.nombre} (${AREA2_S1.chip})` });

/**
 * Los lugares del 1 para entrar desde el mapa del mundo (Berón 2026-12-16): los mismos del Mapa de la escena
 * (`destinosS1` y los de la segunda área), con su chip.
 */
export function lugaresInicioS1(L: Pick<S1Layout, "areas">): LugarInicio[] {
  return [
    ...destinosS1(L).map((a) => ({ id: a.id, label: etiquetaS1(a), desc: a.desc, category: chipS1(a) })),
    ...AREA2_S1.sitios().map((q) => ({ ...lugarArea2(q), desc: q.desc, category: AREA2_S1.chip })),
  ];
}

/** Dónde deja «Ir» en un área (A2): tras su puerta en un piso o un anillo; si no tiene, su punto (el centro de un casquete, el agua). */
export function llegadaS1(a: Area): Place {
  if (a.entry) return { area: a.id, x: a.entry.x, y: a.y, z: a.entry.z, yaw: a.entry.yaw, pose: "stand" };
  return { area: a.id, x: a.x, y: a.y, z: a.z, yaw: 0, pose: "stand" };
}

type Caja = { readonly centre: { readonly x: number; readonly y: number; readonly z: number }; readonly half: { readonly x: number; readonly y: number; readonly z: number } };

/** La caja de un área en el Mapa: la losa de un piso, la U de un anillo, el disco de un casquete; si no, 20 m alrededor. */
export function cajaDeArea(L: Pick<S1Layout, "towers">, a: Area): Caja {
  for (const t of L.towers) {
    const f = t.floors.find((q) => Math.abs(q.y - a.y) < 0.01 && a.x >= q.rect.x0 && a.x <= q.rect.x1 && a.z >= q.rect.z0 && a.z <= q.rect.z1);
    if (f) return { centre: { x: a.x, y: a.y, z: a.z }, half: { x: (f.rect.x1 - f.rect.x0) / 2, y: 2, z: (f.rect.z1 - f.rect.z0) / 2 } };
    const r = t.rings.find((q) => Math.abs(q.y - a.y) < 0.01);
    if (r && a.id.endsWith(":anillo")) {
      const x0 = Math.min(...r.rects.map((q) => q.x0)), x1 = Math.max(...r.rects.map((q) => q.x1)), z0 = Math.min(...r.rects.map((q) => q.z0)), z1 = Math.max(...r.rects.map((q) => q.z1));
      return { centre: { x: (x0 + x1) / 2, y: a.y, z: (z0 + z1) / 2 }, half: { x: (x1 - x0) / 2, y: 1, z: (z1 - z0) / 2 } };
    }
  }
  const cap = a.id.split(":")[1];
  const lobes = LOBES.filter((l) => l.r > 0 && capOf(l) === cap);
  if (lobes.length) {
    const x0 = Math.min(...lobes.map((l) => l.x - l.r)), x1 = Math.max(...lobes.map((l) => l.x + l.r)), z0 = Math.min(...lobes.map((l) => l.z - l.r)), z1 = Math.max(...lobes.map((l) => l.z + l.r));
    return { centre: { x: (x0 + x1) / 2, y: 0, z: (z0 + z1) / 2 }, half: { x: (x1 - x0) / 2, y: 0.5, z: (z1 - z0) / 2 } };
  }
  return { centre: { x: a.x, y: a.y, z: a.z }, half: { x: 20, y: 0.5, z: 20 } };
}

export interface DatosPlanoS1 {
  readonly huella: PlanoHuella;
  readonly cosas: readonly PlanoCosa[];
}

/** El ancho del tronco en el plano, m (nuestro, como en el 2 y el 3; el de la cima, el suyo: `trunkHalf`, K3). */
const TRONCO_M = 2 * TRUNK_HALF;
/** El grosor de la franja del tronco en el borde del piso, m (nuestro, para que se vea en 64 px). */
const FRANJA_M = 2.5;

/**
 * El tronco del que nace un piso (fuera de su losa, junto a una cara): una franja en esa cara, del ancho del tronco
 * recortado a la losa. Nada si el tronco no toca la losa (la cima, un piso lejos).
 */
function troncoEnBorde(t: { readonly x: number; readonly z: number; readonly trunkHalf?: number }, h: PlanoHuella): PlanoCosa[] {
  const r = t.trunkHalf ?? TRONCO_M / 2;
  const x0 = Math.max(h.x0, t.x - r), x1 = Math.min(h.x1, t.x + r), z0 = Math.max(h.z0, t.z - r), z1 = Math.min(h.z1, t.z + r);
  const dx = t.x < h.x0 ? h.x0 - (t.x + r) : t.x > h.x1 ? t.x - r - h.x1 : 0;
  const dz = t.z < h.z0 ? h.z0 - (t.z + r) : t.z > h.z1 ? t.z - r - h.z1 : 0;
  if (dx > FRANJA_M || dz > FRANJA_M) return [];
  if (dx > 0 && z1 > z0) return [{ x: t.x < h.x0 ? h.x0 + FRANJA_M / 2 : h.x1 - FRANJA_M / 2, z: (z0 + z1) / 2, w: FRANJA_M, d: z1 - z0, tipo: "columna" }];
  if (dz > 0 && x1 > x0) return [{ x: (x0 + x1) / 2, z: t.z < h.z0 ? h.z0 + FRANJA_M / 2 : h.z1 - FRANJA_M / 2, w: x1 - x0, d: FRANJA_M, tipo: "columna" }];
  return x1 > x0 && z1 > z0 ? [{ x: (x0 + x1) / 2, z: (z0 + z1) / 2, w: x1 - x0, d: z1 - z0, tipo: "columna" }] : [];
}

/**
 * A6 / H7 (Berón 2026-12-15: «que el mapa muestre planos de los lugares»): EL PLANO de cada lugar del Mapa del 1, de lo
 * mismo que construye la escena (docs/design/areas.md §H7): la huella de un piso (su losa), de un casquete (sus
 * lóbulos, redonda), de la cima (sus suelos) o del globo (su agua, redonda); sus muebles, cada uno a su tamaño en planta
 * (`model(id).size`, girado y a su escala), y el tronco del que nace un piso. Lo que no tiene nada dentro (un casquete
 * vacío) sale con el plano genérico de su categoría (plano.ts).
 */
export function planosS1(L: Pick<S1Layout, "areas" | "towers" | "instances" | "world">): ReadonlyMap<string, DatosPlanoS1> {
  const porArea = new Map<string, PlanoCosa[]>();
  for (const it of L.instances) {
    const m = model(it.model);
    const s = (it.scale ?? 1) * (it.plan ?? 1);
    const c = Math.abs(Math.cos(it.rot)), n = Math.abs(Math.sin(it.rot));
    const w = (c * m.size.x + n * m.size.z) * s, d = (n * m.size.x + c * m.size.z) * s;
    (porArea.get(it.area) ?? porArea.set(it.area, []).get(it.area)!).push({ x: it.x, z: it.z, w, d, tipo: "mueble" });
  }
  const caja = (r: readonly { x0: number; x1: number; z0: number; z1: number }[]) => ({ x0: Math.min(...r.map((q) => q.x0)), x1: Math.max(...r.map((q) => q.x1)), z0: Math.min(...r.map((q) => q.z0)), z1: Math.max(...r.map((q) => q.z1)) });
  const out = new Map<string, DatosPlanoS1>();
  for (const a of destinosS1(L)) {
    const cosas = porArea.get(a.id) ?? [];
    const suelos = L.world.floors.filter((f) => f.area === a.id);
    const aguas = L.world.waters.filter((w) => w.area === a.id);
    const b = cajaDeArea(L, a);
    const tower = L.towers.find((t) => a.id.startsWith(`${t.id}:`));
    let huella: PlanoHuella = { x0: b.centre.x - b.half.x, x1: b.centre.x + b.half.x, z0: b.centre.z - b.half.z, z1: b.centre.z + b.half.z };
    const extra: PlanoCosa[] = [];
    if (a.id.startsWith("hielo:")) huella = { ...huella, redonda: true };
    else if (!tower || a.id.endsWith(":cima")) {
      if (suelos.length) huella = caja(suelos);
      else if (aguas.length) {
        huella = { ...caja(aguas), redonda: true };
        extra.push({ x: (huella.x0 + huella.x1) / 2, z: (huella.z0 + huella.z1) / 2, w: (huella.x1 - huella.x0) * 0.9, d: (huella.z1 - huella.z0) * 0.9, tipo: "agua", redonda: true });
      } else if (cosas.length) huella = caja(cosas.map((q) => ({ x0: q.x - q.w / 2, x1: q.x + q.w / 2, z0: q.z - q.d / 2, z1: q.z + q.d / 2 })));
    }
    out.set(a.id, { huella, cosas: [...(tower ? troncoEnBorde(tower, huella) : []), ...extra, ...cosas] });
  }
  return out;
}

/** Dónde se hace una misión de la jornada: la primera copia de su máquina en su piso (o su anillo). */
export function sitioDeMision(L: Pick<S1Layout, "areas" | "instances">, ms: Pick<Mission, "model" | "floor">): { it: Cosa; i: number; area: Area } | undefined {
  const byId = new Map(L.areas.map((a) => [a.id, a]));
  const i = L.instances.findIndex((q) => q.model === ms.model && (byId.get(q.area)?.furnish === ms.floor || q.area === ms.floor));
  const it = L.instances[i];
  const area = it && byId.get(it.area);
  return it && area ? { it, i, area } : undefined;
}

/** Dónde se hace un paso de la iniciación: la primera cosa de su modelo en el piso de su plano. */
export function sitioDeIniciacion(L: Pick<S1Layout, "areas" | "instances">, q: Pick<PasoInicio, "furnish" | "model">): { area: Area; it: Cosa } | undefined {
  const area = L.areas.find((a) => a.furnish === q.furnish);
  const it = area && L.instances.find((x) => x.area === area.id && x.model === q.model);
  return area && it ? { area, it } : undefined;
}

/**
 * El 1 entero para la prueba de ligado: lo que su escena construye (cada suelo y agua con su área, y cada cosa con reto:
 * `conReto`), su Mapa y sus Tareas (Misiones: la iniciación; Jornada: las misiones del día).
 */
export function ligadoS1(L: S1Layout, pasos: readonly PasoInicio[], misiones: readonly Mission[], conReto: (it: Cosa, i: number) => boolean): Ligado {
  const hechos: Hecho[] = [
    ...L.world.floors.map((f) => ({ que: `suelo ${f.id}`, area: f.area })),
    ...L.world.waters.map((w) => ({ que: `agua ${w.area}`, area: w.area })),
    ...L.instances.flatMap((it, i) => (conReto(it, i) ? [{ que: `cosa con reto ${it.model}`, area: it.area }] : [])),
  ];
  const tareas: TareaLigada[] = [
    ...pasos.map((q) => ({ id: `iniciación ${q.id}`, area: sitioDeIniciacion(L, q)?.area.id })),
    ...misiones.map((ms) => ({ id: `jornada ${ms.id}`, area: sitioDeMision(L, ms)?.area.id })),
  ];
  return { mapa: new Set(areasDelMapaS1(L).map((a) => a.id)), hechos, tareas };
}
