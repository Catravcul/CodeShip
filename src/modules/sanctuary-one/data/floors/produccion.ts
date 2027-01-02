import { cs } from "../sources";
import { LED_RACK } from "../models/produccion";
import { carpetKeepOut, packFloor, type FloorPlan, type Placed } from "./kit";

/**
 * The Producción floors (plan 26 × 20 m): construction (Construction.cs FurnishConstruction), mechanics (only its
 * toilets in Cold Sanctuary), the textile studio (Restaurant.cs FurnishTextile), two vertical-farm floors
 * (VerticalFarm.cs, packed by PackFloor) and the submarine garage (SubmarineBay).
 */
const SIZE = { x: 26, z: 20 } as const;
/** The kitchen's square (kit.ts FLOOR_SIZE): the floors laid out by hand at their true size. */
const BIG = { x: 40, z: 40 } as const;
const PI = Math.PI;
const deg = (d: number) => (d * PI) / 180;
const P = (model: string, x: number, z: number, rot?: number, name?: string): Placed => ({ model, x, z, ...(rot ? { rot } : {}), ...(name ? { name } : {}) });
const floor = P("prod-suelo", 0, 0);

function construction(): FloorPlan {
  const items = [floor, P("cons-miniexcavadora", -11.93, -7.6, deg(20)), P("cons-minicargadora", -8.06, -7.8), P("cons-hormigonera", -4.75, -8), P("cons-grua", 10.6, -8.5)];
  items.push(P("cons-ladrillos", -10.6, 2.85), P("cons-cemento", -10.6, 4.15), P("cons-madera", -12.15, 4.6), P("cons-vigas", -12.15, 1.2), P("cons-tuberias", -10.6, 0.8));
  items.push(P("cons-cable", 11.6, 2.6), P("cons-repuestos", 11.8, 0.2, deg(-90)), P("cons-tejas", 11.6, -1.8));
  items.push(P("cons-banco", -1.5, 0.93, PI), P("cons-muestrario", 0, 4.3), P("cons-panel", -1.5, 1.48, PI), P("cons-andamio", 3.05, 0.94), P("cons-carretilla", 5.4, -0.2, PI / 2), P("cons-carretilla", 5.4, 0.9, PI / 2));
  for (let i = 0; i < 5; i++) items.push(P("cons-cono", -12.4 + i * 0.9, 9.2));
  items.push(P("aseos-1", 10.9, 9.1, PI));
  return { id: "construccion", size: SIZE, items, source: cs("Construction", "FurnishConstruction") };
}

/**
 * The vehicle workshop: Cold Sanctuary leaves it empty (only its toilets); here a real one for its tractor, boat and
 * submarine (models/mecanica.ts), laid out by hand on the 40 × 40 floor (reglas §2.10): the bays by the trunk, a second
 * lift and the engine crane in the middle, machines on the east wall, bench and welding on the west, oil and spares on
 * the south.
 */
function mechanics(): FloorPlan {
  const R = deg(90);
  const L = deg(-90);
  const items = [floor, P("mec-elevador-tractor", -14, -16, PI), P("mec-cuna-submarino", -6.5, -15, R), P("mec-barca-remolque", 10, -16, R), P("mec-grua-motor", 17, -10, L)];
  items.push(P("mec-elevador-tractor", -6, 0, PI, "Elevador 2"), P("mec-grua-motor", 6, -4, 0, "Grúa de taller 2"), P("mec-baterias", 5.5, -11, 0, "Carga de baterías del tractor"), P("mec-lavapiezas", -1.5, -7, 0, "Lavapiezas 2"), P("mec-prensa", 12.5, 1, 0, "Prensa 2"), P("mec-neumaticos", 18.5, -3, L), P("mec-lavapiezas", 19, 2.5, L), P("mec-baterias", 19, 6.5, L));
  items.push(P("mec-banco", -18.5, -7, R), P("mec-estanteria", -12, -7, 0, "Herramientas especiales"), P("mec-soldadura", -18.5, -1, R), P("mec-compresor", -19, 5, R), P("mec-prensa", -19, 10, R), P("mec-banco", 7, 6, 0, "Banco de los motores"));
  items.push(P("mec-aceite", -8, 12), P("mec-compresor", -12, 6, 0, "Compresor 2"), P("mec-estanteria", 8, 17.5, PI), P("mec-estanteria", 17.5, 12, L), P("mec-soldadura", 0, 11, 0, "Soldadura 2"), P("aseos-1", -16.5, 17.2, PI));
  return { id: "mecanica", size: BIG, aMano: true, items, source: `${cs("Construction", "Mecánica: en Cold Sanctuary solo sus aseos")}; taller amueblado aquí (models/mecanica.ts)` };
}

function textile(): FloorPlan {
  const items = [floor, P("tex-telar-pie", -11.4, -8.6), P("tex-telar-cintura", 12, -8.8), P("tex-rueca", -11.8, 2.4), P("tex-ovillos", -2, -9.65)];
  for (let i = 0; i < 4; i++) items.push(P("tex-tina", 12.3, 0.4 + i * 0.8));
  items.push(P("tex-mesa-corte", 0, 2.4), P("tex-coser", -6, 8.8));
  // A real workroom sews at several machines and cuts on two tables.
  for (const x of [-9.5, -3.5]) items.push(P("tex-coser", x, 8.8));
  items.push(P("tex-mesa-corte", 0, -3.4, 0, "Mesa de corte 2"), P("tex-telar-pie", -11.4, -4.6, 0, "Telar de pedales 2"), P("cocina-estanteria", 11.6, 6.4, -PI / 2, "Estantería de telas"));
  for (let k = 0; k < 3; k++) items.push(P("tex-maniqui", 2.8 + k * 1.1, 9));
  items.push(P("tex-tendedero", -1, 9.7), P("aseos-1", 3.5, -9.1));
  return { id: "textil", size: SIZE, items, source: cs("Restaurant", "FurnishTextile") };
}

/** A vertical-farm floor: 12 LED racks, and on the first (aisles of 1,6 m so that everything fits) the nursery, dosing, washing, cold room, bench, compost and rest. */
function verticalFarm(n: number): FloorPlan {
  const blocks: [string, number, number][] = Array.from({ length: 12 }, () => ["vf-rack", LED_RACK.w, LED_RACK.d]);
  if (n === 1) blocks.push(["vf-vivero", 2.4, 1.2], ["vf-dosificador", 2.4, 1.2], ["vf-lavado", 2.4, 1.0], ["vf-camara", 3.2, 3.2], ["vf-banco", 3.0, 1.9], ["vf-compostador", 1.2, 1.0], ["vf-descanso", 1.8, 0.8]);
  const items = [floor, ...packFloor(SIZE, blocks, carpetKeepOut(SIZE), n === 1 ? 1.6 : 2.1), P("aseos-1", -SIZE.x / 2 + 2.1, SIZE.z / 2 - 0.9, PI)];
  return { id: `huerto-vertical-${n}`, size: SIZE, items, source: cs("VerticalFarm", `FurnishVerticalFarm (piso ${n}, PackFloor)`) };
}

function submarineBay(): FloorPlan {
  const items = [floor, P("sub-bahia", 0, -3.5), P("sub-obra", 0, -3.5), P("sub-taller", 9, 17, PI), P("mec-grua-motor", 0, 9, 0, "Grúa de los propulsores"), P("mec-estanteria", 10, -0.5, PI / 2, "Útiles del submarino"), P("mec-banco", -10, 0.5, PI / 2, "Banco de la electrónica del submarino")];
  // What a submersible's bay needs between dives (ours, from work-class ROV and manned-submersible hangars): the hoist
  // for the thrusters and batteries, the charging station, the breathing-air compressor, the spares and the bench, the
  // parts washer, and the masks by the door to the water. Laid out by hand on the 40 × 40 floor (reglas §2.10).
  items.push(P("mec-grua-motor", -8, -9, PI / 2, "Grúa de taller"), P("mec-baterias", -18.5, -10, PI / 2, "Carga de baterías del submarino"), P("mec-compresor", -18.5, -2, PI / 2, "Compresor de aire respirable"));
  items.push(P("mec-estanteria", -18, 6, PI / 2, "Repuestos del submarino"), P("mec-banco", 18.5, -8, -PI / 2), P("mec-lavapiezas", 19, 0, -PI / 2), P("perchero-mascaras", 4.5, -18.5), P("perchero-mascaras", -4.5, -18.5), P("mec-estanteria", 14, -18.5, 0, "Trajes y equipo de buceo"), P("mec-estanteria", -14, -18.5, 0, "Cabos, grilletes y boyas"));
  items.push(P("mec-estanteria", 9, -9, 0, "Hélices y propulsores de recambio"), P("mec-soldadura", 18.5, 8, -PI / 2), P("mec-aceite", -9, 12), P("mec-estanteria", -16, 15, 0, "Baterías de recambio"), P("mec-compresor", 9, 8, 0, "Compresor del lastre"), P("aseos-1", -16.5, 18.2, PI));
  return { id: "garaje-submarino", size: BIG, aMano: true, items, source: cs("Submarine", "SubmarineBay") };
}

/**
 * The 26 × 20 m workshop and submarine bay as Cold Sanctuary sized them, for the reduced buildings' fused floor
 * («Mecánica y garaje», floors/reducidos.ts composes them in halves); the floors of their own are the 40 × 40 above.
 */
export function mecanicaMitad(): FloorPlan {
  const R = deg(90);
  const L = deg(-90);
  const items = [floor, P("mec-elevador-tractor", -8.5, -7.6, PI), P("mec-cuna-submarino", -1.2, -7.9, R), P("mec-barca-remolque", 6.8, -7.9, R)];
  items.push(P("mec-grua-motor", 11.9, -3.4, L), P("mec-neumaticos", 12.3, 0.4, L), P("mec-lavapiezas", 12.5, 3.2, L), P("mec-baterias", 12.5, 4.9, L));
  items.push(P("mec-banco", -12.4, -2.8, R), P("mec-soldadura", -12.3, 1.4, R), P("mec-compresor", -12.6, 4.0, R), P("mec-prensa", -12.5, 6.0, R));
  items.push(P("mec-aceite", -6.5, 9.4), P("mec-estanteria", 6.5, 9.4), P("aseos-1", -10.9, 9.1, PI));
  return { id: "mecanica", size: SIZE, items, source: `${cs("Construction", "Mecánica: en Cold Sanctuary solo sus aseos")}; taller amueblado aquí (models/mecanica.ts)` };
}

export function garajeMitad(): FloorPlan {
  const items = [floor, P("sub-bahia", 0, 1), P("sub-obra", 0, 1), P("sub-taller", 8.5, 7.5, PI)];
  // What a submersible's bay needs between dives (ours, from work-class ROV and manned-submersible hangars): the hoist
  // for the thrusters and batteries, the charging station, the breathing-air compressor, the spares and the bench, the
  // parts washer, and the masks by the door to the water.
  items.push(P("mec-grua-motor", -6.5, -5.5, PI / 2, "Grúa de taller"), P("mec-baterias", -12.4, -3, PI / 2, "Carga de baterías del submarino"), P("mec-compresor", -12.4, 0, PI / 2, "Compresor de aire respirable"));
  items.push(P("mec-estanteria", -12.2, 4.5, PI / 2, "Repuestos del submarino"), P("mec-banco", 11.9, -2.5, -PI / 2), P("mec-lavapiezas", 12.4, 1, -PI / 2), P("perchero-mascaras", 6.5, -9.3));
  return { id: "garaje-submarino", size: SIZE, items, source: cs("Submarine", "SubmarineBay") };
}

export const PRODUCCION_FLOORS: readonly FloorPlan[] = [construction(), mechanics(), textile(), verticalFarm(1), verticalFarm(2), submarineBay()];
