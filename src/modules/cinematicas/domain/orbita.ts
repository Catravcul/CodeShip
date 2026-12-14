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

/**
 * T120 (D158): FOLLOWING A FAST SUBJECT. The point the camera looks at eased towards the subject (to smooth its sway,
 * T74), so a subject swimming fast (the horseshoe crab's larva leaving the black hole, ~100 m/s with the cinematic's
 * speed-up) stayed v/3 m behind it: small and off the middle of the frame. Now it also moves with the subject's
 * smoothed velocity (a slow low-pass: the sway, quick and back and forth, averages out of it), so a steady swim stays in
 * the middle and only the sway is eased. Pure.
 */
export const SEGUIR = { foco: 3, vel: 2 } as const;
export interface Seguidor {
  readonly look: Punto;
  /** The subject's smoothed velocity, m/s. */
  readonly vel: Punto;
  /** Where the subject was last frame. */
  readonly prev: Punto;
}
export const empiezaSeguir = (f: Punto): Seguidor => ({ look: { ...f }, vel: { x: 0, y: 0, z: 0 }, prev: { ...f } });
export function seguirFoco(s: Seguidor, f: Punto, dt: number): Seguidor {
  if (dt <= 0) return s;
  const kv = 1 - Math.exp(-SEGUIR.vel * dt);
  const kl = 1 - Math.exp(-SEGUIR.foco * dt);
  const v = { x: (f.x - s.prev.x) / dt, y: (f.y - s.prev.y) / dt, z: (f.z - s.prev.z) / dt };
  const vel = { x: s.vel.x + (v.x - s.vel.x) * kv, y: s.vel.y + (v.y - s.vel.y) * kv, z: s.vel.z + (v.z - s.vel.z) * kv };
  const l = { x: s.look.x + vel.x * dt, y: s.look.y + vel.y * dt, z: s.look.z + vel.z * dt };
  return { look: { x: l.x + (f.x - l.x) * kl, y: l.y + (f.y - l.y) * kl, z: l.z + (f.z - l.z) * kl }, vel, prev: { ...f } };
}
