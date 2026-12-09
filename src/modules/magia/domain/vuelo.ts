/**
 * EL HECHIZO DE VOLAR (T45; Berón 2026-12-09, D35: «Volar es un hechizo: ahora mismo parece un mando específico del
 * santuario 3 y no es así, se debe lanzar desde el grimorio»). Volar es el subproducto del control gravitatorio
 * (docs/design/gravedad-s3.md): lanzarlo lo enciende y despega; mientras está encendido, A vuelve a despegar y anda por
 * paredes y techos; lanzarlo otra vez la baja hasta posarse y lo apaga. Cold Sanctuary
 * (`capabilities-and-embodiment.md`): «moverse = piernas o levitación», cada hechizo con su vía del cuerpo o del grimorio.
 * Ficción. Puro: la escena (src/aerial-sanctuary.ts, src/sanctuary-one.ts) lo aplica con su `GravityControl`.
 */

/** Dónde está con el control: andando (o nadando), en una pared o un techo, o en el aire (gravity-control.ts `GravState`). */
export type EstadoVuelo = "suelo" | "pared" | "vuelo";

/** Lo que hace lanzar «Volar» ahora. */
export type AccionVolar =
  /** Enciende el control gravitatorio y despega (del suelo o del agua). */
  | "despegar"
  /** Volando o en una pared: baja hasta posarse en lo que haya debajo, y allí se apaga. */
  | "aterrizar"
  /** Posada con el control aún encendido: lo apaga (vuelve la gravedad de siempre). */
  | "apagar";

export function alLanzarVolar(s: { readonly on: boolean; readonly estado: EstadoVuelo }): AccionVolar {
  if (!s.on) return "despegar";
  return s.estado === "suelo" ? "apagar" : "aterrizar";
}

/** Aterrizando, ¿ya se posó (un suelo o el agua) y se apaga el control? En una pared aún sigue bajando. */
export function aterrizado(s: { readonly aterrizando: boolean; readonly estado: EstadoVuelo }): boolean {
  return s.aterrizando && s.estado === "suelo";
}
