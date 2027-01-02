import type { V3 } from "./limite-escalonado";

/**
 * LA BARRERA ESFÉRICA (O13; Berón 2026-12-16 21:07: «en mi mente el fondo marino se parecería a la nave, igualmente
 * tendría unos límites como si estuviera en una esfera y dichos límites se verían parecido al cielo de sanctuary3 pero más
 * animado, como si estuviera lleno de nubes que chocan y fusionan entre sí, empujando hacia uno y otro lugar, quizás
 * incluso cambiando la dirección en que empujan… al acercarme me vería arrastrado débilmente o expulsado, pero podría
 * seguir y llegar a un punto en que la corriente es tan fuerte que me manda a volar a gran velocidad… una barrera de agua
 * con la que se puede luchar pero quizás no vencer… también ocultaría lo que hay al otro lado»).
 *
 * Una esfera de agua tranquila y, por fuera, tres capas en escalada, a la misma distancia del centro en cualquier
 * dirección (de lado, arriba o en diagonal: no hay techo ni cuadrado):
 *
 * 1. **El aviso** (`bandaAviso`): el agua la arrastra débilmente (como mucho `empujeAvisoMs`, menos que nadar despacio),
 *    sobre todo a lo largo de la pared, por donde la llevan las masas de agua; a ratos la expulsa hacia dentro.
 * 2. **La expulsión** (`bandaEmpuje`): la corriente la echa hacia dentro, cada vez más, hasta `empujeFuerteMs`; quien
 *    nada a v se para donde la corriente vale v (se puede luchar: a más marcha, más adentro).
 * 3. **La capa que lanza** (`bandaLanza`): quien llega (solo a las marchas más altas) sale despedido hacia dentro a
 *    `lanzaMs` (`lanzamiento`); nunca se pasa (`dentroDeLaBarrera`).
 *
 * La dirección cambia en el tiempo y de un sitio a otro: sobre la esfera giran unas pocas **celdas** (remolinos), cada una
 * con su fuerza que crece, mengua y cambia de signo, y que derivan despacio, de modo que se acercan, chocan y se funden
 * (`celdasBarrera`); el flujo es tangente a la esfera, el de una función de corriente suma de campanas de von Mises
 * (`flujoBarrera`). La misma fórmula la dibuja la vista (adapters/three/fondo-barrera.ts), así que lo que se ve empujar es
 * lo que empuja. Puro.
 *
 * Fenómenos reales que imita (corrientes de fondo, remolinos, frentes, corrientes de turbidez), con sus fuentes, en
 * `aerial-sanctuary/data/limites-fondo.ts` `FENOMENOS_BARRERA`; la esfera, las capas y su fuerza, nuestras.
 */
export interface BarreraEsferica {
  /** El centro de la esfera (m de la escena). */
  readonly centro: V3;
  /** Hasta aquí, agua tranquila (m desde el centro). */
  readonly radioCalma: number;
  /** Las tres capas, de dentro afuera (m). */
  readonly bandaAviso: number;
  readonly bandaEmpuje: number;
  readonly bandaLanza: number;
  /** Lo más que arrastra el aviso (m/s): menos que el paso más lento. */
  readonly empujeAvisoMs: number;
  /** La corriente al acabar la expulsión (m/s): más que casi todas las marchas, no que la última. */
  readonly empujeFuerteMs: number;
  /** A lo que lanza la capa de fuera (m/s). */
  readonly lanzaMs: number;
  /** Cuántas celdas (remolinos) hay sobre la esfera, lo estrechas que son (κ de von Mises) y su ritmo (s). */
  readonly celdas: number;
  readonly kappa: number;
  readonly periodoS: number;
}

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));

export const radioEmpuje = (B: BarreraEsferica): number => B.radioCalma + B.bandaAviso;
export const radioLanza = (B: BarreraEsferica): number => radioEmpuje(B) + B.bandaEmpuje;
export const radioTopeBarrera = (B: BarreraEsferica): number => radioLanza(B) + B.bandaLanza;

/** Lo lejos del centro y la dirección hacia fuera (unitaria; en el centro, arriba). */
export function radialEsfera(B: BarreraEsferica, p: V3): { d: number; n: V3 } {
  const x = p.x - B.centro.x;
  const y = p.y - B.centro.y;
  const z = p.z - B.centro.z;
  const d = Math.hypot(x, y, z);
  return d > 0 ? { d, n: { x: x / d, y: y / d, z: z / d } } : { d: 0, n: { x: 0, y: 1, z: 0 } };
}

const h = (i: number, k: number): number => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

/** El punto i de n repartidos por igual en la esfera (Fibonacci). */
function fibonacci(i: number, n: number): V3 {
  const y = 1 - (2 * (i + 0.5)) / n;
  const r = Math.sqrt(Math.max(0, 1 - y * y));
  const a = i * Math.PI * (3 - Math.sqrt(5));
  return { x: r * Math.cos(a), y, z: r * Math.sin(a) };
}

/** v girado un ángulo a alrededor del eje unitario k (Rodrigues). */
function girar(v: V3, k: V3, a: number): V3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  const kv = k.x * v.x + k.y * v.y + k.z * v.z;
  return {
    x: v.x * c + (k.y * v.z - k.z * v.y) * s + k.x * kv * (1 - c),
    y: v.y * c + (k.z * v.x - k.x * v.z) * s + k.y * kv * (1 - c),
    z: v.z * c + (k.x * v.y - k.y * v.x) * s + k.z * kv * (1 - c),
  };
}

export interface CeldaBarrera extends V3 {
  /** Su fuerza ahora (−1..1; el signo, hacia dónde gira). */
  readonly s: number;
}

/**
 * Las celdas en el segundo t: cada una deriva sobre la esfera alrededor de su propio eje (una vuelta en 1–3 periodos)
 * y su fuerza late y cambia de signo (en 0,7–1,3 periodos): se acercan, chocan y se funden.
 */
export function celdasBarrera(B: BarreraEsferica, t: number): CeldaBarrera[] {
  const out: CeldaBarrera[] = [];
  for (let k = 0; k < B.celdas; k++) {
    const base = fibonacci(k, B.celdas);
    const eje = fibonacci((k * 5 + 3) % (2 * B.celdas + 1), 2 * B.celdas + 1);
    const w = ((h(k, 1) < 0.5 ? -1 : 1) * 2 * Math.PI) / (B.periodoS * (1 + 2 * h(k, 2)));
    const c = girar(base, eje, w * t);
    const s = Math.sin((2 * Math.PI * t) / (B.periodoS * (0.7 + 0.6 * h(k, 3))) + 2 * Math.PI * h(k, 4));
    const m = Math.hypot(c.x, c.y, c.z);
    out.push({ x: c.x / m, y: c.y / m, z: c.z / m, s });
  }
  return out;
}

/** Lo que mide el flujo crudo de una celda sola en su anillo más rápido, para llevarlo a 0–1. */
const escala = (k: number): number => {
  // max of e^{κ(cosθ−1)} sinθ, at cosθ = (√(1+4κ²) − 1)/(2κ).
  const c = (Math.sqrt(1 + 4 * k * k) - 1) / (2 * k);
  return Math.exp(k * (c - 1)) * Math.sqrt(1 - c * c);
};

/**
 * El flujo de las masas de agua en la dirección n (unitaria) y el segundo t: tangente a la esfera, de 0 a 1 (saturado:
 * donde dos celdas se suman, no pasa de 1), y el frente (−1..1: el signo de la celda que manda; cerca de 0, donde dos
 * celdas que giran al revés se encuentran).
 */
export function flujoYFrente(B: BarreraEsferica, n: V3, t: number, celdas = celdasBarrera(B, t)): { u: V3; frente: number } {
  let ux = 0;
  let uy = 0;
  let uz = 0;
  let psi = 0;
  for (const c of celdas) {
    const e = c.s * Math.exp(B.kappa * (n.x * c.x + n.y * c.y + n.z * c.z - 1));
    psi += e;
    // n × c
    ux += e * (n.y * c.z - n.z * c.y);
    uy += e * (n.z * c.x - n.x * c.z);
    uz += e * (n.x * c.y - n.y * c.x);
  }
  const m = Math.hypot(ux, uy, uz);
  const k = m > 1e-12 ? Math.tanh(m / escala(B.kappa)) / m : 0;
  return { u: { x: ux * k, y: uy * k, z: uz * k }, frente: Math.tanh(2 * psi) };
}

export const flujoBarrera = (B: BarreraEsferica, n: V3, t: number): V3 => flujoYFrente(B, n, t).u;

/** O13: la escalada: 0 calma, 1 el aviso (la arrastra), 2 la expulsa, 3 la lanza. */
export type NivelBarrera = 0 | 1 | 2 | 3;
export function nivelBarrera(B: BarreraEsferica, p: V3): NivelBarrera {
  const { d } = radialEsfera(B, p);
  if (d > radioLanza(B)) return 3;
  if (d > radioEmpuje(B)) return 2;
  return d > B.radioCalma ? 1 : 0;
}

/** Lo que la mece (0–1): desde el borde de la calma, cada vez más. */
export function mecerBarrera(B: BarreraEsferica, p: V3): number {
  const { d } = radialEsfera(B, p);
  if (d <= B.radioCalma) return 0;
  if (d <= radioEmpuje(B)) return 0.35 * clamp01((d - B.radioCalma) / B.bandaAviso);
  if (d <= radioLanza(B)) return 0.35 + 0.45 * Math.sqrt(clamp01((d - radioEmpuje(B)) / B.bandaEmpuje));
  return 0.8 + 0.2 * clamp01((d - radioLanza(B)) / B.bandaLanza);
}

const mas = (a: V3, b: V3, k = 1): V3 => ({ x: a.x + b.x * k, y: a.y + b.y * k, z: a.z + b.z * k });
const por = (a: V3, k: number): V3 => ({ x: a.x * k, y: a.y * k, z: a.z * k });

/** La corriente de la barrera en p y el segundo t (m/s). */
export function empujeBarrera(B: BarreraEsferica, p: V3, t: number): V3 {
  const { d, n } = radialEsfera(B, p);
  if (d <= B.radioCalma) return { x: 0, y: 0, z: 0 };
  const { u, frente } = flujoYFrente(B, n, t);
  if (d <= radioEmpuje(B)) {
    const a = clamp01((d - B.radioCalma) / B.bandaAviso);
    // Along the wall with the water masses; inwards (expelled) or, at some fronts, a little outwards (dragged).
    let w = mas(por(u, 0.8), n, -0.3 + 0.5 * frente);
    const m = Math.hypot(w.x, w.y, w.z);
    if (m > 1) w = por(w, 1 / m);
    return por(w, B.empujeAvisoMs * a * a);
  }
  const b = clamp01((d - radioEmpuje(B)) / B.bandaEmpuje);
  const v = B.empujeAvisoMs + (B.empujeFuerteMs - B.empujeAvisoMs) * b * b;
  return mas(por(n, -v), u, 0.6 * v);
}

/** Si está en la capa de fuera, la velocidad a la que sale lanzada (hacia dentro y algo de lado); si no, nada. */
export function lanzamiento(B: BarreraEsferica, p: V3, t: number): V3 | undefined {
  const { d, n } = radialEsfera(B, p);
  if (d <= radioLanza(B)) return undefined;
  const { u } = flujoYFrente(B, n, t);
  return mas(por(n, -B.lanzaMs), u, 0.4 * B.lanzaMs);
}

/** Hasta dónde llega (m del centro) quien nada a v m/s contra la corriente. */
export function alcanceBarrera(B: BarreraEsferica, v: number): number {
  if (v <= B.empujeAvisoMs) return B.radioCalma + Math.sqrt(clamp01(v / B.empujeAvisoMs)) * B.bandaAviso;
  if (v < B.empujeFuerteMs) return radioEmpuje(B) + Math.sqrt((v - B.empujeAvisoMs) / (B.empujeFuerteMs - B.empujeAvisoMs)) * B.bandaEmpuje;
  return radioLanza(B);
}

/** Nunca más allá de la capa de fuera. */
export function dentroDeLaBarrera(B: BarreraEsferica, p: V3): V3 {
  const { d } = radialEsfera(B, p);
  const R = radioTopeBarrera(B);
  if (d <= R) return p;
  const k = R / d;
  return { x: B.centro.x + (p.x - B.centro.x) * k, y: B.centro.y + (p.y - B.centro.y) * k, z: B.centro.z + (p.z - B.centro.z) * k };
}
