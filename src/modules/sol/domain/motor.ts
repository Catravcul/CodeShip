import { ojosDe, type Ofan } from "./ofan";

/**
 * EL MOTOR DE UN OFAN (D167; docs/design/santuario8-sol.md §3): sus ojos absorben lo que da el Sol (luz, calor y
 * presión) y con esa energía calculan y recrean su entorno, por eso ven en todas direcciones a la vez.
 *
 * Lo real: lo que radia el plasma a la temperatura T es σT⁴ por m² (Stefan–Boltzmann, CODATA 2018). Lo nuestro
 * (ficción): cuánto absorbe cada capa del ojo (domain/ofan.ts `CAPAS_OJO`) y cuánta potencia cuesta recrear el entorno
 * entero (`POTENCIA_VISION_W`): en la fotosfera les sobra; en la umbra de una mancha (~3 700 K) ven solo una parte.
 */

/** σ, W/(m²·K⁴) (real, CODATA 2018). */
export const STEFAN_BOLTZMANN = 5.670374419e-8;

/** Lo que cuesta recrear todas las direcciones a la vez, W (ficción). */
export const POTENCIA_VISION_W = 7.5e7;

/** Lo que tiene alrededor. */
export interface Entorno {
  readonly temperaturaK: number;
  /** Presión del plasma, bar: la empuja hacia sus núcleos negros y suma (ficción: 1 bar ≈ 1 MW más). */
  readonly presionBar?: number;
}

/** Lo que absorbe un ojo por m² de sección: la media de sus capas por el área que asoma de cada una. */
export function absorcionMedia(capas: readonly { readonly radio: number; readonly absorbe: number }[]): number {
  let prev = 0;
  let sum = 0;
  for (const c of capas) {
    sum += (c.radio * c.radio - prev * prev) * c.absorbe;
    prev = c.radio;
  }
  return sum;
}

export interface Motor {
  /** Potencia que absorben todos sus ojos, W. */
  readonly potenciaW: number;
  /** Qué parte de la esfera de direcciones recrea a la vez (1: todas). */
  readonly vision: number;
  /** Cuántos de sus hilos de pensamiento tienen energía (domain/hilos.ts). */
  readonly hilos: number;
}

/** El motor del ofan `f` en el entorno `e`. */
export function motor(f: Ofan, e: Entorno): Motor {
  const flujo = STEFAN_BOLTZMANN * e.temperaturaK ** 4;
  const extra = (e.presionBar ?? 0) * 1e6;
  const potenciaW = ojosDe(f).reduce((s, o) => s + Math.PI * o.radio * o.radio * absorcionMedia(o.capas) * flujo, 0) + extra;
  const vision = Math.min(1, potenciaW / POTENCIA_VISION_W);
  const total = f.anillos.length + 1;
  return { potenciaW, vision, hilos: Math.max(1, Math.round(vision * total)) };
}
