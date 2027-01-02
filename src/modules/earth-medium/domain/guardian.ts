import { LARGO_PROTECTOR } from "@modules/fauna/domain/protector";
import { LIMITE_EARTH_MEDIUM } from "@modules/protecciones/data/protecciones";

/**
 * LA RONDA DEL TIRANOSAURIO COLOSAL (docs/design/earth-medium.md «Su guardián»): anda a zancadas alrededor del santuario, por las colinas
 * de fuera y más allá de la niebla del borde, sin entrar nunca. De la talla de todos los protectores. Puro.
 */
/** Of its model (tools/blender, `tiranosaurio-colosal`), in parts of its length: half its width, its height with the trees on its back, its hips and its head. */
export const CUERPO_TIRANO = { medio: 0.145, alto: 0.59, cabeza: { delante: 0.4, y: 0.43 } } as const;
export const TIRANO = { largo: LARGO_PROTECTOR, r: 4300, zancadaM: 1100, pasoS: 26 } as const;
/** One whole turn, s. */
export const VUELTA_TIRANO_S = (2 * Math.PI * TIRANO.r) / (TIRANO.zancadaM / TIRANO.pasoS);
/** Where the wall of fog ends, m from the middle. */
export const FIN_NIEBLA = LIMITE_EARTH_MEDIUM.radioCalma + LIMITE_EARTH_MEDIUM.bandaAviso + LIMITE_EARTH_MEDIUM.bandaLateral;

export interface PasoTirano {
  readonly x: number;
  readonly z: number;
  /** Where it faces: what a figure that looks to +z turns round y. */
  readonly yaw: number;
  /** From one foot ahead (0) to the other (1) and back. */
  readonly pie: number;
}
/** Its middle at time t, s: from the north, where it is seen over the Commander, towards the east. */
export function tiranoEn(t: number): PasoTirano {
  const a = -Math.PI / 2 - 0.35 + (2 * Math.PI * t) / VUELTA_TIRANO_S;
  return { x: Math.cos(a) * TIRANO.r, z: Math.sin(a) * TIRANO.r, yaw: -a, pie: 0.5 - 0.5 * Math.cos((2 * Math.PI * t) / TIRANO.pasoS) };
}
const adelante = (p: PasoTirano, d: number): { readonly x: number; readonly z: number } => ({ x: p.x + Math.sin(p.yaw) * d, z: p.z + Math.cos(p.yaw) * d });
export function cabezaTirano(t: number): { readonly x: number; readonly y: number; readonly z: number } {
  const c = CUERPO_TIRANO.cabeza;
  return { ...adelante(tiranoEn(t), c.delante * TIRANO.largo), y: c.y * TIRANO.largo };
}
/** Its body, from its snout to the tip of its tail. */
export function cuerpoTirano(t: number): readonly { readonly x: number; readonly y: number; readonly z: number; readonly r: number }[] {
  const p = tiranoEn(t);
  const r = CUERPO_TIRANO.medio * TIRANO.largo;
  return Array.from({ length: 9 }, (_, i) => ({ ...adelante(p, (0.5 - i / 8) * (TIRANO.largo - 2 * r)), y: 0.3 * TIRANO.largo, r }));
}
