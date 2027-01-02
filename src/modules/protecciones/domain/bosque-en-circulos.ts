import type { V3 } from "./limite-escalonado";

/**
 * EL BOSQUE QUE DA VUELTAS (Berón 2026-12-17 11:25: «se supone que el área debe estar limitada como una esfera… quizás en
 * el amazonas no hay uno que podamos usar? Quizás una barrera más abstracta? Me parece que se habla mucho sobre perderse en
 * el bosque e ir en círculos, con la lógica de dividir el escenario en secciones imagino que se podría reconstruir el
 * mecanismo»).
 *
 * Quien camina sin sol ni referencias en un bosque cerrado va en círculos (real: Souman et al. 2009, «Walking straight
 * into circles», Current Biology 19: 1538). La selva usa eso como borde, una esfera (de lado, arriba y en diagonal) en
 * escalada:
 *
 * 1. **El aviso** (`bandaAviso`): la niebla se espesa y su rumbo empieza a torcerse sin que lo note (`giroCirculos` crece).
 * 2. **El giro** (`bandaGiro`): el rumbo se tuerce hasta `giroMax` (rad/s): camina un círculo y vuelve hacia dentro.
 * 3. **Pasado el tope** (quien corre o vuela recto): «sale» a la misma selva por donde entró, de cara al centro
 *    (`vueltaCirculos`): «¿no he pasado ya por aquí?». Nunca se sale.
 *
 * La esfera, las bandas y el regreso, nuestros. Puro.
 */
export interface BosqueCircular {
  readonly centro: V3;
  /** Hasta aquí, el bosque normal (m desde el centro). */
  readonly radioCalma: number;
  readonly bandaAviso: number;
  readonly bandaGiro: number;
  /** Lo más que se tuerce su rumbo (rad/s). */
  readonly giroMax: number;
}

export const radioTopeCirculos = (B: BosqueCircular): number => B.radioCalma + B.bandaAviso + B.bandaGiro;

const dist = (B: BosqueCircular, p: V3): number => Math.hypot(p.x - B.centro.x, p.y - B.centro.y, p.z - B.centro.z);
const suave = (k: number): number => {
  const c = Math.min(1, Math.max(0, k));
  return c * c * (3 - 2 * c);
};

export type NivelCirculos = 0 | 1 | 2 | 3;
export function nivelCirculos(B: BosqueCircular, p: V3): NivelCirculos {
  const d = dist(B, p);
  if (d <= B.radioCalma) return 0;
  if (d <= B.radioCalma + B.bandaAviso) return 1;
  if (d <= radioTopeCirculos(B)) return 2;
  return 3;
}

/** How fast her heading bends here (rad/s, always the same way: she walks a circle). */
export function giroCirculos(B: BosqueCircular, p: V3): number {
  const d = dist(B, p) - B.radioCalma;
  if (d <= 0) return 0;
  const aviso = 0.15 * suave(d / B.bandaAviso);
  const giro = 0.85 * suave((d - B.bandaAviso) / B.bandaGiro);
  return B.giroMax * (aviso + giro);
}

/** How thick the mist is here, 0 (the forest's own) to 1 (nothing past a few metres). */
export const nieblaCirculos = (B: BosqueCircular, p: V3): number => suave((dist(B, p) - B.radioCalma) / (B.bandaAviso + B.bandaGiro));

/**
 * Past the edge: where she «comes out» (back in the warning band, on the same side, facing the centre: the forest she
 * already walked), or undefined while she is inside. The yaw faces the centre (forward = (−sin yaw, −cos yaw)).
 */
export function vueltaCirculos(B: BosqueCircular, p: V3): { x: number; y: number; z: number; yaw: number } | undefined {
  const d = dist(B, p);
  if (d <= radioTopeCirculos(B)) return undefined;
  const r = B.radioCalma + B.bandaAviso * 0.5;
  const k = r / d;
  const x = B.centro.x + (p.x - B.centro.x) * k;
  const y = B.centro.y + (p.y - B.centro.y) * k;
  const z = B.centro.z + (p.z - B.centro.z) * k;
  return { x, y, z, yaw: Math.atan2(x - B.centro.x, z - B.centro.z) };
}
