/**
 * EL DUELO EN EL AGUA, ENCUADRADO (T34; Berón, D10: «Domenica debe verse en los duelos en el agua»;
 * docs/design/duelo-amistoso.md §En el agua). Nadando, ella tiene solo la cabeza fuera (sus pies 1,45 m bajo la
 * superficie), así que vista desde encima del agua y desde lejos (lo que pedía el largo de una ballena de 15 m) era un
 * punto bajo la superficie. Aquí, puro: ellos nadan como ella, con el lomo apenas fuera (`enElAgua`), y la cámara va
 * **bajo la superficie, detrás de su hombro y un poco por debajo de su pecho**, mirando un poco hacia arriba: ella se ve
 * entera, a contraluz de la superficie clara, y ellos delante; tan lejos como pidan ellos a lo ancho de la pantalla,
 * pero nunca tanto que ella ocupe menos de `MIN_ELLA` del alto, ni dentro de ninguno de ellos (las aletas de una
 * ballena abren 10 m), y con ella por encima del aviso del ataque. Los números son nuestros (licencia de juego).
 */
export interface P3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

export interface EncuadreAgua {
  /** Sus pies. */
  readonly ella: P3;
  /** Su alto (m). */
  readonly alto: number;
  /** Cada uno: dónde está (su base), su largo y su alto (m). */
  readonly ellos: readonly { readonly at: P3; readonly largo: number; readonly alto: number }[];
  /** La superficie y el fondo del agua donde nada. */
  readonly agua: { readonly top: number; readonly bottom: number };
  /** Hacia dónde está la cámara desde ella (rad, como `atan2(dx, dz)`); el mando la gira. */
  readonly yaw: number;
  /** Lo que el mando la sube (−) o la baja (+) desde la de partida (rad). */
  readonly pitch: number;
  /** El ángulo vertical de la cámara (grados) y su ancho / alto. */
  readonly fov: number;
  readonly aspecto: number;
}

/** De su alto, lo que les queda fuera del agua: el lomo y la aleta, como respira un cetáceo (licencia). */
export const ALTO_FUERA = 0.15;
/** La cámara, de partida: detrás de ella y algo a un lado (rad desde la dirección hacia ellos), para que su cuerpo no tape la cara del animal. */
export const YAW_AGUA = Math.PI - 0.45;
/** Lo que ella ocupa del alto de la pantalla, como poco y como mucho (más, el panel de arriba le tapa la cabeza). */
export const MIN_ELLA = 0.16;
export const MAX_ELLA = 0.19;
/** De partida, la cámara algo por debajo de su pecho (rad): la ve a contraluz de la superficie. */
const PITCH_BASE = 0.2;
/**
 * Dónde queda su centro en la pantalla (de −1, abajo, a 1, arriba): entre el panel de arriba (hasta ~0,53) y el aviso
 * del ataque (centrado, desde el 42 % del alto: 0,16), que si no le tapa el cuerpo justo cuando tiene que esquivar.
 */
export const ELLA_EN_PANTALLA = 0.35;
/** A la superficie y al fondo, como poco (m): la cámara no los cruza. */
const HOLGURA = 0.3;

/** Su base en el agua: nada con el lomo apenas fuera, como ella con la cabeza. */
export const enElAgua = (top: number, alto: number): number => top - (1 - ALTO_FUERA) * alto;

/** Dónde va la cámara y adónde mira; `ella`, lo que ella ocupa del alto de la pantalla. */
export function encuadreAgua(o: EncuadreAgua): { pos: P3; mira: P3; ella: number } {
  const tanV = Math.tan((o.fov * Math.PI) / 360);
  const tanH = tanV * o.aspecto;
  const techo = o.agua.top - HOLGURA;
  const suelo = Math.min(techo, o.agua.bottom + HOLGURA);
  // Su pecho, el centro de todo.
  const c = { x: o.ella.x, y: Math.min(techo, o.ella.y + 0.6 * o.alto), z: o.ella.z };
  const n = o.ellos.length || 1;
  const mid = { x: o.ellos.reduce((s, e) => s + e.at.x, 0) / n, z: o.ellos.reduce((s, e) => s + e.at.z, 0) / n };
  const p = PITCH_BASE + o.pitch;
  // La dirección de la vista (de la cámara hacia ella), en planta, y su perpendicular.
  const f = { x: -Math.sin(o.yaw), z: -Math.cos(o.yaw) };
  // Tan lejos como pidan ellos a lo ancho (con su medio largo), sin que ella baje de MIN_ELLA.
  const dMax = o.alto / (2 * tanV * MIN_ELLA);
  let d = o.alto / (2 * tanV * MAX_ELLA);
  for (const e of o.ellos) {
    const vx = e.at.x - c.x;
    const vz = e.at.z - c.z;
    const fwd = vx * f.x + vz * f.z;
    const lat = Math.abs(vx * f.z - vz * f.x);
    d = Math.max(d, (lat + e.largo / 2) / (0.92 * tanH) - fwd);
  }
  d = Math.min(d, dMax);
  const at = (d: number) => {
    const h = d * Math.cos(p);
    return { x: c.x - f.x * h, y: Math.max(suelo, Math.min(techo, c.y - Math.sin(p) * d)), z: c.z - f.z * h };
  };
  // Nunca dentro de ninguno (su medio largo y un poco): se acerca a ella hasta salir.
  const dentro = (q: P3) => o.ellos.some((e) => Math.hypot(q.x - e.at.x, q.z - e.at.z) < e.largo / 2 + 0.4);
  while (d > 1.2 && dentro(at(d))) d -= 0.2;
  const pos = at(d);
  // Mira a un punto entre ella y ellos (a lo ancho, sin que ella pase de un 40 % del medio ancho: de lado se salía), a
  // la altura que deja su centro en ELLA_EN_PANTALLA.
  const hd = Math.hypot(c.x - pos.x, c.z - pos.z) || 1e-3;
  const v = { x: 0.3 * (mid.x - c.x), z: 0.3 * (mid.z - c.z) };
  const ade = v.x * f.x + v.z * f.z;
  const lado = { x: v.x - ade * f.x, z: v.z - ade * f.z };
  const ln = Math.hypot(lado.x, lado.z);
  const k = ln > 0 ? Math.min(1, (0.4 * hd * tanH) / ln) : 0;
  const t = { x: c.x + Math.max(0, ade) * f.x + k * lado.x, z: c.z + Math.max(0, ade) * f.z + k * lado.z };
  const sube = Math.atan2(o.ella.y + o.alto / 2 - pos.y, hd) - Math.atan(ELLA_EN_PANTALLA * tanV);
  const mira = { x: t.x, y: pos.y + Math.tan(sube) * Math.hypot(t.x - pos.x, t.z - pos.z), z: t.z };
  const lejos = Math.hypot(pos.x - c.x, pos.y - c.y, pos.z - c.z);
  return { pos, mira, ella: o.alto / (2 * lejos * tanV) };
}
