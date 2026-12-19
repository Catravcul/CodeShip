/**
 * O16 (Berón 2026-12-16 21:41: «en el fondo marino, cuando fui a la barrera, ¿se mostraba aún el botón con el mensaje
 * para abrir la escotilla? Solo debe mostrarse en un radio de la escotilla»): EL BOTÓN NARANJA DE UNA COMPUERTA, SOLO
 * JUNTO A ELLA. Antes el fondo lo daba por la distancia en planta y una altura fija (< 30 m), y solo lo repintaba al
 * cambiar: ahora es la distancia de verdad (en 3D) a la boca de la compuerta, la misma en toda escena con compuerta.
 */
export interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

/** El radio alrededor de la boca de una compuerta en el que sale su botón (m; nuestro: el aro del fondo mide 11 m de radio y el submarino amarra a 17 m). */
export const RADIO_BOTON_COMPUERTA_M = 22;

/** Si está tan cerca de la boca `boca` de la compuerta (en 3D) que su botón naranja debe salir. */
export const junto = (yo: P3, boca: P3, radio = RADIO_BOTON_COMPUERTA_M): boolean => Math.hypot(yo.x - boca.x, yo.y - boca.y, yo.z - boca.z) <= radio;
