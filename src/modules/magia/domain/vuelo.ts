/**
 * EL HECHIZO DE VOLAR (T45; Berón 2026-12-09, D35: «Volar es un hechizo… se debe lanzar desde el grimorio»; T48,
 * 2026-12-10, D40: «vamos a quitar el cambio de gravedad, nos quedamos con un volar más normal y fácil de usar»). Ya no
 * enciende un control gravitatorio ni anda por paredes: **lanzarlo despega** (sube sola unos metros, del suelo o del
 * agua); en el aire el joystick «Moverse» la lleva, **A (mantener) sube, X (mantener) baja**, B acelera y L/R cambian la
 * marcha; **se posa** al tocar un suelo, lo alto de algo o el agua, al pulsar **ZR «Posarse»** o al lanzarlo otra vez
 * (baja hasta tocar). Cold Sanctuary (`capabilities-and-embodiment.md`): «moverse = piernas o levitación». Ficción.
 * Puro: la escena (src/aerial-sanctuary.ts, src/sanctuary-one.ts) lo aplica con su `VueloLibre`
 * (aerial-sanctuary/domain/vuelo-libre.ts).
 */

/** Lo que hace lanzar «Volar» ahora. */
export type AccionVolar =
  /** En el suelo o en el agua: despega. */
  | "despegar"
  /** Volando: baja hasta posarse en lo que haya debajo (un suelo, lo alto de algo, el agua). */
  | "aterrizar";

export function alLanzarVolar(s: { readonly volando: boolean }): AccionVolar {
  return s.volando ? "aterrizar" : "despegar";
}

/**
 * Los botones que cambian en el aire (el resto, como en el suelo: B «Acelerar», L/R las marchas). Todos en el anillo de
 * «Mirar» (reglas.md §5.1), en huecos que ya existen (la disposición del mando no cambia): A y X dentro, ZR fuera.
 */
export const MANDO_VUELO = {
  A: { label: "Subir", hold: true, aria: "Subir (mantener)" },
  X: { label: "Bajar", hold: true, aria: "Bajar (mantener)" },
  ZR: { label: "Posarse", hold: false, aria: "Posarse: baja hasta tocar el suelo o el agua" },
} as const;
