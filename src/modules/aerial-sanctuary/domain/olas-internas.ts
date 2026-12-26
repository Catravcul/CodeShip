import type { Reality } from "@core/reality";

/**
 * J1 (T132, D170: «las olas internas: en el límite entre aguas de distinta densidad; se ven como capas de partículas
 * que suben y bajan»). Dentro del océano, donde un agua más densa queda bajo otra más ligera, el límite entre las dos
 * ondula como la superficie del mar, pero despacio y con olas de decenas a cientos de metros de alto: las olas internas.
 * En el fondo de la fosa hay agua antártica de fondo (la más fría y densa) bajo la de encima, y las mareas internas y
 * las olas que rompen contra las paredes de la fosa la mezclan (van Haren 2020, en la Challenger Deep). Se ven por las
 * partículas que flotan en cada capa (la capa nefeloide: sedimento fino suspendido sobre el fondo), que suben y bajan
 * con el límite. Puro: la altura de cada capa en (x, z) y el segundo t.
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const VAN_HAREN = "van Haren 2020, «Challenger Deep internal wave turbulence events», Deep-Sea Research I 165: 103400 (olas internas y turbulencia a más de 10 000 m: el agua de fondo sube y baja decenas de metros en una o dos horas)";

export interface CapaOla {
  readonly id: string;
  readonly nombre: string;
  /** Su altura media sobre el eje de la fosa (m). */
  readonly alturaM: number;
  /** Lo que sube y baja (m, la mitad de la ola). */
  readonly amplitudM: number;
  /** Lo que tarda una ola en pasar, en la escena (s). */
  readonly periodoS: number;
  /** De una cresta a la siguiente (m). */
  readonly longitudM: number;
  /** Hacia dónde avanza (rad, en el plano: 0 = +x). */
  readonly rumbo: number;
  readonly reality: Reality;
  readonly source: string;
}

/** El fenómeno, real; las alturas, las amplitudes y el ritmo de la escena, nuestros (de verdad, horas: ×60 para verlas). */
export const OLAS_INTERNAS = {
  reality: "real" as Reality,
  source: `${W("Internal_wave")}; ${W("Nepheloid_layer")}; ${VAN_HAREN}; el agua antártica de fondo llena la fosa de las Sandwich del Sur: ${W("Antarctic_bottom_water")}`,
  /** Cuánto más deprisa que de verdad (nuestro: un periodo de una o dos horas, en uno o dos minutos). */
  rapidez: 60,
} as const;

/** Las tres capas que se ven (de abajo arriba): cada límite entre aguas de distinta densidad. */
export const CAPAS_OLAS: readonly CapaOla[] = [
  { id: "nefeloide", nombre: "El techo de la capa nefeloide", alturaM: 18, amplitudM: 4, periodoS: 55, longitudM: 170, rumbo: 0.3, reality: "real", source: `${W("Nepheloid_layer")} (sedimento suspendido en las decenas de metros sobre el fondo); su alto y su ritmo, nuestros` },
  { id: "fondo", nombre: "El agua antártica de fondo y la de encima", alturaM: 55, amplitudM: 9, periodoS: 80, longitudM: 280, rumbo: -0.5, reality: "real", source: `${VAN_HAREN}; ${W("Antarctic_bottom_water")}; su alto y su ritmo, nuestros` },
  { id: "marea", nombre: "La marea interna contra las paredes", alturaM: 120, amplitudM: 16, periodoS: 120, longitudM: 420, rumbo: 1.2, reality: "real", source: `${VAN_HAREN} (las olas que rompen contra las laderas); su alto y su ritmo, nuestros` },
];

/** La altura del límite de la capa en (x, z) en el segundo t (m sobre el eje): una ola que avanza, con otra más corta encima. */
export function alturaCapa(c: CapaOla, x: number, z: number, t: number): number {
  const d = x * Math.cos(c.rumbo) + z * Math.sin(c.rumbo);
  const fase = (2 * Math.PI * d) / c.longitudM - (2 * Math.PI * t) / c.periodoS;
  const corta = Math.sin(2 * fase + (x - z) * 0.004);
  return c.alturaM + c.amplitudM * (0.8 * Math.sin(fase) + 0.2 * corta);
}
