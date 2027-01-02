import { FUENTE, dato } from "./fuentes";

/**
 * EL ÁREA DEL SOL A ESCALA REAL (L4, Berón 2026-12-16: «el mismo sol a escala sería colosal por lo que solo se recrea
 * una parte del sol, a detalle… habrá áreas más estudiadas o con más datos como para crear un área rica»;
 * docs/design/santuario8-sol.md §6). La región activa NOAA 13664 de mayo de 2024: la que lanzó la mayor tormenta
 * geomagnética en 21 años, seguida 94 días y con casi mil fulguraciones. Un metro de la escena es un metro: los ofanim,
 * del tamaño de un elefante, y el Sol, a su tamaño.
 *
 * Lo real lleva su fuente; la disposición exacta de las manchas es nuestra (licencia), a la medida real del grupo.
 */

export const ESCALA_REAL = dato(1, "real", FUENTE.codeship, "1 m de la escena = 1 m: nada se encoge");

/** El Sol es blanco: desde la Tierra el aire lo amarillea (y al atardecer lo enrojece). */
export const COLOR_SOL = dato("blanco", "real", FUENTE.color);

export const AR13664 = {
  nombre: "La región activa 13664",
  anchoKm: dato(15 * 12_742, "real", FUENTE.ar13664, "hasta 15 veces el diámetro de la Tierra"),
  fulguraciones: dato({ total: 969, claseX: 38, claseM: 146 }, "real", FUENTE.ar13664, "en 94 días (16 de abril a 18 de julio de 2024)"),
  mayorVista: dato("X5,8 el 11 de mayo de 2024", "real", FUENTE.x58),
  tormenta: dato("G5 (extrema) el 10–11 de mayo de 2024, la mayor en 21 años", "real", FUENTE.ar13664),
} as const;

export interface Mancha {
  readonly id: string;
  readonly nombre: string;
  /** El centro, m (el centro de la región en 0, 0; x hacia el oeste, el sentido del giro del Sol). */
  readonly x: number;
  readonly z: number;
  /** Radios de la umbra y de la penumbra, m. */
  readonly umbra: number;
  readonly penumbra: number;
  /** La polaridad de su campo: los bucles van de una + a una −. */
  readonly polaridad: 1 | -1;
}

const km = 1000;
const m = (id: string, nombre: string, x: number, z: number, umbra: number, penumbra: number, polaridad: 1 | -1): Mancha => ({ id, nombre, x: x * km, z: z * km, umbra: umbra * km, penumbra: penumbra * km, polaridad });

/**
 * Las manchas del grupo (licencia: dónde va cada una es nuestro; el ancho total, ~190 000 km, es el real): la cabeza al
 * oeste, el núcleo «delta» en medio (umbras de polaridad contraria dentro de una misma penumbra: de ahí salen las
 * fulguraciones) y la cola al este, con poros sueltos. Las umbras, de 3 000 a 12 000 km; las penumbras, hasta ~30 000.
 */
export const MANCHAS: readonly Mancha[] = [
  m("cabeza", "La mancha de cabeza", 62_000, -4_000, 6_500, 15_000, 1),
  m("cabeza-2", "La segunda umbra de cabeza", 70_000, 7_000, 3_500, 9_000, 1),
  m("delta-n", "El delta, umbra norte", -4_000, 5_000, 4_500, 11_000, 1),
  m("delta-s", "El delta, umbra sur", 6_000, -4_500, 4_000, 10_000, -1),
  m("grande", "La mancha grande", -52_000, 9_000, 6_000, 15_000, -1),
  m("cola", "La mancha de cola", -72_000, -7_000, 3_500, 8_500, -1),
  m("poro-1", "Un poro del oeste", 32_000, 16_000, 1_500, 3_800, 1),
  m("poro-2", "Un poro del centro", -26_000, -15_000, 2_000, 5_000, -1),
  m("poro-3", "Un poro de cabeza", 88_000, -12_000, 1_300, 3_200, 1),
  m("poro-4", "Un poro de cola", -92_000, 12_000, 1_800, 4_500, -1),
];

/** La línea neutra del delta: entre sus dos umbras, por donde salen las cintas de las fulguraciones. */
export const LINEA_NEUTRA = (() => {
  const n = MANCHAS.find((q) => q.id === "delta-n")!, s = MANCHAS.find((q) => q.id === "delta-s")!;
  const dx = s.x - n.x, dz = s.z - n.z, l = Math.hypot(dx, dz);
  // Across the line joining the two umbrae, in its middle.
  return { x: (n.x + s.x) / 2, z: (n.z + s.z) / 2, dir: { x: -dz / l, z: dx / l }, medioLargo: 14_000 * km };
})();

/** Las fulguraciones (una cada `periodoS` en la escena: licencia; la región lanzó 969 en 94 días, ~1 cada 2 h). */
export const FULGURACION = {
  periodoS: dato(240, "licencia", FUENTE.ar13664, "real: ~1 cada 2 horas de media; aquí, cada 4 minutos para verla"),
  /** Cuánto se separan las dos cintas al acabar, m. */
  separacionM: 9_000 * km,
} as const;

/** Las espículas de la cromosfera: chorros finos que nacen en los bordes de la red de supergránulos. */
export const ESPICULAS = {
  anchoKm: dato([120, 200] as const, "real", FUENTE.espiculas),
  altoKm: dato([1_000, 7_000] as const, "real", FUENTE.espiculas),
  altoRegionActivaKm: dato([1_000, 2_000] as const, "real", FUENTE.espiculas),
  velocidadKmS: dato([50, 150] as const, "real", FUENTE.espiculas),
  vidaS: dato([10, 60] as const, "real", FUENTE.espiculas),
} as const;

/** Los bucles coronales sobre la región (los ven los ojos de un ofan: un ojo humano necesitaría ultravioleta). */
export const BUCLES = {
  largoKm: dato([10_000, 100_000] as const, "real", FUENTE.bucles),
  temperaturaMK: dato([1, 3] as const, "real", FUENTE.bucles),
} as const;

/** La lluvia coronal: gotas frías que caen por los bucles. */
export const LLUVIA = {
  anchoKm: dato(310, "real", FUENTE.lluvia),
  largoKm: dato(710, "real", FUENTE.lluvia),
  velocidadKmS: dato(70, "real", FUENTE.lluvia),
  /** En la escena caen 20 veces más rápido para verlas bajar (licencia). */
  aceleracionDibujo: 20,
} as const;

/**
 * Las velocidades de vuelo de una ofan por marcha, m/s (ficción): ×1 para acercarse a otro ofan, ×3 para cruzar un
 * gránulo, ×6 una mancha, ×9 la región entera en unos minutos.
 */
export const VUELO_MARCHAS: Readonly<Record<number, number>> = { 1: 30, 3: 3_000, 6: 60_000, 9: 600_000 };
