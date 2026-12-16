import { fact } from "./sources";
import type { Floor, Solid, Water, WalkWorld } from "../domain/walk";
import type { Recinto } from "../domain/vuelo-esferas";
import { fondoReino, umbralBajada } from "../domain/umbral-zonas";

/**
 * THE 3 IN TWO SCENES (D110–D112, T88; Berón 2026-12-12: «el reino de las nubes (arriba: los pisos y el nacimiento de la
 * abeja) y la isla bajo las nubes… No es posible volar de una a otra porque la distancia es colosal»). The same scene code
 * (`aerial-sanctuary.ts`) loads one ZONE or the other (src/nivel-escena.ts, like the level): the kingdom of the clouds at
 * ~40 km, with the floors, the structures that were on clouds and the bee; or the island, the Galápagos island at sea
 * level with the layer of clouds over it. Both keep the same plan (the floors' crown is still round the summit's x, z): a
 * zone is only what is drawn and walked. The sea of clouds is the door between them, both ways, with its question.
 */
export type ZonaS3 = "reino" | "isla";

/**
 * The kingdom (D111): its floors at ~40 km, the highest real height people reached (Alan Eustace, 41 422 m, 2014, récord
 * de la FAI; Felix Baumgartner, 38 969 m, 2012): the upper stratosphere, the sky black by day with the Sun, the Earth's
 * curve on the horizon and, far below, a flat sea of clouds with gaps where the sea shows. The air at 1 atm round the
 * floors is FICCIÓN (Cold Sanctuary's magic membrane, as the 2's bubbles); outside it, the real air of 40 km.
 */
export const REINO = {
  alturaM: fact(40000, "real", "FAI, récords de paracaidismo de gran altura: Alan Eustace, 41 422 m (2014); Felix Baumgartner (Red Bull Stratos), 38 969 m (2012)", "el reino, a ~40 km: lo más alto real con personas (nuestro: la cifra redonda)"),
  /** The scene's height (m) that is at `alturaM`: the floors' middle height (400–470 m in the plan). */
  yBase: 435,
  /** The sea of clouds' top, m over the sea (D111: «el mar de nubes (~12 km)»): the tops of deep layers and anvils reach the tropopause, 12–16 km in the tropics. */
  marNubesM: fact(12000, "real", "OMM, Atlas Internacional de Nubes (2017), «Cumulonimbus», «Cirrostratus»: las cimas llegan a la tropopausa, 12–16 km en el trópico", "una capa plana con cima a 12 km: nuestro"),
  /** How much of the sea of clouds is gap (the sea seen through it), 0–1 (nuestro). */
  huecos: 0.22,
} as const;

/**
 * THE SEA OF CLOUDS' PATTERN, ONE FOR BOTH ZONES (D142, T109): from the kingdom its top is seen (adapters/three/reino-cielo.ts
 * `CieloReino`), from the island its base (`capaNubesIsla`): the same cells and the same gaps over the same plan, so a gap
 * seen from above is a gap seen from below. Value noise (fbm) in km over the Earth: cells of ~22 km with detail of ~4 km;
 * cloud where the noise passes `REINO.huecos + borde`. Nuestro (the pattern); its kinds and heights, real (nubes.md).
 */
export const MAR_DE_NUBES = { celdaKm: 22, detalleKm: 4, peso: 0.75, borde: 0.18 } as const;

/**
 * D142 (T109; Berón 2026-12-14: «el cielo de la isla está raro, ¿es realista? ¿Por qué no es de nubes como el mar de
 * nubes?»): HOW THE LAYER LOOKS FROM BELOW. A sheet with its base at 10,8 km and its top at 12 km in the tropics is
 * altostratus reaching the high étage (WMO: altostratus is a middle cloud that often extends higher; in the tropics the
 * middle étage goes from 2 to 8 km and the high one from 6 to 18): from below, a grey or bluish sheet, striated, fibrous
 * or uniform, with parts thin enough to show the Sun as through ground glass, without halo (WMO, «Altostratus»;
 * «translucidus»). Under an overcast sky the light is diffuse and the sky is brightest overhead: three times brighter at
 * the zenith than at the horizon (the CIE standard overcast sky, Moon y Spencer 1942: L(θ) = Lz (1 + 2 sen θ) / 3).
 * Where the sea of clouds has its gaps (`REINO.huecos`), the deep blue of the sky at 12 km shows through.
 */
export const CIELO_ISLA = {
  nube: fact("altoestrato translúcido que llega al piso alto: una lámina gris o azulada, estriada o uniforme, con partes que dejan ver el Sol como a través de un vidrio esmerilado, sin halo", "real", "OMM, Atlas Internacional de Nubes (2017), «Altostratus» y «Translucidus»: https://cloudatlas.wmo.int/en/altostratus-as.html; los pisos en el trópico (medio, 2–8 km; alto, 6–18 km): https://cloudatlas.wmo.int/en/clouds-definitions.html"),
  luminancia: fact("L(θ) = Lz (1 + 2 sen θ) / 3: el cénit, tres veces más claro que el horizonte", "real", "CIE S 011/E:2003 (ISO 15469), cielo cubierto normalizado; Moon y Spencer (1942), «Illumination from a non-uniform sky», Illuminating Engineering 37: 707–726"),
} as const;

/** The kingdom's height over the sea (m) at the scene's height `y`. */
export const alturaReino = (y: number): number => REINO.alturaM.value + (y - REINO.yBase);
/** The scene's height at height `h` m over the sea, in the kingdom. */
export const yReino = (h: number): number => REINO.yBase + (h - REINO.alturaM.value);

/**
 * THE LAYER OF CLOUDS OVER THE ISLAND (D112: «En la isla, la capa de nubes también existe»): the underside of the same
 * sea of clouds, at the island's scale (the mountain's heights are 1:9, data/bioma-island.ts): its base at 1 200 m of the
 * scene (10,8 km real at 1:9) and its top at 1 333 m (12 km). Flying up to its base she is asked whether to go up to the
 * kingdom. Its gaps show the sky. Nuestro (the heights, from the 1:9 scale).
 */
export const CAPA_ISLA = { base: 1200, cima: 1333, escala: 9 } as const;

/** Where one lands in each zone when arriving through the door (the way point, data/layout.ts). */
export const LLEGADA: Readonly<Record<ZonaS3, string>> = {
  // The crown of Ciencias, the campus's middle (the residence and the classroom): the kingdom's start.
  reino: "ciencias:cima:rellano",
  // The apron of the mountain's south face, where one took off to the clouds.
  isla: "entrenamiento:despegue",
};

/** The way one comes into a zone: by the door from above (falling, then gliding down) or from below (flying up). */
export type LlegadaZona = "cayendo" | "subiendo" | "mapa";

/**
 * Which zone a thing at (x, y, z) belongs to: high in the sky (over 280 m) and well clear of the mountain's ground
 * there (60 m), the kingdom; the rest, the island. `suelo`: the island's ground height there (undefined over the sea).
 */
export function zonaDePunto(p: { readonly x: number; readonly y: number; readonly z: number }, suelo: (x: number, z: number) => number | undefined): ZonaS3 {
  if (p.y < 280) return "isla";
  const g = suelo(p.x, p.z);
  return g !== undefined && p.y < g + 60 ? "isla" : "reino";
}

/** The islands (data/layout.ts) whose areas are all the island's: the mountain and the glacier. */
const ISLAS_DE_LA_ISLA = new Set(["bioma", "glaciar"]);

/** Which zone an area is in (its island, or its middle). */
export function zonaDeArea(a: { readonly island: string; readonly centre: { readonly x: number; readonly y: number; readonly z: number } }, suelo: (x: number, z: number) => number | undefined): ZonaS3 {
  return ISLAS_DE_LA_ISLA.has(a.island) ? "isla" : zonaDePunto(a.centre, suelo);
}

/**
 * D118, D119 (T93; Berón 2026-12-12: «fuera cualquier alfombra o transporte que no sea el cohete, porque todos sus miembros
 * vuelan»; «la pista y el Il-76 se van con él [el entrenamiento, al 2]»): what the 3 no longer has, in either zone. Its
 * data stay in the plan (the posts' tests and sanctuary 2's training read them: T95); the 3 neither draws nor walks it.
 */
export const RETIRADO_S3 = {
  /** Props not drawn: the helipads, the carpet pads, the navigation machines (the helicopter's and carpets' map) and the Il-76. */
  props: ["helideck", "carpet-pad", "nav-machine", "il76"] as readonly string[],
  /**
   * Areas gone: the runway on its roll cloud, the helipads and the carpets' air dock. T113 (D141): the island's helipad
   * too, whose deck was still walked on though not drawn (the binding test, tasks/application/ligado.test.ts, found it).
   */
  areas: ["glaciar:pista", "glaciar:helipuerto", "entrenamiento:helipuerto", "muelle:muelle", "lanzadera:helipuerto", "plataforma:helipuerto", "bioma:helipuerto"] as readonly string[],
  /** The structures' clouds gone with them (pisos-nube.ts): the runway's roll cloud and the air dock's. */
  estructuras: ["pista", "muelle"] as readonly string[],
  /** Machines gone: the helicopter's navigation map on each island. */
  maquinas: (m: { readonly id: string; readonly kind: string }): boolean => m.kind === "navegacion" || m.kind === "alfombra",
  /**
   * Inert (nuestro): post 6, the Il-76's parabolic flight, needs the runway: its machine stays in the data (the 13
   * posts' tests) but is not offered in the 3; sanctuary 2's training replaces it with the NBL (D119, T95).
   */
  inertes: ["glaciar-avion"] as readonly string[],
} as const;

/** Whether an area is gone from the 3 (D118, D119). */
export const areaRetirada = (id: string): boolean => RETIRADO_S3.areas.some((a) => id === a || id.startsWith(`${a}:`));

/**
 * O7b: on the island the sea reaches this far from the plan's middle (m; before, 4 km): out to its protection, the
 * waterspouts (protecciones/data/protecciones.ts `LIMITE_ISLA`), so she always swims into them, never off the sea's
 * edge. Only the island's world: the plan's sea (data/layout.ts) keeps its 4 km (the 2's hall is beyond it).
 */
export const MAR_ISLA_M = 11000;

/**
 * The walk world of one zone: only what is in it (floors and waters by their area's zone or their place; solids by their
 * place), less what is gone (D118, D119). In the kingdom, no ground (the mountain is the island's), no sea, and under it
 * all a floor of the VOID (`reino:vacio`: the kingdom's membrane, FICCIÓN), `UMBRAL_ZONAS.fondoM` under the door's
 * threshold (D156, T118, domain/umbral-zonas.ts): as low as she may fly or fall; under the threshold the door is offered.
 */
export function mundoDeZona(w: WalkWorld, zona: ZonaS3, zonaArea: (area: string) => ZonaS3 | undefined, suelo: (x: number, z: number) => number | undefined): WalkWorld {
  const mid = (q: { x0: number; x1: number; z0: number; z1: number }, y: number) => ({ x: (q.x0 + q.x1) / 2, y, z: (q.z0 + q.z1) / 2 });
  const de = (area: string, p: { x: number; y: number; z: number }) => (zonaArea(area) ?? zonaDePunto(p, suelo)) === zona && !areaRetirada(area);
  const floors: Floor[] = w.floors.filter((f) => de(f.area, mid(f, f.y)));
  const waters: Water[] = w.waters
    .filter((q) => (zona === "isla" ? q.id === "mar" || de(q.area, mid(q, q.yTop)) : q.id !== "mar" && de(q.area, mid(q, q.yTop))))
    .map((q) => (q.id === "mar" ? { ...q, x0: Math.min(q.x0, -MAR_ISLA_M), x1: Math.max(q.x1, MAR_ISLA_M), z0: Math.min(q.z0, -MAR_ISLA_M), z1: Math.max(q.z1, MAR_ISLA_M) } : q));
  const solids: Solid[] = w.solids.filter((s) => zonaDePunto(mid(s, s.y1), suelo) === zona);
  if (zona === "isla") return { floors, waters, solids, ...(w.grounds ? { grounds: w.grounds } : {}) };
  const w2 = { floors, waters, solids };
  floors.push(vacio(umbralBajada(w2)));
  return w2;
}

const vacio = (umbral: number): Floor => ({ id: "reino:vacio", x0: -80000, x1: 80000, z0: -80000, z1: 80000, y: fondoReino(umbral), area: "reino:vacio" });

/**
 * D156 (T118): the kingdom's door threshold, from its walk world as it is now (with what was added after `mundoDeZona`,
 * the molinos), and its void's floor moved to match. Returns the threshold, scene m.
 */
export function ajustarFondo(w: WalkWorld): number {
  const floors = w.floors as Floor[];
  const u = umbralBajada(w);
  const i = floors.findIndex((f) => f.area === "reino:vacio");
  if (i >= 0) floors[i] = vacio(u);
  return u;
}

/** The door's question (D112), as the corner message says it, and the orange button's word. */
export const PUERTA: Readonly<Record<ZonaS3, { readonly pregunta: string; readonly boton: string; readonly no: string }>> = {
  reino: { pregunta: "¿Bajar a la isla?", boton: "Bajar", no: "Volver al reino" },
  isla: { pregunta: "¿Subir al reino de las nubes?", boton: "Subir", no: "Seguir volando" },
};


/**
 * Where planned flights may go in a zone (T94, pending from T88): in the kingdom there is no mountain, so its flights
 * neither feel the island's ground nor climb to the cruise over the summit (570 m): they go straight and round what has
 * no door (the bee's sphere, D120). The island keeps the plan's (its mountain is there).
 */
export const recintoDeZona = (R: Recinto, zona: ZonaS3 | undefined): Recinto => {
  if (zona !== "reino") return R;
  const { suelo: _s, crucero: _c, ...resto } = R;
  return resto;
};
