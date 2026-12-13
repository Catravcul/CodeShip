/**
 * T66 (D72): where the camera of a camera cinematic stands (docs/design/cinematicas.md): round the event, slowly, a
 * little above it, far enough to see it whole (`radioM`, the subject's size). Pure.
 */
export interface Punto {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
/** How far from the subject (its size × 4, between 0,2 m —D127: the pig's zygote, 12 cm— and 400 m), how high (a third of that) and how fast it turns (rad/s). */
export const ORBITA = { veces: 4, minM: 0.2, maxM: 400, alto: 0.33, giro: 0.22 } as const;

export function distanciaCine(radioM: number): number {
  return Math.min(ORBITA.maxM, Math.max(ORBITA.minM, radioM * ORBITA.veces));
}

/** The camera's place at `t` s, starting from the angle `a0` (the one the camera had, so it does not jump round). */
export function poseCine(foco: Punto, radioM: number, t: number, a0: number): Punto {
  const d = distanciaCine(radioM);
  const a = a0 + ORBITA.giro * t;
  return { x: foco.x + Math.sin(a) * d, y: foco.y + d * ORBITA.alto, z: foco.z + Math.cos(a) * d };
}

/** The angle round `foco` the camera is at now (to start the orbit there). */
export const anguloDesde = (foco: Punto, cam: Punto): number => Math.atan2(cam.x - foco.x, cam.z - foco.z);

/**
 * How fast an event's clock must run so that what is left of it (`falta`, in its own units) fits in `quedanS` real
 * seconds: never slower than its own pace (`ritmo`, units per second).
 */
export function ritmoCine(falta: number, quedanS: number, ritmo: number): number {
  if (falta <= 0) return ritmo;
  return Math.max(ritmo, falta / Math.max(0.5, quedanS));
}
