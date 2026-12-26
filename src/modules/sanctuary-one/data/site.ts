import { S1_SOURCES as S } from "./sources";
import { reorganizar, type Categoria, type Componente, type EdificioTag, type PisoTag } from "../domain/organizacion";
import { CROWN_AREA_M2 } from "./castillos";

/**
 * Sanctuary 1 as Cold Sanctuary builds it (its coordinates, m on the plan; y up): the ice caps and, where its land island was
 * (K6), the glacier tongue,
 * the lagoon, the tree-buildings with their floors in order, the animals' nests and the staff. Only data: the layout
 * (layout.ts) turns it into floors, water and walls, and the catalogue (catalog.ts) says how each thing looks.
 */

/** A lobe of a cap: caps are overlapping circles (PolarLandscapeBuilder.Islands). */
export interface Lobe {
  readonly name: string;
  readonly x: number;
  readonly z: number;
  readonly r: number;
}

/**
 * `Cap:Lobe`; all ice. Radius 0: retired (kept for its index). K6 (Berón 2026-12-15 22:47: «de sanctuary1 se retiraría la
 * isla y en su lugar lo ideal sería recrear glaciares o casquetes… lo más realista posible»): Cold Sanctuary's land
 * island («Isla:» lobes, its tundra) is now the tongue of an outlet glacier («Glaciar:», the same shapes and places), and
 * its «Sur:» land the fast ice frozen to it (docs/design/santuario1.md «El área polar»).
 */
/**
 * K8 (Berón 2026-12-16: «renos, bueyes y liebres sobre un glaciar no es real»): of the tongue's eight lobes, the four
 * at its two sides are the ice-free coast of the fjord («Costa:», land with its tundra), and the four in the middle the
 * glacier; they keep their places (`FRAME_DE`: the coast moves with the glacier as one cap).
 */
/** The lobes where Cold Sanctuary has them (its PolarLandscapeBuilder.Islands); `LOBES` is where they are here (MAP_PLAN). */
export const LOBES_CS: readonly Lobe[] = [
  { name: "Norte:Cocina", x: 5, z: 95, r: 30 },
  { name: "Norte:Enfermeria", x: 55, z: 97, r: 28 },
  { name: "Norte:Paso", x: -28, z: 95, r: 22 },
  { name: "Norte:Residencial", x: -60, z: 95, r: 30 },
  { name: "Norte:Guardia", x: -25, z: 65, r: 20 },
  { name: "Norte:Bosque_Comestible", x: -82, z: 52, r: 26 },
  { name: "Centro:Hub", x: 5, z: -10, r: 42 },
  { name: "Centro:Arrozal", x: -55, z: -15, r: 28 },
  { name: "Centro:Pinguinos", x: 55, z: -22, r: 18 },
  { name: "Centro:Textil", x: 52, z: -52, r: 18 },
  { name: "Sur:Rotacion", x: 15, z: -95, r: 22 },
  { name: "Sur:Paso", x: -15, z: -90, r: 20 },
  { name: "Sur:Milpa", x: -45, z: -80, r: 24 },
  { name: "Sur:Andina", x: -10, z: -118, r: 22 },
  { name: "Este:SalaYoga", x: 109, z: 38, r: 0 },
  { name: "Este:Paso", x: 114, z: 10, r: 0 },
  { name: "Este:Mecanica_Osos", x: 118, z: -20, r: 0 },
  { name: "BosqueOeste:Bosque_1", x: -140, z: -30, r: 34 },
  { name: "BosqueOeste:Bosque_2", x: -150, z: 5, r: 26 },
  { name: "BosqueOeste:Bosque_3", x: -160, z: 45, r: 32 },
  { name: "BosqueNorte:Bosque_4", x: 40, z: 175, r: 32 },
  { name: "BosqueNorte:Bosque_5", x: 75, z: 170, r: 24 },
  { name: "BosqueNorte:Bosque_6", x: 110, z: 160, r: 30 },
  { name: "Sur:Quimica", x: 52, z: -110, r: 24 },
  { name: "Sur:Biologia", x: 92, z: -112, r: 26 },
  { name: "Sur:Central", x: 60, z: -162, r: 34 },
  { name: "Glaciar:Lengua", x: -168, z: -168, r: 66 },
  { name: "Costa:Pradera", x: -208, z: -118, r: 36 },
  { name: "Glaciar:Frente", x: -132, z: -118, r: 40 },
  { name: "Glaciar:Grietas", x: -88, z: -128, r: 40 },
  { name: "Glaciar:Morrena", x: -100, z: -200, r: 46 },
  { name: "Costa:Lomas", x: -214, z: -205, r: 30 },
  { name: "Costa:Delta", x: -48, z: -172, r: 44 },
  { name: "Costa:Ladera", x: 5, z: -176, r: 36 },
];

/**
 * The map in rings (Berón 2026-11-21, ours): «en el centro de todo debe haber un área grande mar circular donde residen
 * las ballenas… los casquetes y la isla quedan en el centro… los edificios árbol… como bordes del mapa». In the middle
 * the whales' sea (open water, no ice), round it the caps and the land, each moved as a whole (its lobes, nests and all
 * keep their places on it), and the tree-buildings on their own bases out at the edge.
 */
export const SEA = { x: 0, z: 0, r: 100 } as const;
/**
 * The caps on their ring (T27, Berón 2026-12-08, D4 and D6: «el globo de agua se agranda… para ello la isla y los
 * casquetes se acercan a los edificios-árbol… la isla y los casquetes deben ser más grandes, si no, ¿cómo realizarán los
 * animales sus largos viajes naturales?»). Each cap is Cold Sanctuary's lobes about their centre, grown by its scale
 * (`CAP_SCALE`: the ice 1,3 times across, 1,69 times the area; the land, already the biggest, 1,1), turned `rot` degrees
 * so its long side runs along the ring, and laid on the ring at the angle `a` (degrees, from +x towards +z): its offsets
 * along the ring follow the ring's curve, and its outer shore reaches `CAPS_OUT` from the sea's centre, just inside the
 * anaconda's way (`ANILLO_ANACONDA`). Sur and the glacier tongue (the island until K6) go side by side (they touch); the rest leave narrow channels
 * between them, which the anaconda's back bridges. Ours (the shapes are Cold Sanctuary's).
 */
/**
 * D82 (Berón 2026-12-11 08:24: «las islas de tierra deberían ocupar el mismo espacio que los casquetes y iceberg juntos»,
 * with the animals and the flora twice as big): the land grows (`CAP_SCALE.glaciar`, then `tierra`, 1,1 → 1,34: its lobes' area, ~110 000
 * m², that of the ice caps and the two icebergs together) and so the whole ring grows outwards by `CRECE_D82` m: the
 * caps' outer shore, the trees and the anaconda's ways.
 */
export const CRECE_D82 = 70;
export const CAPS_OUT = 290 + CRECE_D82;
/** `glaciar`: the glacier tongue and its fast ice (K6), the land's scale before them (D82), so nothing else moves. */
export const CAP_SCALE = { hielo: 1.3, glaciar: 1.34 } as const;
export const CAP_RING: Readonly<Record<string, { readonly rot: number; readonly a: number }>> = {
  Centro: { rot: 15, a: -14.3 },
  BosqueNorte: { rot: 10, a: 34.8 },
  Norte: { rot: 165, a: 91.9 },
  BosqueOeste: { rot: 75, a: 147.7 },
  Glaciar: { rot: 5, a: 212.5 },
  Sur: { rot: 15, a: 291.6 },
  Este: { rot: 0, a: 0 },
};
/**
 * The anaconda's way (T27, D5 and D6): the circle round the island and the caps, out beyond their shores and inside the
 * trees' bases, where the anaconda swims with its back out of the water «como un puente que va de un casquete a otro»,
 * and where the sea animals go on their long journeys (T28). Its centre line `r` and its width of free water `ancho`
 * (no cap and no tree base in it), m. T40 (D30: her body under the water, 160 m thick): 4 m wider and 4 m further out
 * (it was r 314, 40 wide), so that her body, 43 m wide at the depth of the ice, the land and the trees' hulls (3 m), runs
 * between the caps' plates (out to 295,3 m) and the trees' bases (from 341,1 m) without touching them (mapa.test.ts).
 * Since T47 she swims out round the trees (`RECORRIDO_ANACONDA`); this ring is the free water the sea animals use.
 */
export const ANILLO_ANACONDA = { x: 0, z: 0, r: 318 + CRECE_D82, ancho: 44 } as const;
/**
 * The anaconda's way since T47 (Berón 2026-12-10, D37: «parece que se mordiera la cola; quizás es muy larga, entonces se
 * puede plantear que nade alrededor de los edificios-árbol para que tenga más espacio»): a circle out beyond the
 * tree-buildings and the two icebergs. Her body (3,6 km, 160 m thick) did not fit on `ANILLO_ANACONDA` (2 km round: 1,8
 * laps of her); between the trees (r 341–472 m under the water) it would not either, nor between the trees and the
 * icebergs (from 505 m, keels 40 m deep). Out here: under the water she clears every tree base and trunk and both
 * icebergs by 30 m or more (her inner side, ~70 m from her line at the icebergs' keel, from 810 m), and her 3,6 km take
 * 65 % of the 5,5 km round, so her tail stays ~2 km behind her head (`cabeHolgada`). `ANILLO_ANACONDA` stays as the
 * water between the caps and the trees (the sea animals' channels, T28 and T41). Ours (mapa.test.ts).
 */
export const RECORRIDO_ANACONDA = { x: 0, z: 0, r: 880 + CRECE_D82 } as const;
/**
 * A tree's base at sea (Berón 2026-11-21, ours): square like its trunk (Berón 2026-11-22: «las bases de los edificios
 * árbol no deben ser circulares»), 10 m to walk round the trunk, and its hull's depth under the deck, m.
 */
export const BASE = { walk: 10, hull: 3 } as const;
/**
 * The tree-buildings' ring: their trunks this far from the sea's centre, at the edge of the map; each tree half as far
 * from its nearest cap as on 2026-11-21 (Berón 2026-11-22: «el espacio entre edificios-árbol y los casquetes e islas se
 * debe disminuir a la mitad, para disminuir trayectos»), m.
 */
export const TREE_RING_R: Readonly<Record<string, number>> = Object.fromEntries(Object.entries({ servicios: 371, entrenamiento: 388, ciencias: 408, produccion: 435, campos: 414, residencia: 379 }).map(([k, r]) => [k, r + CRECE_D82]));

/** K8: the coast is laid on the ring with the glacier, as one cap (so nothing moves). */
const FRAME_DE: Readonly<Record<string, string>> = { Costa: "Glaciar" };
const frameOf = (cap: string): string => FRAME_DE[cap] ?? cap;
const capScale = (cap: string): number => (cap === "Sur" || frameOf(cap) === "Glaciar" ? CAP_SCALE.glaciar : CAP_SCALE.hielo);
/** A cap's frame on the ring: its Cold Sanctuary centre (by area), scale, turn, and the radius of its centre. */
const CAP_FRAME: ReadonlyMap<string, { cx: number; cz: number; s: number; cos: number; sin: number; a: number; R: number }> = (() => {
  const out = new Map<string, { cx: number; cz: number; s: number; cos: number; sin: number; a: number; R: number }>();
  for (const cap of new Set(LOBES_CS.map((l) => frameOf(l.name.split(":")[0]!)))) {
    const ls = LOBES_CS.filter((l) => frameOf(l.name.split(":")[0]!) === cap && l.r > 0);
    const w = ls.reduce((s, l) => s + l.r * l.r, 0) || 1;
    const cx = ls.reduce((s, l) => s + l.x * l.r * l.r, 0) / w;
    const cz = ls.reduce((s, l) => s + l.z * l.r * l.r, 0) / w;
    const s = capScale(cap);
    const ring = CAP_RING[cap] ?? { rot: 0, a: 0 };
    const th = (ring.rot * Math.PI) / 180;
    const cos = Math.cos(th);
    const sin = Math.sin(th);
    // Its outer shore at CAPS_OUT: the centre's radius less the farthest lobe's reach outwards.
    const out1 = Math.max(0, ...ls.map((l) => ((l.x - cx) * sin + (l.z - cz) * cos) * s + l.r * s));
    out.set(cap, { cx, cz, s, cos, sin, a: (ring.a * Math.PI) / 180, R: CAPS_OUT - out1 });
  }
  return out;
})();
/** A point of Cold Sanctuary's map on the cap `cap`, where it is here (scaled, turned and laid on the ring). */
function onRing(cap: string, x: number, z: number): { x: number; z: number } {
  const f = CAP_FRAME.get(frameOf(cap))!;
  const dx = (x - f.cx) * f.s;
  const dz = (z - f.cz) * f.s;
  const u = dx * f.cos - dz * f.sin;
  const v = dx * f.sin + dz * f.cos;
  const an = f.a + u / f.R;
  return { x: SEA.x + Math.cos(an) * (f.R + v), z: SEA.z + Math.sin(an) * (f.R + v) };
}

export const LOBES: readonly Lobe[] = LOBES_CS.map((l) => {
  const cap = l.name.split(":")[0]!;
  return l.r > 0 ? { ...l, ...onRing(cap, l.x, l.z), r: l.r * capScale(cap) } : l;
});

/** A point of Cold Sanctuary's map moved with the cap it is on (or the nearest one): nests, groves, colonies. */
export function onMovedCap(x: number, z: number): { x: number; z: number } {
  let best = LOBES_CS[0]!;
  let d = Infinity;
  for (const l of LOBES_CS) {
    if (l.r <= 0) continue;
    const e = Math.hypot(x - l.x, z - l.z) - l.r;
    if (e < d) {
      d = e;
      best = l;
    }
  }
  return onRing(best.name.split(":")[0]!, x, z);
}
export const LOBES_SOURCE = S.csLandscape;

export const CAP_NAME: Readonly<Record<string, string>> = {
  Norte: "Casquete Norte (la aldea)",
  Centro: "Casquete Centro (el hub)",
  Sur: "Casquete Sur (hielo fijo del glaciar)",
  Glaciar: "La lengua del glaciar Petermann",
  Costa: "La costa libre de hielo (Ellesmere)",
  BosqueOeste: "Casquete Oeste (salvaje)",
  BosqueNorte: "Casquete Norte salvaje",
  Este: "Casquete Este (retirado)",
};

/** What the Mapa says of a cap, when its lobes' names would not say it (K6). */
export const CAP_DESC: Readonly<Record<string, string>> = {
  Glaciar:
    "La lengua flotante del glaciar Petermann (noroeste de Groenlandia, estrecho de Nares): su frente de hielo que se desprende hacia el agua abierta, grietas, morrena central, nunatak con gaviotas marfil y hielo azul",
  Costa:
    "La tierra libre de hielo a los lados del fiordo, como la costa de Ellesmere enfrente (Quttinirpaaq): tundra de sauce ártico, dríadas y juncias, donde pastan renos, bueyes almizcleros y liebres y cazan lobos y zorros",
  Sur: "Hielo fijo pegado a la lengua del glaciar, con su grieta, por donde respiran las focas anilladas",
};

/** The glacier tongue's lobes (K6; where Cold Sanctuary's land island was). */
export const isGlacier = (l: Lobe): boolean => l.name.startsWith("Glaciar:");
/** K8: the ice-free coast's lobes (land: tundra, no snow plate). */
export const isCoast = (l: Lobe): boolean => l.name.startsWith("Costa:");
export const capOf = (l: Lobe): string => l.name.split(":")[0]!;

/** The shoreline wobble of Cold Sanctuary (IslandRadius): irregular, without joining caps. */
export function lobeRadius(l: Lobe, i: number, x: number, z: number): number {
  const a = Math.atan2(z - l.z, x - l.x);
  return l.r * (1 + 0.06 * Math.sin(a * 5 + i) + 0.03 * Math.sin(a * 11 + 2 * i));
}

/** The lobe whose ground (x, z) is: the first that holds it, as the ground's cells are given (layout.ts groundFloors). */
export const lobeAt = (x: number, z: number): Lobe | undefined => LOBES.find((l, i) => l.r > 0 && Math.hypot(x - l.x, z - l.z) <= lobeRadius(l, i, x, z));

/** Whether (x, z) is on a cap's ice, the glacier tongue or the coast. */
export const onLand = (x: number, z: number): boolean => LOBES.some((l, i) => l.r > 0 && Math.hypot(x - l.x, z - l.z) < lobeRadius(l, i, x, z));

/**
 * The shores along the ray at `deg` degrees from the sea's centre (T41, Berón 2026-12-09, D29: «que se paseen por las
 * orillas de los casquetes e islas»): the inner one (the first ice or land, facing the middle sea) and the outer one
 * (the last, facing the anaconda's ring), m from the centre; undefined over a channel. To the metre.
 */
export function orillas(deg: number): { readonly dentro: number; readonly fuera: number } | undefined {
  const c = Math.cos((deg * Math.PI) / 180);
  const s = Math.sin((deg * Math.PI) / 180);
  let dentro = -1;
  let fuera = -1;
  for (let d = 0; d <= ANILLO_ANACONDA.r; d += 1) {
    if (!onLand(SEA.x + c * d, SEA.z + s * d)) continue;
    if (dentro < 0) dentro = d;
    fuera = d;
  }
  return dentro < 0 ? undefined : { dentro, fuera };
}

/** A point in the water `off` m off the inner shore along the ray at `deg` (towards the middle sea). */
export function junto(deg: number, off: number): { x: number; z: number } {
  const o = orillas(deg)!;
  const r = o.dentro - off;
  return { x: SEA.x + r * Math.cos((deg * Math.PI) / 180), z: SEA.z + r * Math.sin((deg * Math.PI) / 180) };
}

/** The caps' map is [−HALF, HALF] on both axes (the trees stand out beyond it); the water shows 25 cm under the ice's edge. */
export const MAP_HALF = 400;
export const WATER_Y = -0.25;

/** A tree-building (HelixTower): its trunk of water on the plan, its turn and its floors in order (two per level). */
export interface TowerSpec {
  readonly id: string;
  readonly building: string;
  readonly x: number;
  readonly z: number;
  /** Plan of its biggest area: every floor of the tower is a square of the larger side. */
  readonly size: { readonly x: number; readonly z: number };
  /** Turn in quarter turns (Cold Sanctuary's yaw / 90°). */
  readonly quarter: number;
  readonly firstY: number;
  readonly tipGap: number;
  /** Floors bottom up (level 1 sides a, c; level 2 b, d; …). An empty name is a free floor. */
  readonly floors: readonly { readonly name: string; readonly desc: string; readonly furnish?: string }[];
  /** What grows on the tips. */
  readonly tip: string;
  readonly source: string;
  /** The giant floor on its crown, round the trunk's top (organizacion.ts rule 1), if any. */
  readonly cima?: { readonly name: string; readonly desc: string; readonly furnish: string };
  /**
   * The floors' side (k = 1) when its rooms are bigger than the kitchen's square: sanctuary 3's training floors hold
   * the NBL's pool hall (docs/design/montana-hueca.md). Sanctuary 1's own towers leave it out.
   */
  readonly square?: number;
  /**
   * A side of the trunk (0–3, before `quarter`) that never carries a floor: sanctuary 3's molinos-árbol keep it for the
   * rotor (T90, D115: «la hélice ocupa una cara»). The floors go on round the other three. Sanctuary 1's leave it out.
   */
  readonly freeSide?: number;
}

const FIRST_Y = 64;
/** A tree's place on the ring, by its angle (degrees, from +x towards +z). */
const ring = (id: string, deg: number) => ({ x: Math.round(TREE_RING_R[id]! * Math.cos((deg * Math.PI) / 180)), z: Math.round(TREE_RING_R[id]! * Math.sin((deg * Math.PI) / 180)) });
const F = (name: string, desc: string, furnish?: string) => ({ name, desc, ...(furnish ? { furnish } : {}) });

/**
 * The roomy buildings as they were until 2026-11-20 (63 floors: two gym floors, 8 of yoga, 7 classrooms, 5 music
 * rooms, 4 dojos, 3 hospital floors…), kept for when the sanctuary has people enough to fill them (Berón 2026-11-21:
 * «dejar los existentes guardados y reemplazarlos por otros edificios con pisos más pequeños»). Their floor plans stay
 * in `floors/`; `buildS1Layout(k, o, TOWERS_AMPLIOS)` builds them with today's tree rules. The exact scene of that day
 * is the git branch `edificios-amplios`.
 */
export const TOWERS_AMPLIOS: readonly TowerSpec[] = [
  {
    id: "servicios",
    building: "Servicios",
    x: ring("servicios", 100).x,
    z: ring("servicios", 100).z,
    size: { x: 40, z: 38 },
    quarter: 0,
    firstY: FIRST_Y,
    tipGap: 10,
    tip: "Frutales en maceta",
    source: `${S.csTowers}; ${S.csFloors}`,
    floors: [
      F("Restaurante", "Cocina abierta en el centro y el comedor gourmet para 30 en su anillo", "restaurante"),
      F("Hospital: urgencias y ambulatorio", "Urgencias, consultas, observación y maternidad", "hospital-urgencias"),
      F("Hospital: quirófanos y UCI", "Quirófanos, UCI, aislamiento y recuperación", "hospital-quirofanos"),
      F("Hospital veterinario", "Para animales de todo tamaño, con anillo de grandes animales", "hospital-veterinario"),
      F("Cría", "Sala de crías del hielo: recintos, cocina de leche y almacén", "cria"),
      F("Carne cultivada", "Laboratorio: carne para los depredadores sin matar animales, y el almacén de raciones", "carne-cultivada"),
      F("Sala de asambleas", "Donde se reúne el santuario", "asambleas"),
      F("Sala de guardia", "El piso libre del nivel 4: la guardia y sus puestos", "guardia"),
    ],
  },
  {
    id: "entrenamiento",
    building: "Entrenamiento",
    // 20 m west of its old place (2026-11-20): with its yoga in 8 small floors its branches reach Servicios' otherwise.
    x: ring("entrenamiento", 40).x,
    z: ring("entrenamiento", 40).z,
    size: { x: 36, z: 26 },
    quarter: 1,
    firstY: FIRST_Y,
    tipGap: 10,
    tip: "Frutales en maceta",
    source: `${S.csTowers}; ${S.csFloors}; docs/yoga-pisos.md, piso-aula.md y piso-musica.md de Cold Sanctuary; aulas y salas de música rehechas (floors/musica-aulas.ts)`,
    floors: [
      F("Gimnasio", "Máquinas de placas (30) y peso libre", "gimnasio-0"),
      F("Cardio y zona libre", "Cintas, elípticas, escaladoras, bicis, remos, esterillas y sacos", "cardio"),
      F("Calistenia", "Parque de calistenia: barras, anillas, paralelas, monkey bars y bandera", "calistenia"),
      F("Parkour", "Sala de parkour: muros, lache, cajones, barandillas y bloques", "parkour"),
      F("Crossfit", "Box de crossfit: rig, plataformas, remos, bicis, skiergs, trineo y kettlebells", "crossfit"),
      F("Yoga Hatha: sala occidental (1)", "Una clase: 8 esterillas, tarima del maestro y altar", "yoga-hatha-occidental-1"),
      F("Yoga Hatha: sala tradicional (1)", "Una clase: 8 durries de algodón, tarima con asiento kusha, altar con lámparas y kund", "yoga-hatha-tradicional-1"),
      F("Yoga Hatha: sala occidental (2)", "Una clase: 8 esterillas, tarima del maestro y altar", "yoga-hatha-occidental-2"),
      F("Yoga Hatha: sala tradicional (2)", "Una clase: 8 durries de algodón, tarima con asiento kusha, altar con lámparas y kund", "yoga-hatha-tradicional-2"),
      F("Yoga Ashtanga: sala occidental (1)", "Una clase: 8 esterillas, tarima del maestro y altar", "yoga-ashtanga-occidental-1"),
      F("Yoga Ashtanga: sala tradicional (1)", "Una clase: 8 durries de algodón, tarima con asiento kusha, altar con lámparas y kund", "yoga-ashtanga-tradicional-1"),
      F("Yoga Ashtanga: sala occidental (2)", "Una clase: 8 esterillas, tarima del maestro y altar", "yoga-ashtanga-occidental-2"),
      F("Yoga Ashtanga: sala tradicional (2)", "Una clase: 8 durries de algodón, tarima con asiento kusha, altar con lámparas y kund", "yoga-ashtanga-tradicional-2"),
      F("Estudio de ballet grande", "15 × 12 m: suelo flotante, espejos con barra doble, barras del centro, piano y vestuario", "ballet-grande"),
      F("Estudio de ballet pequeño", "12 × 10 m: suelo flotante, espejos con barra doble, barras del centro y piano", "ballet-pequeno"),
      F("Dojo de karate", "Tatami de 8 × 8 m, makiwaras y kamiza", "dojo-karate"),
      F("Gimnasio de kickboxing", "Ring, sacos pesados y pera", "dojo-kickboxing"),
      F("Sala de MMA", "Octógono y tapiz de grappling", "dojo-mma"),
      F("Dojo de judo", "Tatami de 10 × 10 m y kamiza", "dojo-judo"),
      // Classrooms and music rooms, each its own floor and two to a side (Berón 2026-11-20).
      F("Aula de matemáticas", "24 pupitres, material manipulativo y vitrina de poliedros", "aula-matematicas"),
      F("Aula de lengua y literatura", "24 pupitres, biblioteca de aula y rincón de lectura", "aula-lengua"),
      F("Laboratorio de ciencias", "5 mesas de laboratorio, mesa de demostración con vitrina de gases, esqueleto y colecciones", "aula-ciencias"),
      F("Aula de historia y geografía", "24 pupitres, globo, mapamundi, línea del tiempo y objetos del mundo", "aula-historia"),
      F("Laboratorio de idiomas", "24 puestos con auriculares y pantalla", "aula-idiomas"),
      F("Taller de arte", "Caballetes, mesas de dibujo, fregadero, torno y horno de cerámica", "aula-arte"),
      F("Sala de estudio y biblioteca", "Biblioteca, mesas de estudio y ordenadores", "aula-estudio"),
      F("Música: sala de ensayo", "Batería, amplificadores, piano de escenario, voces y paredes tratadas", "musica-ensayo"),
      F("Música: estudio de grabación", "Sala de control, sala de grabación con piano de cola y batería, y cabina de voz", "musica-estudio"),
      F("Música: cabinas de estudio", "4 cabinas insonorizadas con piano vertical", "musica-cabinas"),
      F("Música: sala de orquesta", "Podio, 19 atriles de cuerda en arcos, timbales, percusión, arpa y contrabajos", "musica-orquesta"),
      F("Música: auditorio", "Escenario con piano de cola, torres de sonido, 60 butacas en gradas y control de sala", "musica-auditorio"),
    ],
  },
  {
    id: "ciencias",
    building: "Ciencias",
    x: ring("ciencias", -80).x,
    z: ring("ciencias", -80).z,
    size: { x: 32, z: 20 },
    quarter: 1,
    firstY: FIRST_Y,
    tipGap: 10,
    tip: "Frutales en maceta",
    source: `${S.csTowers}; ${S.csFloors}; docs/plano-edificios.md (2026-11-05: Física y la Central se mudaron al sitio nuclear)`,
    floors: [
      F("Química: síntesis", "Síntesis", "quimica-sintesis"),
      F("Química: análisis", "Análisis", "quimica-analisis"),
      F("Biología: cultivo", "Cultivo, con la fachada de fotobiorreactores", "biologia-cultivo"),
      F("Biología: molecular", "Biología molecular", "biologia-molecular"),
      F("Informática", "El clúster de IA local", "informatica"),
      F("", "Piso libre"),
      F("", "Piso libre"),
      F("", "Piso libre"),
    ],
  },
  {
    id: "produccion",
    building: "Producción",
    x: ring("produccion", -140).x,
    z: ring("produccion", -140).z,
    size: { x: 26, z: 20 },
    quarter: 1,
    firstY: FIRST_Y,
    tipGap: 4,
    tip: "Frutales en maceta",
    source: `${S.csTowers}; ${S.csFloors}; docs/produccion-maquinaria.md`,
    floors: [
      F("Construcción", "Maquinaria, material, herramientas y taller de obra", "construccion"),
      F("Mecánica", "Taller de vehículos y máquinas", "mecanica"),
      F("Estudio textil", "Telares, rueca, lanas, tintes, corte y costura", "textil"),
      F("Huerto vertical (1)", "Estantes de cultivo LED", "huerto-vertical-1"),
      F("Huerto vertical (2)", "Estantes de cultivo LED", "huerto-vertical-2"),
      F("Garaje del submarino", "El submarino de obra", "garaje-submarino"),
    ],
  },
  {
    id: "campos",
    building: "Árbol de los Campos",
    x: ring("campos", -20).x,
    // 30 m north of its old place (2026-11-20): Entrenamiento's yoga floor at the end of its south branch reached it.
    z: ring("campos", -20).z,
    size: { x: 32, z: 32 },
    quarter: 0,
    firstY: FIRST_Y,
    tipGap: 4,
    tip: "Cultivos",
    source: `${S.csTree}; docs/edificio-arbol.md de Cold Sanctuary`,
    floors: [
      F("Bosque comestible (P1)", "Dosel, árboles bajos, bananos, trepadoras, hongos y herbáceas", "campos-bosque-1"),
      F("Bambusal (P2)", "Guadua y cáñamo para construir", "campos-bambusal"),
      F("Huerto", "El huerto: una franja de 24 × 9 m del piso 5", "campos-huerto"),
      F("Bosque comestible (P6)", "Los otros árboles del dosel", "campos-bosque-2"),
    ],
  },
  {
    id: "residencia",
    building: "Residencia",
    x: ring("residencia", 160).x,
    // 13 m further south than it was: its floors crossed corners of Producción's and, with the wider trunks (paso.ts),
    // of Campos' (reglas.test.ts).
    z: ring("residencia", 160).z,
    size: { x: 40, z: 38 },
    quarter: 0,
    firstY: FIRST_Y,
    tipGap: 4,
    tip: "Frutales en maceta",
    source: S.csResidence,
    floors: [
      F("Plaza de la Residencia", "La plaza, el ring de almohadas y el aula", "residencia-plaza"),
      F("Habitaciones (1)", "7 habitaciones", "habitaciones-1"),
      F("Habitaciones (2)", "7 habitaciones", "habitaciones-2"),
      F("Habitaciones (3)", "7 habitaciones", "habitaciones-3"),
      F("Habitaciones (4)", "7 habitaciones", "habitaciones-4"),
      F("Habitaciones (5)", "2 habitaciones", "habitaciones-5"),
    ],
  },
];

/**
 * The buildings for the people there are now (Berón 2026-11-21: «se va a reconstruir los edificios en base a los
 * miembros actuales con la idea de que muy pocas veces van a coincidir todos en el mismo piso»): 24 floors instead of
 * 63, every one the kitchen's 40 × 40 m (Berón 2026-11-22: «el tamaño base de los pisos era el mismo que el de cocina»),
 * rooms joined by affinity and hours (Berón 2026-11-22: «fusionar pisos por afinidad»): the gym on its whole floor,
 * calisthenics with parkour and crossfit, the four fighting arts, yoga and music with ballet and the social dances, the assembly hall with
 * the watch, one hospital, cría with the cultured meat, both labs on one floor, mechanics with the submarine's garage,
 * textiles with the vertical farm, the classroom in the Residencia's plaza. Straight out of the trunk, two to a level on
 * opposite sides (reglas.md §2.7).
 */
export const TOWERS_PREVIOS: readonly TowerSpec[] = [
  {
    ...TOWERS_AMPLIOS[0]!,
    source: `${S.csTowers}; ${S.csFloors}; pisos reducidos a los miembros actuales (Berón 2026-11-21)`,
    floors: [
      F("Restaurante", "Cocina abierta en el centro y el comedor gourmet para 30 en su anillo", "restaurante"),
      F("Hospital", "Urgencias, consultas, paritorios, 2 quirófanos, UCI y aislamiento; las camas en su anillo", "hospital"),
      F("Hospital veterinario", "Para animales de todo tamaño, con anillo de grandes animales", "hospital-veterinario"),
      F("Cría y carne cultivada", "Recintos de crías, cocina de leche y el laboratorio de carne para los depredadores", "cria-carne-cultivada"),
      F("Asambleas y guardia", "La sala donde se reúne el santuario y, junto a la puerta, la sala de guardia", "asambleas-guardia"),
    ],
  },
  {
    ...TOWERS_AMPLIOS[1]!,
    source: `${S.csTowers}; ${S.csFloors}; un piso por actividad para los miembros actuales (Berón 2026-11-21)`,
    floors: [
      F("Gimnasio", "Dos o tres máquinas de cada tipo, peso libre, abdominales, spinning y cardio, en todo el piso", "gimnasio"),
      F("Calistenia, parkour y crossfit", "Barras, anillas, muros y cajones delante; el box de crossfit detrás", "funcional"),
      F("Combate", "Judo, karate, kickboxing y MMA, una sala por cuarto", "combate"),
      F("Salas", "Yoga y música delante; detrás el ballet junto a la sala de bailes (salsa, bachata, merengue, reguetón…)", "salas"),
    ],
  },
  {
    ...TOWERS_AMPLIOS[2]!,
    floors: [
      F("Laboratorios", "Química (síntesis y análisis) delante y biología (cultivo y molecular) detrás", "laboratorios"),
      F("Informática", "El clúster de IA local", "informatica"),
    ],
  },
  {
    ...TOWERS_AMPLIOS[3]!,
    floors: [
      F("Construcción", "Maquinaria, material, herramientas y taller de obra", "construccion"),
      F("Mecánica y garaje", "El taller de vehículos y máquinas delante y el submarino de obra detrás", "mecanica-garaje"),
      F("Textil y huerto", "Telares, rueca, tintes y costura delante; los estantes de cultivo LED detrás", "textil-huerto"),
    ],
  },
  TOWERS_AMPLIOS[4]!,
  TOWERS_AMPLIOS[5]!,
];

/** Each tree's category (organizacion.ts): its id is its kind. */
const CATEGORIA: Readonly<Record<string, Categoria>> = { servicios: "servicios", entrenamiento: "entrenamiento", ciencias: "ciencias", produccion: "produccion", campos: "campos", residencia: "vivienda" };

/**
 * THE FLOORS' TAGS (Berón 2026-11-24: «los pisos deberían tener marcas que nos digan si eran mixtos o puros»): what
 * shares each floor and how much of it each needs (1 = the whole floor). Floors not listed are pure: one component, the
 * whole floor, of their tree's category.
 */
export const PISO_TAGS: Readonly<Record<string, readonly Componente[]>> = {
  "asambleas-guardia": [
    { id: "asambleas", nombre: "Sala de asambleas", categoria: "servicios", cuota: 0.75 },
    { id: "guardia", nombre: "Sala de guardia", categoria: "servicios", cuota: 0.25 },
  ],
  "cria-carne-cultivada": [
    { id: "cria", nombre: "Cría", categoria: "servicios", cuota: 0.6 },
    { id: "carne-cultivada", nombre: "Carne cultivada", categoria: "ciencias", cuota: 0.4 },
  ],
  funcional: [
    { id: "calistenia", nombre: "Calistenia", categoria: "entrenamiento", cuota: 0.35 },
    { id: "parkour", nombre: "Parkour", categoria: "entrenamiento", cuota: 0.3 },
    { id: "crossfit", nombre: "CrossFit", categoria: "entrenamiento", cuota: 0.35 },
  ],
  combate: ["Judo", "Karate", "Kickboxing", "MMA"].map((n) => ({ id: n.toLowerCase(), nombre: n, categoria: "entrenamiento" as const, cuota: 0.25 })),
  salas: ["Yoga", "Música", "Ballet", "Bailes sociales"].map((n) => ({ id: n.toLowerCase(), nombre: n, categoria: "entrenamiento" as const, cuota: 0.25 })),
  laboratorios: [
    { id: "quimica", nombre: "Química", categoria: "ciencias", cuota: 0.5 },
    { id: "biologia", nombre: "Biología", categoria: "ciencias", cuota: 0.5 },
  ],
  // The great simulation tank joins the computing floor (Berón 2026-11-24: «la máquina de simulación podría pasar a
  // compartir área con la informática»).
  informatica: [
    { id: "informatica", nombre: "Informática", categoria: "ciencias", cuota: 0.8 },
    { id: "simulacion", nombre: "Máquina de simulación", categoria: "ciencias", cuota: 0.15 },
  ],
  "mecanica-garaje": [
    { id: "mecanica", nombre: "Mecánica", categoria: "produccion", cuota: 0.5 },
    { id: "garaje-submarino", nombre: "Garaje del submarino", categoria: "produccion", cuota: 0.5 },
  ],
  "textil-huerto": [
    { id: "textil", nombre: "Textil", categoria: "produccion", cuota: 0.5 },
    { id: "huerto-vertical", nombre: "Granja vertical", categoria: "campos", cuota: 0.5 },
  ],
  // The Residencia with its castles round the pillow ring (castillos.ts): what it needs is the crown's square.
  "residencia-plaza": [{ id: "residencia", nombre: "Residencia: castillos y ring de almohadas", categoria: "vivienda", cuota: CROWN_AREA_M2 / 1600 }],
  ...Object.fromEntries([1, 2, 3, 4, 5].map((i) => [`habitaciones-${i}`, [{ id: `habitaciones-${i}`, nombre: `Habitaciones (${i})`, categoria: "vivienda" as const, cuota: 1 }]])),
};

/** A floor's tags (its listed components, or one of its tree's category). */
export function pisoTag(t: Pick<TowerSpec, "id">, f: { readonly name: string; readonly furnish?: string }): PisoTag {
  const id = f.furnish ?? f.name;
  return { id, componentes: PISO_TAGS[id] ?? [{ id, nombre: f.name, categoria: CATEGORIA[t.id] ?? "servicios", cuota: 1 }] };
}

/** A tree's tags (Berón: «los edificios-árbol nos deberían decir a qué categoría pertenecen y su cantidad de pisos»). */
export const edificioTag = (t: TowerSpec): EdificioTag => ({ id: t.id, nombre: t.building, pisos: t.floors.map((f) => pisoTag(t, f)), ...(t.cima ? { cima: { id: t.cima.furnish, componentes: PISO_TAGS[t.cima.furnish] ?? [] } } : {}) });

/** What the crowns built by the rules are: the component's crown floor. */
const CIMAS: Readonly<Record<string, NonNullable<TowerSpec["cima"]>>> = {
  "residencia-cima": { name: "Residencia (cima)", desc: "Cuatro castillos con sus aposentos y toboganes alrededor del ring de almohadas, el aula, la lectura, la cocina compartida y el jardín", furnish: "residencia-cima" },
};

/**
 * The trees as the reorganisation rules leave them (organizacion.ts `reorganizar`, Berón 2026-11-24: «quizás por
 * cálculos?»): from `TOWERS_PREVIOS` (the buildings before the change), a component that no longer fits a floor goes up
 * to its tree's crown with its floors, and a tree left with only its crown hands it to the tree with the fewest floors.
 * What was done is in `REORGANIZACION`.
 */
function aplicar(previos: readonly TowerSpec[]): { towers: TowerSpec[]; hecho: string[] } {
  const r = reorganizar(previos.map(edificioTag));
  const towers: TowerSpec[] = [];
  for (const t of previos) {
    const e = r.edificios.find((q) => q.id === t.id);
    if (!e) continue;
    const keep = new Set(e.pisos.map((p) => p.id));
    const cima = e.cima ? CIMAS[e.cima.id] : undefined;
    towers.push({ ...t, floors: t.floors.filter((f) => keep.has(f.furnish ?? f.name)), ...(cima ? { cima } : {}) });
  }
  return { towers, hecho: r.hecho };
}
const APLICADO = aplicar(TOWERS_PREVIOS);
export const TOWERS: readonly TowerSpec[] = APLICADO.towers;
/** What the rules did to `TOWERS_PREVIOS`, in words. */
export const REORGANIZACION: readonly string[] = APLICADO.hecho;

/**
 * The wild families (BuildWildlifePopulation): species, nest and spread. The land ones where Cold Sanctuary has them, on
 * their moved caps; the marine ones in the sea by the caps' inner shores (T41). K8 (Berón 2026-12-16): the polar area is
 * Arctic; the land ones that do not live on a glacier (reindeer, musk oxen, hares, foxes and wolves) are on the ice-free
 * coast at both sides of the tongue (`isCoast`); the bear stays on the tongue and the ice. Cold Sanctuary's Antarctic
 * ones (Seal, Penguin, EmperorPenguin, SnowPetrel) are kept for a future biome (fauna/data/morfologia/guardadas-polo.ts)
 * and their Arctic pairs take their nests: the ringed seal, the Brünnich's guillemot and the ivory gull.
 */
export interface Nest {
  readonly species: string;
  readonly x: number;
  readonly z: number;
  readonly radius: number;
  readonly marine: boolean;
  /** T22: how many live here whatever the plan gives (the lone wolf, ours); it is not one of its species' families. */
  readonly fijo?: number;
}

const land = (species: string, x: number, z: number, radius: number): Nest => ({ species, ...onMovedCap(x, z), radius, marine: false });
/**
 * A marine family by the shore (T41, Berón 2026-12-09, D29: «quitases a los animales marinos del globo de agua y en su
 * lugar se paseen por las orillas de los casquetes e islas»): `off` m off the inner shore at `deg`, in the water
 * between the caps and the globe's foot (the globe's nozzle stands on the middle of the sea: whoever came up to breathe
 * or jumped there would be in it). Ours: where and how far; the test checks neither the ice nor the globe is in reach.
 */
const shore = (species: string, deg: number, off: number, radius: number): Nest => ({ species, ...junto(deg, off), radius, marine: true });
/** The lone wolf's territory (ours), on the east coast (K8; on the glacier tongue until then) among the reindeer and the hares. */
export const LOBO_SOLITARIO: Nest = { ...land("Wolf", -13, -176, 14), fijo: 1 };
/**
 * The pods of belugas (no life cycle; ours), by the inner shores too: at `deg`, `n` of them. K8: they take the place of
 * Cold Sanctuary's bottlenose dolphins (kept for a future biome: a temperate sea is not the Arctic's).
 */
export const BELUGAS: readonly { readonly deg: number; readonly off: number; readonly n: number; readonly name: string }[] = [
  { deg: 0, off: 20, n: 8, name: "Beluga de la orilla Este" },
  { deg: 240, off: 32, n: 6, name: "Beluga de la orilla del glaciar" },
];
export const NESTS: readonly Nest[] = [
  // N2 (Berón 2026-12-16: «la revisión de cada animal y packs/rebaños»): the polar bear lives alone, the she-bear with
  // her cubs (Polar_bear): three dens on the glacier tongue, apart, each a mother and her cub (were six in one).
  land("Bear", -180 + 19, -140, 12),
  land("Bear", -100, -100, 12),
  land("Bear", -140, -220, 12),
  // Whales: two families, by the shores of Norte and the glacier tongue (D82: out of reach of the globe's wider foot) (T41: none lives in
  // the globe any more). D175: at ×2 with no cap (30 m) they live a little farther off the ice (26 and 46 m; were 20 and 40).
  shore("Whale", 95, 26, 4),
  shore("RingedSeal", 35, 12, 6),
  shore("RingedSeal", 180, 12, 6),
  shore("RingedSeal", 300, 12, 6),
  shore("Whale", 240, 46, 6),
  // The guillemots where the Adélies were: a flock at the edge of the ice (Gaston & Hipfner 2000: in spring they gather
  // by thousands at the floe edge before the colonies open).
  land("Murre", 60, -22, 6),
  land("Murre", 66, -19, 6),
  shore("Orca", 285, 30, 12),
  shore("Walrus", 75, 20, 6),
  shore("Walrus", 330, 14, 6),
  // K8: on the ice-free coast (the west side: Pradera and Lomas; the east: Ladera and Delta), where each finds its food
  // (sedge meadows and willows; their hunters after them). Where: ours, inside the coast's land (glaciar.test.ts).
  land("Reindeer", -22, -158, 10),
  land("Reindeer", 5, -185, 10),
  land("MuskOx", -217, -100, 10),
  land("ArcticHare", -226, -118, 8),
  land("ArcticHare", 23, -170, 8),
  land("ArcticFox", -31, -185, 6),
  land("Wolf", -223, -223, 8),
  // T22 (Berón 18:31): a lone wolf, apart from the pack (young wolves leave theirs and roam alone until they find a mate
  // and found their own: Mech & Boitani 2003, Wolves, cap. 1). The friendly duel's weakest challenge (data/poderosos.ts).
  LOBO_SOLITARIO,
];
export const NESTS_SOURCE = `${S.csFauna}; ${S.csTerritory}`;

/** Cold Sanctuary's species → the catalogue's model (K8: the Arctic ones; the kept ones, in guardadas-polo.ts). */
export const SPECIES_MODEL: Readonly<Record<string, string>> = {
  Bear: "oso-polar",
  Whale: "ballena",
  RingedSeal: "foca-anillada",
  Murre: "arao",
  Orca: "orca",
  Walrus: "morsa",
  Reindeer: "reno",
  MuskOx: "buey-almizclero",
  ArcticHare: "liebre-artica",
  ArcticFox: "zorro-artico",
  Wolf: "lobo-artico",
  IvoryGull: "gaviota-marfil",
};

/** The staff in its fixed order (WorkdayDirector.Staff); «Player» is Kushal there, Doménica here. */
export const STAFF: readonly string[] = [
  "Linduarda", "Lizmibet", "Goluis", "Panterilia", "Gohageneis", "Irosene", "JefeConstruccion", "Andrea",
  "Nesvitor", "Amykhuz", "Karen", "Alicita", "Ducristin", "Josedrilo", "Maite", "Shalva", "Adaguchi",
  "Gallarle", "Julian", "Fausto",
  "David", "Adonis", "Yulo", "Lale", "Ivelyna", "Luciana", "Malena",
  "Consol", "Fernando",
  // Not in WorkdayDirector.Staff but in Cold Sanctuary all the same (Berón 2026-11-19: «todos los humanos»): Kushal (its
  // player), the Magnate (Nevaeh here), Sadhguru (MakeCharacter, yoga teacher) and Neo, Ducristin and Gallarle's child
  // (1,23 m in the exported scene, Enfermeria_AUTO/Neo; their room is «Ducristin, Gallarle y Neo»).
  "Kushal", "Nevaeh", "Sadhguru", "Neo",
];
export const STAFF_SOURCE = S.csStaff;
