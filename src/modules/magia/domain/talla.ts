import type { Reality } from "@core/reality";

/**
 * EL HECHIZO DE TALLA (T21 y T23; Berón 2026-12-07 17:53: «agrega el hechizo de tamaño para que los insectos puedan
 * entrar en las áreas humanas con un tamaño adecuado»). Quien lo lanza cambia de tamaño: los insectos gigantes encogen
 * al entrar en un área humana (un puesto, una sala) y crecen al salir. Su talla es la humana si cabe, y si no, la mayor
 * que cabe por la puerta y bajo el techo de la sala, con holgura: así nunca choca con muros ni puertas.
 *
 * FICCIÓN el hechizo; REAL la puerta corriente.
 */

interface Dato<T> {
  readonly value: T;
  readonly reality: Reality;
  readonly source: string;
}

/** La talla humana a la que encogen (una persona alta). */
export const TALLA_HUMANA: Dato<number> = { value: 1.85, reality: "ficcion", source: "nuestro (T21): la talla de una persona alta, para las salas a la medida humana" };

/** La altura de una puerta corriente, m. */
export const PUERTA_ALTO: Dato<number> = { value: 2.1, reality: "real", source: "las puertas de paso corrientes miden 2,03 m (80 in, EE. UU.) a 2,10 m (España, UNE 56803) de alto" };

/** Holgura (m): a cada lado de la puerta y sobre la cabeza (nuestra). */
export const HOLGURA = { lado: 0.15, techo: 0.2 } as const;

/** Las proporciones de un cuerpo: su ancho por cada metro de alto (el insecto-humano erguido, sin antenas). */
export interface Proporcion {
  readonly ancho: number;
}

/** Por dónde entra: la puerta del área y la sala (su alto libre). */
export interface Paso {
  readonly puerta: { readonly ancho: number; readonly alto: number };
  readonly sala: { readonly alto: number };
}

/** La mayor talla (alto, m) con que ese cuerpo pasa la puerta y está en la sala sin tocar nada. */
export function tallaQueCabe(p: Proporcion, paso: Paso): number {
  const porAlto = Math.min(paso.puerta.alto, paso.sala.alto) - HOLGURA.techo;
  const porAncho = p.ancho > 0 ? (paso.puerta.ancho - 2 * HOLGURA.lado) / p.ancho : Infinity;
  return Math.max(0, Math.min(porAlto, porAncho));
}

/** La talla a la que encoge para entrar: la humana (o la que se pida) si cabe; si no, la que cabe. */
export function tallaParaEntrar(p: Proporcion, paso: Paso, deseada = TALLA_HUMANA.value): number {
  return Math.min(deseada, tallaQueCabe(p, paso));
}

/** ¿Pasa ese cuerpo, de alto `alto`, por la puerta y cabe en la sala? */
export function cabe(alto: number, p: Proporcion, paso: Paso): boolean {
  return alto <= tallaQueCabe(p, paso) + 1e-9;
}
