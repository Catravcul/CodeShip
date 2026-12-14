import { fact } from "./sources";
import type { Rect } from "../domain/walk";
import type { AreaDef } from "./layout";
import { CENTRO_NUBES } from "./pisos-nube";
import { cicloDragon, type DragonCfg, type P3 } from "../domain/dragon-drones";

/**
 * THE DRAGON OF DRONES (D121, T94; docs/design/dragon-drones.md): sanctuary 3's protector, as the anaconda is the 1's.
 * Cold Sanctuary's `DroneDragon` (docs/areas/energia.md §7: 48 drones that draw a serpent for 45 s) made the kingdom's
 * guard: the same 48 drones draw a dragon and fly round the kingdom of the clouds, then rest and charge in their hangar.
 */

/**
 * PHASE 2 (D135, T104; Berón 2026-12-14: «primero crear un dragón realista y su migración a drones se vuelve fase 2»):
 * the protector of the 3 is now the dragon of flesh (data/dragon.ts). The drones, their figure, their day and their
 * hangar stay here with their tests, but neither the layout builds the hangar nor the scene flies them.
 */
export const DRONES_EN_ESCENA = false;

/**
 * The drone: a real light-show quadcopter, the Verge Aero X7 (its fact sheet, 2026). Intel's Shooting Star, the one of
 * the record shows (500 drones, 2016; 1 218 at PyeongChang, 2018), is lighter (< 330 g, 384 × 384 × 93 mm, 20 min, LEDs of
 * more than four billion colours, animations up to 3 m/s) but slower: the X7 can fly the round.
 */
export const DRON = {
  modelo: "Verge Aero X7",
  anchoM: fact(0.48, "real", "Verge Aero, X7 Fact Sheet (v.2026.03): 48 cm de hélice a hélice, 28 cm de eje a eje, 14 cm de alto", "un cuadricóptero de espectáculo de luces"),
  altoM: fact(0.14, "real", "Verge Aero, X7 Fact Sheet (v.2026.03)"),
  masaKg: fact(0.83, "real", "Verge Aero, X7 Fact Sheet (v.2026.03): 830 g"),
  vueloS: fact(21 * 60, "real", "Verge Aero, X7 Fact Sheet (v.2026.03): 16 min de espectáculo, 21 min en total"),
  showS: fact(16 * 60, "real", "Verge Aero, X7 Fact Sheet (v.2026.03)"),
  maxH: fact(10, "real", "Verge Aero, X7 Fact Sheet (v.2026.03): 10 m/s en horizontal"),
  maxV: fact(6, "real", "Verge Aero, X7 Fact Sheet (v.2026.03): 6 m/s en vertical"),
  led: fact("4 LED RGBW de 3 W, 1 600 lm en blanco", "real", "Verge Aero, X7 Fact Sheet (v.2026.03)"),
  bateria: fact("Li-ion de 10,8 V, 4 200 mAh (45,4 Wh), USB-C", "real", "Verge Aero, X7 Fact Sheet (v.2026.03)"),
  recargaS: fact(3600, "real", "Verge Aero, X7 Fact Sheet (v.2026.03): carga rápida por USB-C en menos de 1 hora", "se toma la hora entera (nuestro)"),
  vientoMax: fact(9, "real", "Verge Aero, X7 Fact Sheet (v.2026.03): 9 m/s de viento sostenido"),
  otro: "Intel Shooting Star: < 330 g, 384 × 384 × 93 mm, LED de más de 4 000 millones de colores, animación hasta 3 m/s, viento 7 m/s (Intel, Drone Light Show Fact Sheet); vuela 20 min (Engadget, 2016-11-06); 500 a la vez (récord Guinness, 2016) y 1 218 en PyeongChang 2018 (Wikipedia, «Shooting Star (drone)»)",
} as const;

/** Its round and figure: ours (D121), within the drone's real limits (domain/dragon-drones.test.ts). */
export const DRAGON = {
  /** 48 drones, Cold Sanctuary's: the head (snout, eyes, horns, jaw), the body and tail, the two wings. */
  partes: { cabeza: 6, cuerpo: 26, alas: 16 },
  /** 5 m between neighbours: a figure ~135 m long, its wings ~25 m high (shows keep 1,5–3 m at least: ours). */
  separacion: 5,
  /** Round the kingdom, outside everything in it (the farthest, the energy park's colossal cap, reaches ~1 320 m from the middle), m. */
  radio: 1400,
  /** Where its round starts and its hangar is: to the northeast of the crown (nothing there), degrees. */
  azInicioDeg: 30,
  /** Well over the floors (400–470 m) and the bee's sphere: from the floors it shows against the black sky, not the sea of clouds. */
  altura: 560,
  ola: { m: 10, largo: 600 },
  vaiven: { m: 4, largo: 120 },
  aleteo: { rad: 0.15, s: 8 },
  /** Along its way, under the X7's 10 m/s (with the wings' beat, ~9,8 m/s at their tips). */
  velocidad: 9.5,
  source: "nuestro (D121, T94): la figura, la ronda y la altura; los drones y sus límites, reales (DRON)",
} as const;

/** The hangar: a deck at the floors' height on the round's start, its charging pads (8 × 6, 3 m apart) and its shed. */
export const HANGAR_DRAGON = { y: 440, filas: 6, porFila: 8, paso: 3, cubierta: 40, caseta: { ancho: 12, fondo: 7, alto: 4.5 }, source: "nuestro (D121): plataformas de carga por contacto (como las estaciones de drones automáticas) y una caseta con las cajas de los drones" } as const;

export const DRAGON_AREA = "dragon:hangar";
export const DRAGON_POINT = "dragon:hangar:plataforma";

const AZ = (DRAGON.azInicioDeg * Math.PI) / 180;
/** The hangar's middle (on the round). */
export const centroHangar = (): { x: number; z: number } => ({ x: CENTRO_NUBES.x + DRAGON.radio * Math.cos(AZ), z: CENTRO_NUBES.z + DRAGON.radio * Math.sin(AZ) });
/** The round's frame at the hangar: ahead (along the round) and out. */
const T = { x: -Math.sin(AZ), z: Math.cos(AZ) };
const N = { x: Math.cos(AZ), z: Math.sin(AZ) };

/** The 48 charging pads: rows across the round, one row behind another along it, on the deck. */
export function padsDragon(): P3[] {
  const H = HANGAR_DRAGON;
  const c = centroHangar();
  const out: P3[] = [];
  for (let r = 0; r < H.filas; r++)
    for (let k = 0; k < H.porFila; k++) {
      const t = (r - (H.filas - 1) / 2) * H.paso;
      const n = (k - (H.porFila - 1) / 2) * H.paso - 4;
      out.push({ x: c.x + T.x * t + N.x * n, y: H.y, z: c.z + T.z * t + N.z * n });
    }
  return out;
}
/** The shed (axis-aligned, out of the pads on the outer side). */
export function casetaDragon(): Rect & { y0: number; y1: number } {
  const H = HANGAR_DRAGON;
  const c = centroHangar();
  const m = { x: c.x + N.x * 17, z: c.z + N.z * 17 };
  return { x0: m.x - H.caseta.fondo / 2, x1: m.x + H.caseta.fondo / 2, z0: m.z - H.caseta.ancho / 2, z1: m.z + H.caseta.ancho / 2, y0: H.y, y1: H.y + H.caseta.alto };
}
/** The deck. */
export function cubiertaDragon(): Rect {
  const c = centroHangar();
  const h = HANGAR_DRAGON.cubierta / 2;
  return { x0: c.x - h, x1: c.x + h, z0: c.z - h, z1: c.z + h };
}

/** The whole configuration for the pure model (domain/dragon-drones.ts). */
export const DRAGON_CFG: DragonCfg = {
  partes: DRAGON.partes,
  separacion: DRAGON.separacion,
  centro: CENTRO_NUBES,
  radio: DRAGON.radio,
  azInicio: AZ,
  altura: DRAGON.altura,
  ola: DRAGON.ola,
  vaiven: DRAGON.vaiven,
  aleteo: DRAGON.aleteo,
  velocidad: DRAGON.velocidad,
  maxH: DRON.maxH.value,
  maxV: DRON.maxV.value,
  vueloMaxS: DRON.vueloS.value,
  showMaxS: DRON.showS.value,
  recargaS: DRON.recargaS.value,
  pads: padsDragon(),
  porFila: HANGAR_DRAGON.porFila,
};

/** What the hangar needs of the layout's builder (data/layout.ts). */
export interface HangarBuilder {
  floor(area: string, y: number, r: Rect, id?: string): void;
  block(look: string, s: Rect & { y0: number; y1: number }, solid?: boolean): void;
  point(id: string, x: number, y: number, z: number): string;
  area(a: AreaDef): void;
}

/**
 * Builds the hangar into the kingdom (data/layout.ts, on the clouds only): its deck (walked), its shed (a solid; drawn by
 * adapters/three/s3-dragon-drones.ts), its landing point (flown to and from: `porAire`) and its card in the Map: the
 * protector of the 3.
 */
export function hangarDragon(b: HangarBuilder, porAire: (point: string, id: string, label: string, building: string) => void): void {
  const H = HANGAR_DRAGON;
  const c = centroHangar();
  const deck = cubiertaDragon();
  b.floor(DRAGON_AREA, H.y, deck);
  b.block("oculto", casetaDragon());
  const p = b.point(DRAGON_POINT, c.x - N.x * 16, H.y, c.z - N.z * 16);
  const C = cicloDragon(DRAGON_CFG);
  b.area({
    id: DRAGON_AREA,
    island: "entrenamiento",
    label: "El dragón de drones (protector)",
    desc: `El protector del santuario 3 (D121), como la anaconda del 1: ${DRAGON.partes.cabeza + DRAGON.partes.cuerpo + DRAGON.partes.alas} drones de espectáculo de luces reales (${DRON.modelo}: ${DRON.anchoM.value * 100} cm, ${DRON.masaKg.value * 1000} g, ${DRON.led.value}) que dibujan un dragón —cabeza, cuerpo y alas— y dan la vuelta al reino de las nubes a ${DRAGON.radio} m del centro y ${DRAGON.altura} m de altura, a ${DRAGON.velocidad} m/s: ${Math.round(C.rondaS / 60)} min de ronda (su batería da 16 de espectáculo y 21 de vuelo). Luego se posan en su hangar, cada uno en su plataforma de carga, y cargan ${Math.round(C.recargaS / 60)} min. Viene del dragón de Cold Sanctuary (48 drones); que proteja, ficción`,
    reality: "licencia",
    centre: { x: c.x, y: (H.y + DRAGON.altura) / 2, z: c.z },
    half: { x: (deck.x1 - deck.x0) / 2, y: (DRAGON.altura - H.y) / 2 + 20, z: (deck.z1 - deck.z0) / 2 },
    point: p,
    floorY: H.y,
  });
  porAire(p, DRAGON_AREA, "Hangar del dragón de drones", "Dragón de drones");
}
