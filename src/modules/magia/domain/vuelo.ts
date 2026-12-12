/**
 * EL HECHIZO DE VOLAR (T45; Berón 2026-12-09, D35: «Volar es un hechizo… se debe lanzar desde el grimorio»; T48,
 * 2026-12-10, D40: «vamos a quitar el cambio de gravedad, nos quedamos con un volar más normal y fácil de usar»; T54,
 * D49: «para el vuelo debe haber un botón para desactivar, de modo que no deja de volar ni aunque toque suelo ni aunque
 * esté bajo el agua; … hacer clic de nuevo sobre el hechizo para cancelarlo»).
 *
 * Un **hechizo de estado** (grimorio.ts `alternar`): **lanzarlo lo activa y despega** (sube sola unos metros, del suelo
 * o del agua); en el aire el joystick «Moverse» la lleva, **A (mantener) sube, X (mantener) baja**, B acelera y L/R
 * cambian la marcha. **Tocar el suelo no la posa** (vuela a ras, deslizándose sobre él) y **bajo el agua sigue volando**
 * (más despacio). **Solo se apaga al cancelarlo** (pulsarlo otra vez en el grimorio o en el mando de hechizos): si
 * vuela, baja hasta posarse. T56 (Berón 2026-12-11, D51: «no entiendo para qué sirve ZR; si quiero dejar de volar
 * simplemente lo cancelo en el grimorio»): sin ZR «Al suelo». Si con el hechizo activo queda de pie (un salto de sitio
 * la deja en el suelo), **A «Subir»** la vuelve a subir, gratis. Cold Sanctuary (`capabilities-and-embodiment.md`): «moverse = piernas o levitación».
 * Ficción. Puro: la escena (src/aerial-sanctuary.ts, src/sanctuary-one.ts) lo aplica con su `VueloLibre`
 * (aerial-sanctuary/domain/vuelo-libre.ts, `VueloInput.posar`).
 */

/** Lo que hace la escena. */
export type AccionVolar =
  /** En el suelo o en el agua: despega. */
  | "despegar"
  /** Volando: baja hasta posarse en lo que haya debajo (un suelo, lo alto de algo, el agua). */
  | "aterrizar";

/** Lo que haría la escena ahora (despegar posada, posarse volando). */
export function alLanzarVolar(s: { readonly volando: boolean }): AccionVolar {
  return s.volando ? "aterrizar" : "despegar";
}

/**
 * T54: pulsar «Volar» en el grimorio: si no está activo, se activa y despega; si lo está, se cancela (y si vuela, baja
 * hasta posarse; si ya andaba o nadaba con él activo, solo se apaga).
 */
export function alPulsarVolar(s: { readonly activo: boolean; readonly volando: boolean }): { readonly hechizo: "activar" | "cancelar"; readonly escena?: AccionVolar } {
  if (!s.activo) return { hechizo: "activar", escena: "despegar" };
  return s.volando ? { hechizo: "cancelar", escena: "aterrizar" } : { hechizo: "cancelar" };
}

/**
 * Los botones que cambian en el aire (el resto, como en el suelo: B «Acelerar», L/R las marchas). Los dos en el anillo de
 * «Mirar» (reglas.md §5.1), en huecos que ya existen (la disposición del mando no cambia). T56 (D51): ZR queda libre en
 * el aire como en el suelo (su marca atenuada, sin hueco nuevo).
 */
export const MANDO_VUELO = {
  A: { label: "Subir", hold: true, aria: "Subir (mantener)" },
  X: { label: "Bajar", hold: true, aria: "Bajar (mantener; para dejar de volar, pulsa «Volar» en los hechizos)" },
} as const;

/** T54: de pie o nadando con el vuelo activo (tras un salto de sitio), A vuelve a subir (en vez de saltar). */
export const MANDO_POSADA = {
  A: { label: "Subir", hold: true, aria: "Subir: vuelves a volar (el hechizo «Volar» sigue activo)" },
} as const;
