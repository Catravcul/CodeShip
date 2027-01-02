import { B_TOPE, radial, radioTorbellinos, type LimiteNatural, type V3 } from "./limite-escalonado";

/**
 * LA TORMENTA DEL BORDE, COMO FILTRO DE CÁMARA (O17; Berón 2026-12-16 21:41, de la ventisca del hielo: «se ve irreal…
 * mucha nieve a gran velocidad cubriendo toda el área… quizás un filtro de cámara: aunque no haya una barrera 3D, a
 * medida que se acerca a los límites la pantalla se va llenando de nieve violenta y el personaje es empujado… mientras
 * más cerca del límite más fuerte el empuje»). Lo común a todas las protecciones con anillo (el hielo y la sabana del 1,
 * el reino y la isla del 3) y, su turbidez, al fondo del 2. Puro: cuánto tapa la tormenta, hacia dónde corren sus
 * vetas en la pantalla y las rachas que tuercen el empuje (sin dejar de devolver hacia dentro).
 */

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

/** Lo que tapa al acabar la banda de aviso (se ve venir; se sigue viendo el paisaje). */
export const TAPA_AVISO = 0.3;
/** Lo que tapa a `B_TOPE` de la banda (a donde llega la marcha más rápida): casi todo. */
export const TAPA_TOPE = 0.97;

/**
 * Cuánto tapa la tormenta aquí (0 la calma, ~1 casi en blanco): sube en el aviso hasta `TAPA_AVISO` y en la banda, con lo
 * entrado en ella, hasta `TAPA_TOPE` a `B_TOPE` (y 1 más allá). Cuanto más deprisa va, más adentro se para y más tapa.
 */
export function tapaTormenta(L: LimiteNatural, x: number, z: number): number {
  const { r } = radial(L, x, z);
  if (r <= L.radioCalma) return 0;
  const R0 = radioTorbellinos(L);
  if (r < R0) {
    const a = (r - L.radioCalma) / Math.max(1e-9, L.bandaAviso);
    return TAPA_AVISO * a * a;
  }
  const b = clamp01((r - R0) / L.bandaLateral);
  return b >= B_TOPE ? TAPA_TOPE + (1 - TAPA_TOPE) * clamp01((b - B_TOPE) / (1 - B_TOPE)) : TAPA_AVISO + (TAPA_TOPE - TAPA_AVISO) * Math.sqrt(b / B_TOPE);
}

/** Lo más que una racha tuerce el viento (rad): menos de 90°, para que siempre empuje hacia dentro. */
export const RACHA_MAX = 0.85;

/**
 * La racha en el segundo `t`: cuánto tuerce el viento (rad, |·| ≤ `RACHA_MAX`) y cuánto lo refuerza o lo afloja
 * (0,75–1,25). Dos senos de periodos que no casan: nunca se repite igual a la vista.
 */
export function racha(t: number): { giro: number; fuerza: number } {
  const giro = 0.55 * Math.sin(0.83 * t) + 0.3 * Math.sin(2.1 * t + 1.3);
  const fuerza = 1 + 0.17 * Math.sin(1.3 * t + 0.4) + 0.08 * Math.sin(3.7 * t);
  return { giro, fuerza };
}

/** El empuje `e` con la racha de `t`: su parte de lado, torcida y reforzada o aflojada; lo de arriba, igual. */
export function conRacha(e: V3, t: number): V3 {
  if (e.x === 0 && e.z === 0) return e;
  const { giro, fuerza } = racha(t);
  const c = Math.cos(giro) * fuerza;
  const s = Math.sin(giro) * fuerza;
  return { x: e.x * c - e.z * s, y: e.y, z: e.x * s + e.z * c };
}

/** Cómo se ve la tormenta en la pantalla. */
export interface FiltroTormenta {
  /** Cuánto tapa (0–1). */
  readonly tapa: number;
  /** Hacia dónde corren las vetas en la pantalla (unitario; x a la derecha, y arriba). */
  readonly dir: { readonly x: number; readonly y: number };
  /**
   * Cuánto le da el viento de cara (1: le viene de frente y las vetas salen del centro hacia fuera; −1: se va hacia donde
   * mira y entran hacia el centro; 0, de lado).
   */
  readonly deCara: number;
}

/**
 * Las vetas en la pantalla con el viento `viento` (de lado, m/s) visto con la cámara girada `yaw` (la de three.js: mira
 * hacia (−sen yaw, −cos yaw)): de lado, cruzan la pantalla; de cara, salen del centro. `caida`: lo que caen mientras
 * corren (la nieve cae; el polvo apenas).
 */
export function filtroTormenta(tapa: number, viento: { readonly x: number; readonly z: number }, yaw: number, caida: number): FiltroTormenta {
  const v = Math.hypot(viento.x, viento.z);
  const wx = v > 1e-9 ? viento.x / v : 0;
  const wz = v > 1e-9 ? viento.z / v : 0;
  const lado = wx * Math.cos(yaw) - wz * Math.sin(yaw);
  const frente = -wx * Math.sin(yaw) - wz * Math.cos(yaw);
  const dx = lado;
  const dy = -Math.max(0, caida);
  const n = Math.hypot(dx, dy);
  return { tapa: clamp01(tapa), dir: n > 1e-9 ? { x: dx / n, y: dy / n } : { x: 0, y: -1 }, deCara: -frente };
}
