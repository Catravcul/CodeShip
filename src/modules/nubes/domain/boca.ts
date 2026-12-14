import { rng } from "./nubes";
import { destelloEn, destelloK, type PlanRayos } from "./rayos";

/**
 * LA BOCA DEL DRAGÓN, LLENA DE RAYOS (D159, T122; docs/design/dragon.md §Su aspecto). Berón (2026-12-14): «No es que
 * los dientes del dragón sean brillantes tal cual sino que el interior está lleno de rayos por lo que en la boca es
 * visible y quizás algunos pequeños rayos rebotan entre los colmillos». Puro y determinista, del reloj de la escena:
 * - `luzBoca`: cuánto luce por dentro la boca y la garganta (0…1): siempre algo (la nube cargada por dentro, que
 *   chisporrotea) y late con los destellos de dentro del cuerpo (el mismo reloj que `destelloEn`), con su rescoldo;
 * - `arcosEn`: los arcos pequeños que saltan de colmillo en colmillo: de vez en cuando (su propio reloj) y siempre tras
 *   cada destello del cuerpo; cada arco es una cadena de 2–4 saltos breves que rebota entre la fila de arriba y la de
 *   abajo, de un colmillo a uno vecino del mismo lado (y, en la punta, al otro lado).
 * El dibujo: adapters/three/cuerpo-nube.ts.
 */

/** Un colmillo: su fila (0, arriba, en el hocico; 1, abajo, en la mandíbula), su lado (−1 izq., 1 der.) y cuál (0, el de atrás). */
export interface Colmillo {
  readonly fila: 0 | 1;
  readonly lado: -1 | 1;
  readonly i: number;
}

export interface PlanArcos {
  /** Cada cuánto, de media, un arco por su cuenta (s). */
  readonly hueco: number;
  /** Lo que tarda la cadena entera (s). */
  readonly duracion: number;
  /** Saltos por arco (mín., máx.). */
  readonly saltos: readonly [number, number];
  /** Lo que luce cada salto (s). */
  readonly brilla: number;
}

/** Un salto que luce ahora, de un colmillo a otro. */
export interface Arco {
  /** Qué arco (para elegir la forma quebrada de su salto: `n * 8 + salto`). */
  readonly n: number;
  readonly salto: number;
  readonly de: Colmillo;
  readonly a: Colmillo;
  /** Su luz ahora (0…1). */
  readonly brillo: number;
}

const azar = (semilla: number, k: number): (() => number) => rng((semilla ^ Math.imul(k + 7, 0x85ebca6b)) >>> 0);

/** La cadena de un arco: colmillos en que rebota, alternando fila, cada uno vecino del anterior. */
function cadena(r: () => number, saltos: readonly [number, number], porFila: number): Colmillo[] {
  const n = saltos[0] + Math.floor(r() * (saltos[1] - saltos[0] + 1));
  let c: Colmillo = { fila: r() < 0.5 ? 0 : 1, lado: r() < 0.5 ? -1 : 1, i: Math.floor(r() * porFila) };
  const out = [c];
  for (let s = 0; s < n; s++) {
    const fila: 0 | 1 = c.fila === 0 ? 1 : 0;
    // En la punta (el último colmillo), a veces cruza al otro lado: allí las dos filas se juntan en U.
    if (c.i === porFila - 1 && r() < 0.5) c = { fila, lado: c.lado === 1 ? -1 : 1, i: porFila - 1 };
    else c = { fila, lado: c.lado, i: Math.min(porFila - 1, Math.max(0, c.i + Math.floor(r() * 3) - 1)) };
    out.push(c);
  }
  return out;
}

/** El arco `k` de su propio reloj: cuándo empieza (s) y su cadena. */
export function arcoK(p: PlanArcos, semilla: number, k: number, porFila: number): { readonly inicio: number; readonly cadena: readonly Colmillo[] } {
  const r = azar(semilla, k);
  const inicio = k * p.hueco + r() * (p.hueco - p.duracion);
  return { inicio, cadena: cadena(r, p.saltos, porFila) };
}

/** La cadena que salta tras el destello `n` del cuerpo (empieza con su primer golpe). */
export function arcoDeDestello(p: PlanArcos, semilla: number, n: number, porFila: number): readonly Colmillo[] {
  return cadena(azar(semilla ^ 0x5bd1e995, n), p.saltos, porFila);
}

function lucen(p: PlanArcos, n: number, cad: readonly Colmillo[], s: number, out: Arco[]): void {
  if (s < 0 || s > p.duracion + p.brilla) return;
  const saltos = cad.length - 1;
  for (let h = 0; h < saltos; h++) {
    const ds = s - (h / saltos) * (p.duracion - p.brilla);
    if (ds < 0) continue;
    const brillo = Math.exp(-ds / (p.brilla / 3));
    if (brillo >= 0.05) out.push({ n, salto: h, de: cad[h]!, a: cad[h + 1]!, brillo });
  }
}

/**
 * Los saltos que lucen en el instante `t` (s): los de su propio reloj (`arcos`) y los que siguen a un destello del
 * cuerpo (`rayos`, el mismo reloj y semilla que los rayos de dentro). `porFila`: los colmillos por fila y lado.
 */
export function arcosEn(arcos: PlanArcos, rayos: PlanRayos, semilla: number, t: number, porFila: number): Arco[] {
  if (t < 0 || porFila < 1) return [];
  const out: Arco[] = [];
  const k = Math.floor(t / arcos.hueco);
  for (const kk of [k - 1, k]) {
    if (kk < 0) continue;
    const a = arcoK(arcos, semilla, kk, porFila);
    lucen(arcos, kk, a.cadena, t - a.inicio, out);
  }
  const kr = Math.floor(t / rayos.hueco);
  for (const kk of [kr - 1, kr]) {
    if (kk < 0) continue;
    const d = destelloK(rayos, semilla, kk);
    lucen(arcos, -1 - kk, arcoDeDestello(arcos, semilla, kk, porFila), t - d.inicio, out);
  }
  return out;
}

/** Lo que tarda en apagarse el rescoldo de la garganta tras un destello (s; nuestro). */
export const RESCOLDO = 0.45;
/** La luz de la boca sin destello: la nube cargada por dentro (nuestro). */
export const LUZ_BASE = 0.42;

/**
 * Cuánto luce la boca por dentro en `t` (0…1): la base, que chisporrotea (suma de senos de frecuencias que no casan:
 * no se repite a la vista), más el destello del cuerpo (su brillo) y su rescoldo, que se apaga en `RESCOLDO` s.
 */
export function luzBoca(rayos: PlanRayos, semilla: number, t: number): number {
  const vivo = 0.06 * Math.sin(2 * Math.PI * 7.3 * t) + 0.05 * Math.sin(2 * Math.PI * 11.9 * t + 1.3) + 0.04 * Math.sin(2 * Math.PI * 2.1 * t + 0.4);
  let latido = destelloEn(rayos, semilla, t)?.brillo ?? 0;
  const k = Math.floor(Math.max(0, t) / rayos.hueco);
  for (const kk of [k - 1, k]) {
    if (kk < 0) continue;
    const d = destelloK(rayos, semilla, kk);
    const fin = d.inicio + d.golpes[d.golpes.length - 1]!;
    if (t >= fin) latido = Math.max(latido, 0.7 * Math.exp(-(t - fin) / (RESCOLDO / 3)));
  }
  return Math.min(1, Math.max(0, LUZ_BASE + vivo * (1 - latido) + (1 - LUZ_BASE) * latido));
}

/**
 * Lo mínimo que debe medir algo en la escena para verse desde lejos: `minPx` píxeles físicos a la distancia de la cámara
 * (`unidadPorPx`: cuánto mide un píxel allí, en las mismas unidades). Así la boca se ve desde los pisos del reino.
 */
export const aLoMenos = (tam: number, unidadPorPx: number, minPx: number): number => Math.max(tam, unidadPorPx * minPx);
