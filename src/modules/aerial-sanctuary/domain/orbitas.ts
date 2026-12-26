/**
 * ÓRBITAS (D43, T50; docs/design/montana-hueca.md «El centro galáctico»): the real sky's frames and motions, pure, for the
 * solar system that orbits Sagittarius A* in the middle of the hall (data/centro-galactico.ts).
 *
 * Frames (all right-handed): the ecliptic (x the vernal equinox, z the north ecliptic pole), the equatorial (ICRF/J2000:
 * x the equinox, z the north celestial pole), the galactic (x towards the galaxy's centre, y towards l = 90°, the way the
 * Sun goes, z the north galactic pole) and the hall's (x, y up, z): the north galactic pole up, the galaxy's plane the
 * lake's surface. Times in the game's seconds; real periods in days, compressed by one power law (`comprimido`).
 */

export interface V3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

const RAD = Math.PI / 180;
const dot = (a: V3, b: V3) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a: V3, b: V3): V3 => ({ x: a.y * b.z - a.z * b.y, y: a.z * b.x - a.x * b.z, z: a.x * b.y - a.y * b.x });
const unit = (a: V3): V3 => {
  const l = Math.hypot(a.x, a.y, a.z) || 1;
  return { x: a.x / l, y: a.y / l, z: a.z / l };
};
const add = (a: V3, b: V3, k = 1): V3 => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k });
const scale = (a: V3, k: number): V3 => ({ x: a.x * k, y: a.y * k, z: a.z * k });

/** The angle between two directions, degrees. */
export const angleDeg = (a: V3, b: V3): number => Math.acos(Math.max(-1, Math.min(1, dot(unit(a), unit(b))))) / RAD;

/**
 * A real period (days; negative: retrograde) as the game's seconds: `base` seconds for a year, and the ratio between
 * two periods to the power `k` (k = 1 would be real time sped up; 0,2 the fifth root: the galaxy's year, 230 million
 * of ours, is 47 years instead of 230 million). Keeps the order and the sense.
 */
export function comprimido(days: number, law: { readonly base: number; readonly k: number }): number {
  return Math.sign(days) * law.base * (Math.abs(days) / 365.25) ** law.k;
}

/** A direction from its right ascension and declination (equatorial, J2000), degrees. */
export function poloDe(raDeg: number, decDeg: number): V3 {
  const a = raDeg * RAD;
  const d = decDeg * RAD;
  return { x: Math.cos(d) * Math.cos(a), y: Math.cos(d) * Math.sin(a), z: Math.sin(d) };
}

/** The obliquity of the ecliptic at J2000, degrees (IAU 1976: 23° 26′ 21,448″). */
export const OBLICUIDAD_J2000 = 23.4392911;

/** Ecliptic (J2000) to equatorial (J2000): a turn of the obliquity about the equinox. */
export function eclipticaAEcuatorial(v: V3): V3 {
  const e = OBLICUIDAD_J2000 * RAD;
  return { x: v.x, y: v.y * Math.cos(e) - v.z * Math.sin(e), z: v.y * Math.sin(e) + v.z * Math.cos(e) };
}
/** Equatorial (J2000) to ecliptic (J2000): the turn back. */
export function ecuatorialAEcliptica(v: V3): V3 {
  const e = OBLICUIDAD_J2000 * RAD;
  return { x: v.x, y: v.y * Math.cos(e) + v.z * Math.sin(e), z: -v.y * Math.sin(e) + v.z * Math.cos(e) };
}
/**
 * The ecliptic to the hall (D78, T68: the solar system in the sphere's middle, its plane the hall's level): the
 * ecliptic's north pole up (hall y), the equinox along the hall's x, the ecliptic's y along the hall's −z (a turn).
 */
export const eclipticaAEsfera = (v: V3): V3 => ({ x: v.x, y: v.z, z: -v.y });

/**
 * Equatorial (ICRS/J2000) to galactic: the Hipparcos matrix (ESA 1997, The Hipparcos and Tycho Catalogues, vol. 1,
 * §1.5.3, eq. 1.5.11), REAL.
 */
const A_G = [
  [-0.0548755604, -0.873437090, -0.4838350155],
  [0.4941094279, -0.44482963, 0.7469822445],
  [-0.867666149, -0.1980763734, 0.4559837762],
] as const;
export function ecuatorialAGalactica(v: V3): V3 {
  const r = (i: 0 | 1 | 2) => A_G[i][0] * v.x + A_G[i][1] * v.y + A_G[i][2] * v.z;
  return { x: r(0), y: r(1), z: r(2) };
}

/**
 * Galactic to the hall's frame, fixed (not turning with the Sun): with the Sun at bearing `phi0Deg` round the middle at
 * the start (0 along +x, 90 along +z), the galaxy's centre (galactic x) is from there to the middle, its north pole
 * (galactic z) up, and l = 90° (galactic y, the way the Sun goes) completes them: the galaxy then turns clockwise seen
 * from its north pole, as the real one (its angular momentum points to the south galactic pole).
 */
export function galacticaAEsfera(v: V3, phi0Deg: number): V3 {
  const c = Math.cos(phi0Deg * RAD);
  const s = Math.sin(phi0Deg * RAD);
  return { x: -c * v.x - s * v.y, y: v.z, z: -s * v.x + c * v.y };
}

/** A circular orbit's elements (real ones: JPL's, at J2000): its radius (ours), inclination, ascending node and mean longitude. */
export interface Orbita {
  readonly a: number;
  readonly incDeg: number;
  readonly nodeDeg: number;
  readonly L0Deg: number;
}

/**
 * Where a body on a circular orbit is at time `t` (its period `P`, the same units), in its plane's frame (the ecliptic):
 * its mean longitude grows counter-clockwise seen from the plane's north (every planet's orbit is prograde).
 */
export function circular(o: Orbita, t: number, P: number): V3 {
  const L = (o.L0Deg + (360 * t) / P) * RAD;
  const W = o.nodeDeg * RAD;
  const i = o.incDeg * RAD;
  const u = L - W;
  return {
    x: o.a * (Math.cos(W) * Math.cos(u) - Math.sin(W) * Math.sin(u) * Math.cos(i)),
    y: o.a * (Math.sin(W) * Math.cos(u) + Math.cos(W) * Math.sin(u) * Math.cos(i)),
    z: o.a * Math.sin(u) * Math.sin(i),
  };
}

/** A body's axes as it turns: y its pole, x its prime meridian, z = x × y. */
export interface Ejes {
  readonly x: V3;
  readonly y: V3;
  readonly z: V3;
}

/**
 * A body turning on its pole `p` (as the IAU gives it: the pole on the north side of the invariable plane; its period
 * negative when it turns the other way, Venus and Uranus): its axes at time `t`. Its prime meridian starts at the node of
 * its equator on the frame's equator (the IAU's Q) and goes round by W = 360° t / P.
 */
export function giro(p: V3, t: number, P: number): Ejes {
  const y = unit(p);
  const q = Math.hypot(y.x, y.y) < 1e-9 ? { x: 1, y: 0, z: 0 } : unit({ x: -y.y, y: y.x, z: 0 });
  const W = (2 * Math.PI * t) / P;
  const x = add(scale(q, Math.cos(W)), cross(y, q), Math.sin(W));
  return { x, y, z: cross(x, y) };
}

/** Each of a frame change's axes: a vector in the source frame taken to the target one (for a frame, three columns). */
export function enMarco(v: V3, m: Ejes): V3 {
  return add(add(scale(m.x, v.x), m.y, v.y), m.z, v.z);
}
