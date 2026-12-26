import type { RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { rondaDragonSabana } from "@modules/lengai/domain/guardian";
import { LIMITE_SAB_MAP } from "@modules/protecciones/data/protecciones";

/**
 * EL GUARDIÁN DE LA SABANA NUEVA: el dragón que rondaba la sabana de Lengai (Berón 2026-12-18), ahora por fuera de la
 * tormenta de polvo de esta. La tormenta es un cuadrado de esquinas redondas, así que su círculo es el de sus esquinas; y
 * por debajo de su ronda hay montañas, así que vuela por encima de ellas. Puro.
 */
const L = LIMITE_SAB_MAP;
/** Cuánto más lejos que sus lados quedan las esquinas de un cuadrado redondeado de exponente `n` (|x|ⁿ + |z|ⁿ = 1). */
export const alcanceEsquinas = (n: number | undefined): number => (n === undefined ? 1 : Math.SQRT2 / 2 ** (1 / n));
export const TORMENTA_SABANA = {
  id: "la tormenta de polvo",
  x: L.centro.x,
  z: L.centro.z,
  r: (L.radioCalma + L.bandaAviso + L.bandaLateral) * alcanceEsquinas(L.forma),
} as const;

/** Lo más alto del relieve de fuera del mapa por donde pasa su ronda, m (guardian.test.ts lo mira en el relieve horneado). */
export const TECHO_RONDA = 450;

export const rondaDragonSabMap = (): RondaDragon => rondaDragonSabana(TORMENTA_SABANA, TECHO_RONDA);

/**
 * La esfera donde se gesta la insignia, el pangolín (O3: «todos los emblemas nacen de esferas»): flota al norte, por
 * encima de la ronda del dragón, que la tiene al lado al pasar. Nuestra (ficción).
 */
export const ESFERA_PANGOLIN = { x: 0, y: 3700, z: -7700, r: 260 } as const;
