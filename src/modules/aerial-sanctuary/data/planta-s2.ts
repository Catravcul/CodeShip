import type { Rect } from "../domain/walk";
import type { WayPoint } from "../domain/route";
import type { Instance } from "@modules/sanctuary-one/data/layout";
import { AUTOSUSTENTO_S2, BALANCE_S2, ENTRADA_S2, FONDO_MARINO, PLANTA_S2, RESIDENTES_S2, cotasS2, piezasPlanta, type PiezaPlanta } from "./fondo-marino";
import { centroEsfera, sueloEsfera } from "./pisos-esfera";
import type { EntradaVuelo, HollowBuilder } from "./montana";

/**
 * THE PLANT OF SANCTUARY 2 BUILT INTO THE SHIP (D65, T65; data/fondo-marino.ts): its floor in its bubble, its pieces (sanctuary
 * 1's models as its floors' things, drawn by its scene; the ISS racks, drawn by adapters/three/s2-fondo.ts), its machines
 * with their challenges, its areas in the Map and the entrance's (the shaft from the sea floor, with its water lock).
 */

/** A piece where it stands in the world. */
export interface PiezaEnMundo extends PiezaPlanta {
  readonly wx: number;
  readonly wy: number;
  readonly wz: number;
}

/** The plant's floor's middle and height, and its pieces in the world (the ship's middle at (hx, hz)). */
export function plantaEnMundo(hx: number, hz: number): { readonly c: { readonly x: number; readonly z: number }; readonly y: number; readonly piezas: readonly PiezaEnMundo[] } {
  const c = centroEsfera(PLANTA_S2.def, hx, hz);
  const y = sueloEsfera(PLANTA_S2.def);
  return { c, y, piezas: piezasPlanta().map((p) => ({ ...p, wx: c.x + p.x, wy: y, wz: c.z + p.z })) };
}

/** A piece's footprint on the plan (turned by a quarter or not). */
export function huella(p: PiezaEnMundo): Rect {
  const q = Math.abs(Math.sin(p.rot)) > 0.5;
  const hw = (q ? p.d : p.w) / 2;
  const hd = (q ? p.w : p.d) / 2;
  return { x0: p.wx - hw, x1: p.wx + hw, z0: p.wz - hd, z1: p.wz + hd };
}

/** The sphere: its middle and radius (data/esfera.ts ESFERA; given, so as not to load the hall's data from here). */
export interface EsferaNave {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly r: number;
}

/** Where the entrance's shaft comes into the sphere `E` (D65), and a point `dentro` m inside its mouth, in the water. */
export function bocaDelPozo(E: EsferaNave, dentro = 0): { readonly x: number; readonly y: number; readonly z: number; readonly dir: { readonly x: number; readonly y: number; readonly z: number } } {
  const t = (ENTRADA_S2.polarDeg * Math.PI) / 180;
  const f = (ENTRADA_S2.azDeg * Math.PI) / 180;
  // As data/esfera.ts sphereDir: from the upper pole, and from east (+x) towards north (+z).
  const dir = { x: Math.sin(t) * Math.cos(f), y: Math.cos(t), z: Math.sin(t) * Math.sin(f) };
  const k = E.r - dentro;
  return { x: E.x + dir.x * k, y: E.y + dir.y * k, z: E.z + dir.z * k, dir };
}

export interface PlantaS2 {
  readonly c: { readonly x: number; readonly z: number };
  readonly y: number;
  readonly piezas: readonly PiezaEnMundo[];
  readonly rect: Rect;
}

const NOMBRES: Readonly<Record<string, string>> = {
  "fotobio-1": "Fotobiorreactores de espirulina",
  "fotobio-cuadro": "Cuadro de los fotobiorreactores",
  "vf-rack-1": "Huerto vertical de la nave",
  "vf-dosificador": "Dosificador de la solución nutritiva",
  "compost-1": "Compostadores",
};

/**
 * Builds the plant's floor and its pieces' solids; sanctuary 1's pieces go to its things (`instances`), with the
 * submarine moored under the entrance's shaft, out of its water lock (the sphere `E`).
 */
export function buildPlantaS2(b: HollowBuilder, instances: Instance[], H: { readonly x: number; readonly z: number }, E: EsferaNave): PlantaS2 {
  const P = plantaEnMundo(H.x, H.z);
  const h = PLANTA_S2.half;
  const id = PLANTA_S2.def.id;
  const rect = { x0: P.c.x - h, x1: P.c.x + h, z0: P.c.z - h, z1: P.c.z + h };
  b.floor(id, P.y, rect, `${id}:suelo`);
  // Its deck: steel plates like the special floor's platform.
  b.block("plataforma-especial", { ...rect, y0: P.y - 0.5, y1: P.y - 0.02 }, false);
  for (const p of P.piezas) {
    b.solid({ ...huella(p), y0: P.y, y1: P.y + p.h });
    if (p.model) instances.push({ model: p.model, x: p.wx, y: P.y, z: p.wz, rot: p.rot, area: id, ...(NOMBRES[p.id] ? { name: NOMBRES[p.id]! } : {}) });
  }
  // The submarine (sanctuary 1's, Triton 3300/3), out of the lock, moored in the water under the shaft's mouth.
  const m = bocaDelPozo(E, ENTRADA_S2.submarinoDentro);
  instances.push({ model: ENTRADA_S2.submarino, x: m.x, y: m.y - 1.2, z: m.z, rot: Math.atan2(-m.dir.x, -m.dir.z), area: "autosustento:esclusa", name: "Submarino de la esclusa (Triton 3300/3)" });
  return { ...P, rect };
}

type WalkNear = (prefix: string, from: string, to: { x: number; z: number }, endId: string, box: Rect) => string | undefined;

/**
 * The plant in the Map and Áreas (D65): the plant, a machine with its challenge at each system that has one (the ISS's
 * repairs, sanctuary 1's crops and spirulina), and the entrance: the shaft's mouth in the sphere, a place one flies to,
 * with the systems of the rock and of the lock-house on the sea floor.
 */
export function plantaEnAreas(b: HollowBuilder, P: PlantaS2, E: EsferaNave, entradas: EntradaVuelo[], entradaDe: (area: string) => EntradaVuelo | undefined, walkNear: WalkNear, areaBox: (area: string) => Rect | undefined): void {
  const id = PLANTA_S2.def.id;
  const tower = { id: PLANTA_S2.def.tower, label: PLANTA_S2.label };
  const st = entradaDe(id);
  const fbox = areaBox(id);
  if (!st || !fbox) return;
  const B = BALANCE_S2;
  const box = { x0: Math.min(fbox.x0, st.x), x1: Math.max(fbox.x1, st.x), z0: Math.min(fbox.z0, st.z), z1: Math.max(fbox.z1, st.z) };
  b.area({
    id,
    island: "entrenamiento",
    label: PLANTA_S2.label,
    desc: `La burbuja de las máquinas que sostienen la nave bajo el fondo del mar para ${RESIDENTES_S2.value} residentes (Cold Sanctuary, la base habitable): oxígeno (plantas ${String(Math.round(B.o2.cultivos * 10) / 10).replace(".", ",")} kg, espirulina y electrólisis), CO₂, agua al 98 %, huerto de ${Math.round(B.areaCultivo)} m², espirulina y compost; sin granjas de animales`,
    reality: PLANTA_S2.reality,
    centre: { x: P.c.x, y: P.y + 1, z: P.c.z },
    half: { x: PLANTA_S2.half, y: 1, z: PLANTA_S2.half },
    point: st.point,
    floorY: P.y,
    tower,
  });
  const inst = new Map(AUTOSUSTENTO_S2.map((s) => [s.id, s]));
  for (const p of P.piezas) {
    const s = p.maquina ? inst.get(p.maquina) : undefined;
    if (!s) continue;
    const area = `autosustento:${s.id}`;
    const end = walkNear(area, st.point, { x: p.wx, z: p.wz }, `${area}:junto`, box);
    if (!end) continue;
    const e = b.points.find((q) => q.id === end)!;
    if (s.reto) b.machine({ id: s.id, kind: "servicio", island: "entrenamiento", area, label: s.nombre, what: s.que, x: e.x, y: e.y, z: e.z, reto: s.reto }, end);
    b.area({ id: area, island: "entrenamiento", label: s.nombre, desc: s.que, reality: s.reality, centre: { x: p.wx, y: P.y + p.h / 2, z: p.wz }, half: { x: p.w / 2, y: p.h / 2, z: p.d / 2 }, point: end, floorY: P.y, tower });
  }
  // The entrance: the shaft's mouth in the sphere (in the water, 20 m in), where one flies to and from.
  const m = bocaDelPozo(E, 20);
  const pid = b.point("autosustento:esclusa", m.x, m.y, m.z);
  const i = b.points.findIndex((q) => q.id === pid);
  (b.points as WayPoint[])[i] = { ...b.points[i]!, fly: "autosustento:esclusa" };
  const out = { x: -m.dir.x, z: -m.dir.z };
  const l = Math.hypot(out.x, out.z) || 1;
  entradas.push({ id: "autosustento:esclusa", area: "autosustento:esclusa", tower: tower.id, building: tower.label, label: "Esclusa de la nave", kind: "tunel", x: m.x, y: m.y, z: m.z, out: { x: out.x / l, z: out.z / l }, point: pid });
  const K = cotasS2();
  const esclusa = inst.get("s2-esclusa")!;
  b.area({
    id: "autosustento:esclusa",
    island: "entrenamiento",
    label: "Esclusa de la nave: el pozo al fondo del mar",
    desc: `${esclusa.que}. La nave es una excavación bajo el fondo marino: el fondo a ${-K.fondo} m, ${FONDO_MARINO.rocaEncimaM.value} m de roca, y la esfera de ${-K.cima} a ${-K.base} m bajo el mar; alrededor de la boca del pozo se ve la roca excavada`,
    reality: esclusa.reality,
    centre: { x: m.x, y: m.y, z: m.z },
    half: { x: ENTRADA_S2.pozoR, y: ENTRADA_S2.pozoR, z: ENTRADA_S2.pozoR },
    point: pid,
    tower,
  });
  // What is in the rock round the sphere and in the lock-house on the sea floor: no walking there (CS §4), its area by the shaft.
  for (const s of AUTOSUSTENTO_S2.filter((q) => q.donde !== "planta" && q.id !== "s2-esclusa"))
    b.area({ id: `autosustento:${s.id}`, island: "entrenamiento", label: s.nombre, desc: `${s.que} (${s.donde === "roca" ? "en la roca, fuera de la esfera: no se entra" : "en la casa de la esclusa, en el fondo del mar"})`, reality: s.reality, centre: { x: m.x, y: m.y, z: m.z }, half: { x: 2, y: 2, z: 2 }, point: pid, tower });
}
