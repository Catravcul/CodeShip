/**
 * LOS LÍMITES NATURALES DEL FONDO DE LA FOSA (Berón 2026-12-16 13:31: «en el fondo marino veo que hay una limitación
 * de hasta donde se puede llegar pero rompe el diseño, se ve irreal… utilizar las olas submarinas que dijimos o
 * torbellinos y otros fenómenos naturales exagerados para que hagan de verdaderos limitantes de hasta donde se puede
 * ir»). Ni pared invisible ni corte seco: en el borde del sitio, un anillo de torbellinos cuya corriente la devuelve
 * hacia dentro (y la arrastra de lado, como un remolino), y arriba la gran ola interna que la baja. La corriente empieza
 * en cero y crece con el cuadrado de lo que se ha entrado en la banda, hasta un tope mayor que cualquier marcha: quien
 * nada a v se para donde la corriente vale v (más deprisa, más adentro), sin chocar. Puro: el empuje en (x, y, z).
 *
 * Los fenómenos (remolinos que llegan al fondo, tormentas bentónicas, olas internas gigantes) son reales; su fuerza y
 * su forma de anillo, ficción (data/limites-fondo.ts, con sus fuentes).
 */

export interface LimiteNatural {
  /** El centro del sitio (m de la escena). */
  readonly centro: { readonly x: number; readonly z: number };
  /** Hasta aquí, agua tranquila (m desde el centro, en el plano). */
  readonly radioCalma: number;
  /** La banda de los torbellinos: de la calma al tope (m). */
  readonly bandaLateral: number;
  /** Por debajo, agua tranquila (m sobre el eje de la fosa). */
  readonly techoCalma: number;
  /** La banda de la gran ola interna (m). */
  readonly bandaTecho: number;
  /** La corriente en el tope (m/s): mayor que cualquier marcha. */
  readonly empujeTopeMs: number;
  /** Lo que arrastra de lado, por cada m/s que devuelve (el giro del remolino). */
  readonly giro: number;
  /** Los torbellinos que se ven: uno cada `pasoTorbellino` m del anillo, de `anchoTorbellino` m de radio. */
  readonly pasoTorbellino: number;
  readonly anchoTorbellino: number;
}

export interface V3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const radioTope = (L: LimiteNatural): number => L.radioCalma + L.bandaLateral;
export const techoTope = (L: LimiteNatural): number => L.techoCalma + L.bandaTecho;

/** Cuánto se ha entrado en cada banda (0 en la calma, 1 en el tope). */
function entrado(L: LimiteNatural, x: number, y: number, z: number): { lado: number; techo: number; r: number } {
  const r = Math.hypot(x - L.centro.x, z - L.centro.z);
  return { lado: clamp01((r - L.radioCalma) / L.bandaLateral), techo: clamp01((y - L.techoCalma) / L.bandaTecho), r };
}

/** Lo fuerte que es el borde aquí (0 tranquilo, 1 en el tope): para dibujarlo y avisar. */
export function intensidadBorde(L: LimiteNatural, x: number, y: number, z: number): number {
  const e = entrado(L, x, y, z);
  return Math.max(e.lado, e.techo);
}

/** La corriente del borde en (x, y, z), m/s: hacia dentro y de lado (los torbellinos) y hacia abajo (la ola). */
export function empujeBorde(L: LimiteNatural, x: number, y: number, z: number): V3 {
  const e = entrado(L, x, y, z);
  const vy = e.techo > 0 ? -L.empujeTopeMs * e.techo * e.techo : 0;
  if (e.lado <= 0 || e.r <= 0) return { x: 0, y: vy, z: 0 };
  const v = L.empujeTopeMs * e.lado * e.lado;
  const ux = (x - L.centro.x) / e.r;
  const uz = (z - L.centro.z) / e.r;
  // Inward, and sideways (anticlockwise seen from above) by `giro`.
  return { x: -ux * v - uz * v * L.giro, y: vy, z: -uz * v + ux * v * L.giro };
}

/** Hasta dónde llega quien nada a `v` m/s: donde la corriente hacia dentro (o hacia abajo) vale `v`. */
export function alcanceBorde(L: LimiteNatural, v: number): { radio: number; techo: number } {
  const k = Math.sqrt(clamp01(v / L.empujeTopeMs));
  return { radio: L.radioCalma + k * L.bandaLateral, techo: L.techoCalma + k * L.bandaTecho };
}

/** El tope, por si acaso (a él no se llega nadando: la corriente allí supera cualquier marcha). */
export function dentroDelTope(L: LimiteNatural, x: number, y: number, z: number): V3 {
  const R = radioTope(L);
  const dx = x - L.centro.x;
  const dz = z - L.centro.z;
  const r = Math.hypot(dx, dz);
  const k = r > R ? R / r : 1;
  return { x: L.centro.x + dx * k, y: Math.min(techoTope(L), y), z: L.centro.z + dz * k };
}

export interface Torbellino {
  readonly x: number;
  readonly z: number;
  /** Su radio (m) y hacia dónde gira (1 como las agujas del reloj vistas desde arriba, −1 al revés). */
  readonly r: number;
  readonly sentido: 1 | -1;
  /** Un número suyo, siempre el mismo (para sembrar sus partículas). */
  readonly id: number;
}

/**
 * Los torbellinos que se ven cerca de (x, z): dos anillos de columnas dentro de la banda (uno al empezar a notar la
 * corriente y otro más adentro, a medio paso), las de un anillo girando al revés que las del otro.
 */
export function torbellinosCerca(L: LimiteNatural, x: number, z: number, radio: number): Torbellino[] {
  const out: Torbellino[] = [];
  const anillos = [L.radioCalma + 0.2 * L.bandaLateral, L.radioCalma + 0.6 * L.bandaLateral];
  const r0 = Math.hypot(x - L.centro.x, z - L.centro.z);
  const a0 = Math.atan2(z - L.centro.z, x - L.centro.x);
  anillos.forEach((R, k) => {
    if (Math.abs(r0 - R) > radio) return;
    const n = Math.max(6, Math.round((2 * Math.PI * R) / L.pasoTorbellino));
    const paso = (2 * Math.PI) / n;
    const media = k * 0.5;
    const i0 = Math.round(a0 / paso - media);
    const span = Math.ceil(radio / (R * paso)) + 1;
    for (let i = i0 - span; i <= i0 + span; i++) {
      const a = (i + media) * paso;
      const t = { x: L.centro.x + R * Math.cos(a), z: L.centro.z + R * Math.sin(a) };
      if (Math.hypot(t.x - x, t.z - z) > radio) continue;
      const id = (((i % n) + n) % n) * 2 + k;
      out.push({ ...t, r: L.anchoTorbellino * (0.8 + 0.4 * (((id * 0.618034) % 1) + 0)), sentido: k === 0 ? 1 : -1, id });
    }
  });
  return out;
}
