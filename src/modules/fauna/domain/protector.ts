import { tamanoAnaconda } from "@modules/sanctuary-one/domain/anaconda";
import { ESCALA_EMBLEMA } from "./emblema";

/**
 * THE PROTECTORS' COMMON SIZE (D134, T103–T104; Berón 2026-12-14: «los protectores deben tener un tamaño similar entre
 * sí… deben crecer para estar a la par con la anaconda»). The anaconda of the 1 is the measure: grown up (4,6 m real) at
 * the emblems' scale (×776, `ESCALA_EMBLEMA`), ~3 569 m from head to tail in the scene. Every other protector (the
 * kraken of the 2, the dragon of the 3…) is drawn so that its own length from head to tail is that one: its scale is
 * `escalaProtector(its real length)`. Ficción (the size); each body keeps its real proportions. Docs:
 * docs/design/emblemas-y-protectores.md §Una sola talla para los protectores.
 */
export const LARGO_PROTECTOR = tamanoAnaconda(ESCALA_EMBLEMA).largo;

/** How far a protector's length may be from the anaconda's and still be «parecido» (nuestro: ±15 %). */
export const TOLERANCIA_PROTECTOR = 0.15;

/** The scale that makes a protector `largoReal` m long (head to tail, real) as long as the anaconda. */
export const escalaProtector = (largoReal: number, largo: number = LARGO_PROTECTOR): number => largo / largoReal;

/** Whether a protector `largo` m long in the scene is at the anaconda's size (within the tolerance). */
export const aLaPar = (largo: number, ref: number = LARGO_PROTECTOR): boolean => Math.abs(largo / ref - 1) <= TOLERANCIA_PROTECTOR;
