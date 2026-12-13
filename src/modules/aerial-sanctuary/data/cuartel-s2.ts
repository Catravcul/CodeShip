import type { Ball } from "../domain/walk";
import { fact } from "./sources";
import type { HollowBuilder } from "./montana";

/**
 * THE CUARTEL DE ENTRENAMIENTO OF SANCTUARY 2 (D119, T95; Berón 2026-12-12): the pilot's training (the posts, their
 * trainers and their rooms) goes from the 3 to the 2, the ship full of water. Its rooms are the special floor's
 * (data/montana.ts SPECIAL_FLOOR: the NBL, the medical centre, the water-survival pool, the centrifuge, the simulators,
 * robotics, mission control, the gym, the SVMF and the suits), in the air of its sphere; in the 2 the floor is called
 * «Cuartel de entrenamiento». Post 6, the Il-76's parabolic flight, becomes **neutral buoyancy in the ship's water**:
 * what the 2 really has (D119), the NBL's spacewalk run done in the open water beside the cuartel, by a section of the
 * ISS sunk there, with the safety divers. Once the ten posts are passed, the permit for the 3's rocket
 * (saves/domain/permiso-cohete.ts).
 */
export const CUARTEL_S2 = {
  label: "Cuartel de entrenamiento",
  reality: "ficcion" as const,
  source: "nuestro (D119): el piso especial del entrenamiento, en la nave del 2; sus salas y equipos, reales",
} as const;

export const NBL_AGUA_SOURCES = {
  nasaSpacewalk: "NASA, What is a spacewalk?: por cada hora de paseo espacial, siete horas de entrenamiento en la NBL (6,2 millones de galones); los paseos duran de 5 a 8 horas; las cuerdas de seguridad sujetan al astronauta y sus herramientas: https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-a-spacewalk/",
  esaEva: "ESA, Spacewalk training: en la NBL cada paseo de práctica dura unas 5 horas; pesos o flotadores dejan al astronauta neutro; se pasa de 5 a 7 veces el tiempo del paseo: https://www.esa.int/Our_Activities/Human_and_Robotic_Exploration/Astronauts/Spacewalk_training",
} as const;

/** The spacewalk run in the ship's water (post 6). */
export const NBL_AGUA = {
  /** Hours in the NBL for each hour of spacewalk (NASA). */
  horasPorHora: fact(7, "real", NBL_AGUA_SOURCES.nasaSpacewalk),
  /** The spacewalk she trains for, hours (a typical ISS one: 5–8 h, NASA; 6 h is ours, in the middle). */
  paseoH: fact(6, "real", NBL_AGUA_SOURCES.nasaSpacewalk, "los paseos duran de 5 a 8 h; el de 6 h es nuestro"),
  /** One practice run in the water, hours (ESA). */
  carreraH: fact(5, "real", NBL_AGUA_SOURCES.esaEva),
  /** Divers per suited astronaut: two safety divers, a utility one and a camera one (NASA podcast). */
  buzos: fact({ seguridad: 2, utilidad: 1, camara: 1 }, "real", "NASA, Houston We Have a Podcast, «Neutral Buoyancy» (2018)"),
  /**
   * The ISS section sunk in the ship's water: a truss segment with its yellow handrails, a node at its near end and a
   * box (ORU) to change at its far end, m. The NBL's mock-ups are full-scale pieces of the ISS (real); this section's
   * size and where it lies are ours.
   */
  maqueta: fact({ largo: 24, lado: 1.6, nodoR: 2.2, nodoL: 6 }, "licencia", "nuestro: un tramo de la estructura de la ISS como las maquetas a escala real de la NBL"),
  /** How far from the cuartel's air the section lies, in the water, m (ours). */
  aguaM: 18,
} as const;

/** Where post 6 happens: on the NBL's deck by the cuartel's edge, and in the ship's water beyond it. */
export interface AguaCuartel {
  /** On the NBL room's deck at the floor's open edge (the crane's platform): the post's machine. */
  readonly plataforma: { readonly x: number; readonly y: number; readonly z: number };
  /** Out in the water: the near end of the ISS section, where she is weighed neutral. */
  readonly cerca: { readonly x: number; readonly y: number; readonly z: number };
  /** The far end of the section: the box she changes. */
  readonly lejos: { readonly x: number; readonly y: number; readonly z: number };
  /** Out from the cuartel, on the plan (unit). */
  readonly dir: { readonly x: number; readonly z: number };
}

/**
 * Where the spacewalk run goes (post 6): from the NBL room's open edge (`nbl`, its area), straight out of the cuartel's
 * air (`aire`: the bubbles of the ship, the solar system's included) into the water, `NBL_AGUA.aguaM` m past the
 * bubble, inside the ship's sphere `nave`. Undefined if there is no water that way.
 */
export function aguaDeCuartel(nbl: { readonly centre: { readonly x: number; readonly z: number }; readonly half: { readonly x: number; readonly z: number }; readonly floorY?: number }, floorCentre: { readonly x: number; readonly z: number }, aire: readonly Ball[], nave: Ball): AguaCuartel | undefined {
  const y = nbl.floorY ?? 0;
  // Out: from the floor's middle through the NBL room's (the westmost room of the floor), along the floor's long side.
  const dx = nbl.centre.x - floorCentre.x;
  const dz = nbl.centre.z - floorCentre.z;
  const porX = Math.abs(dx) >= Math.abs(dz);
  const dir = porX ? { x: Math.sign(dx) || 1, z: 0 } : { x: 0, z: Math.sign(dz) || 1 };
  const plataforma = { x: nbl.centre.x + dir.x * (nbl.half.x - 3), y, z: nbl.centre.z + dir.z * (nbl.half.z - 3) };
  const enAire = (p: { x: number; y: number; z: number }, m: number) => aire.some((b) => Math.hypot(p.x - b.x, p.y - b.y, p.z - b.z) < b.r + m);
  const enNave = (p: { x: number; y: number; z: number }) => Math.hypot(p.x - nave.x, p.y - nave.y, p.z - nave.z) < nave.r - 20;
  const M = NBL_AGUA.maqueta.value;
  const hy = y - 5;
  for (let d = 5; d < 600; d += 2) {
    const cerca = { x: plataforma.x + dir.x * d, y: hy, z: plataforma.z + dir.z * d };
    if (enAire(cerca, NBL_AGUA.aguaM)) continue;
    const lejos = { x: cerca.x + dir.x * M.largo, y: hy, z: cerca.z + dir.z * M.largo };
    if (!enNave(cerca) || !enNave(lejos) || enAire(lejos, 4)) return undefined;
    return { plataforma, cerca, lejos, dir };
  }
  return undefined;
}

/** The post's machine and its area in the water (ids). */
export const NBL_AGUA_MAQUINA = "nbl-agua";
export const NBL_AGUA_AREA = "cuartel:agua-nave";

type WalkNear = (prefix: string, from: string, to: { x: number; z: number }, endId: string, box: { x0: number; x1: number; z0: number; z1: number }) => string | undefined;

/**
 * Post 6 in the ship (D119): its machine on the NBL room's deck at the floor's open edge (the crane's platform down to
 * the water, reached by the room's ways) and the ISS section in the water beyond, an area of its own in the Map.
 * Returns where it is, or undefined when the cuartel has no NBL or no water beside it.
 */
export function cuartelAguaEnAreas(b: HollowBuilder, walkNear: WalkNear, floorCentre: { readonly x: number; readonly z: number }, aire: readonly Ball[], nave: Ball): AguaCuartel | undefined {
  const nbl = b.areas.find((a) => a.id === "entrenamiento:nbl");
  if (!nbl) return undefined;
  const w = aguaDeCuartel(nbl, floorCentre, aire, nave);
  if (!w) return undefined;
  const box = { x0: nbl.centre.x - nbl.half.x, x1: nbl.centre.x + nbl.half.x, z0: nbl.centre.z - nbl.half.z, z1: nbl.centre.z + nbl.half.z };
  const end = walkNear(NBL_AGUA_MAQUINA, nbl.point, w.plataforma, `${NBL_AGUA_MAQUINA}:junto`, box);
  if (!end) return undefined;
  const e = b.points.find((q) => q.id === end)!;
  const at = { ...w, plataforma: { x: e.x, y: e.y, z: e.z } };
  b.machine({ id: NBL_AGUA_MAQUINA, kind: "puesto", island: "entrenamiento", area: "entrenamiento:nbl", label: "Plataforma al agua de la nave", what: "La grúa baja al agua de la nave con el traje lastrado: el paseo espacial de práctica junto a la maqueta de la ISS, con los buzos de seguridad (puesto 6)", x: e.x, y: e.y, z: e.z, post: 6 }, end);
  const M = NBL_AGUA.maqueta.value;
  const c = { x: (w.cerca.x + w.lejos.x) / 2, y: w.cerca.y, z: (w.cerca.z + w.lejos.z) / 2 };
  b.area({
    id: NBL_AGUA_AREA,
    island: "entrenamiento",
    label: "Maqueta de la ISS en el agua de la nave",
    desc: `Un tramo de la estructura de la ISS hundido en el agua de la nave, junto al cuartel (${M.largo} m, con sus pasamanos amarillos, un nodo y la caja que se cambia): el paseo espacial de práctica de la NBL de Houston, con dos buzos de seguridad (puesto 6). Se llega desde la plataforma de la NBL`,
    // As the campus's rooms: the NBL's mock-ups are real; where it lies is ours (the section's size, `maqueta`, licence).
    reality: "real",
    centre: { x: c.x, y: c.y, z: c.z },
    half: { x: Math.abs(w.dir.x) * M.largo / 2 + 3, y: 3, z: Math.abs(w.dir.z) * M.largo / 2 + 3 },
    point: end,
    floorY: c.y,
    tower: nbl.tower ?? { id: "astronautas", label: CUARTEL_S2.label },
  });
  return at;
}
