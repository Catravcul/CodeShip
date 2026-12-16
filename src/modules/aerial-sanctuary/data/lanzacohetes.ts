import type { Rect, Solid } from "../domain/walk";
import type { ElevatedThing, HeightRule, PadHeight } from "../domain/launch-height";
import { alturaDeLaPlataforma, atmosferaDebajo } from "../domain/lanzamiento-alto";
import { buildTowers, type TowersLayout } from "@modules/sanctuary-one/data/layout";
import type { TowerSpec } from "@modules/sanctuary-one/data/site";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";
import { FALCON9_CREW, TREE } from "./facts";
import { REINO } from "./reino-nubes";
import { fact } from "./sources";
import { PISOS_39A_RECEPCION } from "./recepcion-s6";
import { ESCALA_MOLINO, recorteReino } from "./molinos-arbol";

/**
 * THE LAUNCH PAD OF THE 3, A WATER TREE-BUILDING AT TRUE SIZE (D116, T91; Berón 2026-12-12: «la plataforma también es un
 * edificio-árbol con relleno de agua… despegar desde 40 km sale del 99 % de la atmósfera»). In the kingdom of the clouds
 * (~40 km), on its colossal cloud: two columns that are sanctuary 1's tree-buildings (`buildTowers`, the same code: a
 * trunk of water with its acrylic, the wooden frame, the branches to the fruit tips, the black base and the door with
 * its masks), with their roofs under the pad's deck; on the deck, LC-39A at true size for the Falcon 9 and the Crew
 * Dragon of phase 6: the fixed service structure with the crew access arm, the launch mount over the flame trench with
 * its deflector, and the deluge. The deck stands by Cold Sanctuary's height rule (≥ the tallest thing round it + 30 m)
 * and at least 300 m from every floor (LaunchHeightRule.MinDistance).
 */

const NASA_LC39 = "NASA KSC, ficha «Launch Complex 39» (FS-2008, LC39-08): torre fija (FSS) de 347 pies hasta la punta del pararrayos; trinchera de llamas de 490 × 58 × 42 pies con su deflector en V de acero y hormigón refractario; depósito del agua de supresión de sonido de 290 pies y 300 000 galones, con su pico de 900 000 galones por minuto 9 s después del despegue: https://www3.nasa.gov/centers/kennedy/pdf/167416main_LC39-08.pdf";
const SPACE_ARM = "Space.com (2018), el brazo de acceso de la tripulación de la 39A, al nivel de 265 pies de la torre, de unos 25 m: https://www.space.com/41631-spacex-new-astronaut-walkway-launch-pad.html";
const FT = 0.3048;
const GAL = 0.003785411784;

/** LC-39A, the pad of the Crew Dragons (real). */
export const LC39A = {
  /** The fixed service structure, from the pad to its lightning mast's tip, m (347 ft). */
  torreM: fact(Math.round(347 * FT * 10) / 10, "real", NASA_LC39, "347 pies del suelo de la plataforma a la punta del pararrayos"),
  /** The crew access arm's level on the tower, m over the pad (265 ft). */
  brazoM: fact(Math.round(265 * FT * 10) / 10, "real", SPACE_ARM),
  /** The crew access arm's length, m. */
  brazoLargoM: fact(25, "real", SPACE_ARM, "aproximado"),
  /** The tower's side, m (nuestro: a square of 40 pies, como la torre de la Saturno V reformada). */
  torreLadoM: fact(12.2, "licencia", NASA_LC39, "la planta de la torre es nuestra"),
  /** The flame trench under the rocket: length, width and depth, m (490 × 58 × 42 ft). */
  trinchera: fact({ largo: Math.round(490 * FT * 10) / 10, ancho: Math.round(58 * FT * 10) / 10, hondo: Math.round(42 * FT * 10) / 10 }, "real", NASA_LC39),
  /** The deluge (sound suppression): its tank's height and water, its peak flow and when it peaks after liftoff. */
  diluvio: fact({ torreM: Math.round(290 * FT * 10) / 10, m3: Math.round(300000 * GAL), picoM3s: Math.round(((900000 * GAL) / 60) * 10) / 10, picoS: 9 }, "real", NASA_LC39, "las cifras de la era del transbordador; SpaceX lo usa con menos agua para el Falcon 9"),
} as const;

/** What others did launching from high up (real): the 99 % of the air is under 40 km. */
export const LANZAR_DESDE_ARRIBA = {
  pegasusM: fact(Math.round(39000 * FT), "real", "NASA (2016), CYGNSS: el L-1011 Stargazer suelta el Pegasus XL a 39 000 pies: https://science.nasa.gov/blogs/cygnss/2016/12/15/l-1011-reaches-deployment-altitude/"),
  rockoonM: fact(Math.round(70000 * FT), "real", "Wikipedia, «Rockoon»: el globo de prueba de Van Allen (1952) subió a 70 000 pies con el cohete colgado: https://en.wikipedia.org/wiki/Rockoon"),
  /** The highest bird seen: a Rüppell's vulture hit by an airliner over Abidjan, 1973. */
  aveMasAltaM: fact(11300, "real", "Laybourne (1974), «Collision between a vulture and an aircraft at an altitude of 37,000 feet», The Wilson Bulletin 86 (4): 461–462"),
} as const;

/** The share of the air under the kingdom (D116: «sale del 99 % de la atmósfera»), with the standard atmosphere. */
export const AIRE_DEBAJO_DEL_REINO = atmosferaDebajo(REINO.alturaM.value);

/** Cold Sanctuary's height rule in the kingdom: the birds' band is the highest bird's (none reaches 40 km), margin 30 m. */
export const REGLA_REINO: HeightRule = { birdBandM: LANZAR_DESDE_ARRIBA.aveMasAltaM.value, marginM: 30 };
/** Cold Sanctuary's distance rule (LaunchHeightRule.MinDistance): the pad ≥ 300 m from every tree-building and island. */
export const DISTANCIA_MINIMA_M = 300;

/** The pad's design (nuestro, from the real numbers above). */
export const LANZACOHETES = {
  /** The deck's thickness over the columns' roofs: it holds the flame trench (12,8 m) and its floor. */
  grosor: 14,
  /** The launch mount the rocket stands on, over the trench: its height puts Dragon's hatch at the arm's real level. */
  soporteM: 15,
  /**
   * The two columns along the trench, their trunks 180 m apart: since D139 each has its floors (at the game's scale,
   * 1,5, a floor reaches 76 m from its trunk's axis: two facing ones and their tips never meet).
   */
  columnas: 2,
  separacion: 180,
  /** The trench starts this far behind the rocket's axis (the deflector under it), m. */
  trincheraAtras: 8,
} as const;

export interface LanzacohetesPlan {
  /**
   * Sanctuary 1's tree-buildings (its columns), in the pad's own frame round (0, 0): D144 (T109), their bases on the sea
   * (y = 0, 40 km down) and only what is over the kingdom's cut (`ESCALA_MOLINO.corteReino`): under it the column goes on
   * down, drawn fading into the dark (s3-molinos.ts), never standing on anything.
   */
  readonly arbol: TowersLayout;
  /** Where that frame goes in the world (its bases on the sea: y = 0). */
  readonly en: { readonly x: number; readonly y: number; readonly z: number };
  /** The deck's top (world), its pieces round the trench, and the rule that set its height. */
  readonly cubiertaY: number;
  readonly cubierta: readonly Rect[];
  readonly altura: PadHeight;
  readonly roofY: number;
  /** The rocket's axis and the top of its launch mount (world). */
  readonly cohete: { readonly x: number; readonly y: number; readonly z: number };
  readonly trinchera: Rect & { readonly y0: number; readonly y1: number };
  /** The fixed service structure: its middle, side and height (world, on the deck). */
  readonly torre: { readonly x: number; readonly z: number; readonly lado: number; readonly alto: number };
}

/**
 * D139 (T106; Berón 2026-12-14: «el lanza cohetes también sería parte de un edificio-árbol para llenarlo de pisos»): the
 * columns' floors, under the deck, on their trunks' faces as sanctuary 1's. What goes with a launch pad (nuestro): the
 * mission control (that stood on its own cloud since D74), the rocket factory (horizontal integration, as SpaceX's hangar
 * by the 39A, real; since 2026-12-16 with its own plan, floors/cohetes.ts, not the 1's building-site kit), the submarine's garage that brings the stages up the trunk (Cold Sanctuary's) and its workshop;
 * and, since T107 (D140), the payload processing facility and the store of what sanctuary 6 orders and sends down
 * (data/recepcion-s6.ts). All of them under 300 m from the rocket:
 * empty at a launch, as Cold Sanctuary's rule says (the countdown is followed from elsewhere: puesto 10).
 */
export const PISOS_LANZACOHETES: readonly (readonly { readonly name: string; readonly desc: string; readonly furnish?: string }[])[] = [
  [
    { name: "Control de misión", desc: "Doce puestos en tres filas y la pantalla de 16 × 5 m: la preparación del lanzamiento; al lanzar se vacía (está a menos de 300 m) y la cuenta atrás se sigue desde fuera", furnish: "control-mision-39a" },
    { name: "Garaje de la lanzadera", desc: "Plaza del submarino de obra: sube las etapas por el tronco de agua (ficción de Cold Sanctuary)", furnish: "garaje-submarino" },
    PISOS_39A_RECEPCION.integracion,
  ],
  [
    { name: "Fábrica de cohetes", desc: "Integración horizontal, como el hangar de SpaceX junto a la 39A (el de la SLC-40 mide 69 × 23 × 15 m): la primera etapa del Falcon 9 (41,2 m) en sus cunas, la segunda etapa unida a la Crew Dragon bajo el puente grúa, las plataformas de trabajo y las herramientas; el transportador-erector (tan largo como el cohete) espera fuera en la rampa", furnish: "fab-cohetes" },
    { name: "Taller de la lanzadera", desc: "Taller de vehículos y máquinas de la plataforma: el tractor en su elevador, la grúa de motores, el banco, la soldadura y el compresor", furnish: "mecanica" },
    PISOS_39A_RECEPCION.almacen,
  ],
];

/** Its columns as sanctuary 1's tower specs (in the pad's frame): with their floors (D139: empty at a launch, the 300 m rule), branches to their tips. */
export function columnasLanzacohetes(roofY: number): TowerSpec[] {
  const half = LANZACOHETES.separacion / 2;
  return Array.from({ length: LANZACOHETES.columnas }, (_, i) => {
    const floors = PISOS_LANZACOHETES[i] ?? [];
    const levels = Math.max(1, Math.ceil(floors.length / 2));
    return {
      id: `lanzacohetes-columna-${i + 1}`,
      building: "Lanzacohetes",
      x: 0,
      z: -half + i * LANZACOHETES.separacion,
      size: { x: 40, z: 40 },
      quarter: i,
      firstY: roofY - (levels - 1) * TREE.levelGap.value - (TREE.tipRise.value + TREE.ringH.value + 7),
      tipGap: 0,
      floors,
      tip: "Frutales (vacíos al lanzar: la regla de los 300 m)",
      source: "nuestro (D116, D139): una columna del lanzacohetes hecha como los edificios-árbol del santuario 1 (Cold Sanctuary, TreeBuilding), con sus pisos",
    };
  });
}

/**
 * The pad in its own frame and how high its deck goes: `cosas` are the tallest things round it in the world (their tops,
 * scene m), and `o` where its middle goes (world plan). D144 (T109; Berón 2026-12-14: «todos los edificio-árbol deben ir
 * desde el mar que es donde está su base»): its columns come up from the sea, cut where the kingdom ends.
 */
export function planLanzacohetes(o: { readonly x: number; readonly z: number }, cosas: readonly { readonly label: string; readonly topY: number }[]): LanzacohetesPlan {
  const base = 0;
  const real = (y: number) => REINO.alturaM.value + (y - REINO.yBase);
  const things: ElevatedThing[] = cosas.map((c) => ({ label: c.label, topM: real(c.topY) }));
  const altura = alturaDeLaPlataforma(things, REGLA_REINO);
  const cubiertaY = Math.ceil(REINO.yBase + (altura.requiredM - REINO.alturaM.value));
  const roofLocal = cubiertaY - base - LANZACOHETES.grosor;
  const arbol = recorteReino(buildTowers(columnasLanzacohetes(roofLocal), 1, undefined, { carpets: false }), ESCALA_MOLINO.corteReino - base);
  const half = LANZACOHETES.separacion / 2;
  const T = LC39A.trinchera.value;
  const side = TRUNK_HALF + TREE.wall.value;
  // The rocket over the first column; the trench from just behind it along +z; the tower on the other side (−z), at
  // the arm's length from Dragon's side and its white room.
  const rz = o.z - half;
  const lado = LC39A.torreLadoM.value;
  const tz = rz - (FALCON9_CREW.diameterM.value / 2 + 0.15 + 2.4 + LC39A.brazoLargoM.value + lado / 2);
  const z0 = tz - lado / 2 - 4;
  const tr0 = rz - LANZACOHETES.trincheraAtras;
  const tr1 = tr0 + T.largo;
  const z1 = Math.max(tr1, o.z + half + side) + 3;
  const x0 = o.x - side;
  const x1 = o.x + side;
  const tx0 = o.x - T.ancho / 2;
  const tx1 = o.x + T.ancho / 2;
  const cubierta: Rect[] = [
    { x0, x1, z0, z1: tr0 },
    { x0, x1, z0: tr1, z1 },
    { x0, x1: tx0, z0: tr0, z1: tr1 },
    { x0: tx1, x1, z0: tr0, z1: tr1 },
  ].filter((r) => r.z1 - r.z0 > 0.5);
  return {
    arbol,
    en: { x: o.x, y: base, z: o.z },
    cubiertaY,
    cubierta,
    altura,
    roofY: base + roofLocal,
    cohete: { x: o.x, y: cubiertaY + LANZACOHETES.soporteM, z: rz },
    trinchera: { x0: tx0, x1: tx1, z0: tr0, z1: tr1, y0: cubiertaY - T.hondo, y1: cubiertaY },
    torre: { x: o.x, z: tz, lado, alto: LC39A.torreM.value },
  };
}

/** What stands on the deck and must not be walked through: the rocket on its mount and the tower (world). */
export function solidosLanzacohetes(p: LanzacohetesPlan): Solid[] {
  const r = FALCON9_CREW.diameterM.value / 2 + 0.3;
  const c = p.cohete;
  const t = p.torre;
  return [
    { x0: c.x - 5, x1: c.x + 5, z0: c.z - 5, z1: c.z + 5, y0: p.cubiertaY, y1: c.y },
    { x0: c.x - r, x1: c.x + r, z0: c.z - r, z1: c.z + r, y0: c.y, y1: c.y + FALCON9_CREW.heightM.value },
    { x0: t.x - t.lado / 2, x1: t.x + t.lado / 2, z0: t.z - t.lado / 2, z1: t.z + t.lado / 2, y0: p.cubiertaY, y1: p.cubiertaY + t.alto },
  ];
}

/** Whether a floor or a water of this area is drawn with the pad (s3-lanzacohetes.ts), not as the scene's plain boxes. */
export const delLanzacohetes = (area: string): boolean => area.includes("lanzacohetes-columna") || area === "plataforma:cubierta" || area === "plataforma:trinchera";
