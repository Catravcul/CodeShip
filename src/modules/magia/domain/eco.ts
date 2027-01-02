/**
 * VER POR ECO (D10, Berón 2026-12-15 00:19: «¿quizás hay otras formas de ver en las profundidades? … de ondas o similar?
 * Y con ello recrear visualmente»). docs/design/grimorio.md §Luz de los ojos y Ecovisión.
 *
 * Puro. REAL: la ecolocalización de los odontocetos (el cachalote, los delfines): un clic sale, rebota en lo que hay y
 * vuelve; lo que tarda (ir y volver, 2d / v) dice a qué distancia está. FICCIÓN: el hechizo «Ecovisión», que la deja
 * «ver» esos ecos. NUESTRO: lo visual (los puntos que se encienden al volver su eco y se apagan) y la onda que se ve, mucho
 * más lenta que el sonido para que se vea avanzar. El calor no sirve: el agua absorbe el infrarrojo en centímetros.
 */

interface Dato {
  readonly value: number;
  readonly unit: string;
  readonly label: "real";
  readonly source: string;
}

export const ECO = {
  /** La velocidad del sonido en el agua de mar (~1 450–1 550 m/s según la temperatura, la sal y la presión). */
  sonidoAgua: { value: 1500, unit: "m/s", label: "real", source: "Del Grosso 1974 (JASA 56: 1084); https://en.wikipedia.org/wiki/Speed_of_sound#Seawater" } as Dato,
  /** El delfín mular detecta con su sonar una esfera de acero (llena de agua) de 7,62 cm a ~113 m. */
  delfin: { value: 113, unit: "m", label: "real", source: "Au y Snyder 1980 (JASA 68: 1077), en aguas abiertas; Au 1993, The Sonar of Dolphins" } as Dato,
  /** El clic del cachalote, el sonido más fuerte de un animal: ~236 dB re 1 µPa a 1 m. */
  cachalote: { value: 236, unit: "dB re 1 µPa", label: "real", source: "Møhl et al. 2003 (JASA 114: 1143), «The monopulsed nature of sperm whale clicks»" } as Dato,
  /** NUESTRO: la onda que se ve (m/s): a 1 500 m/s el eco de 150 m volvería en 0,2 s y no se vería avanzar. */
  visualMs: 200,
} as const;

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Lo que tarda en volver el eco de algo a `d` m (ir y volver), s. */
export function retornoS(d: number, v: number = ECO.visualMs): number {
  return (2 * d) / v;
}

/** Lo que tarda en apagarse un punto encendido (s): más con más intensidad (nuestro). */
export function apagadoS(intensidad: number): number {
  return 2.6 * clamp(intensidad, 0.3, 2.5);
}

/** Cada cuánto sale un pulso (s): cuando ya ha vuelto el eco más lejano, y nunca más de uno cada 1,5 s. */
export function periodoPulsoS(alcanceM: number, v: number = ECO.visualMs): number {
  return Math.max(1.5, retornoS(alcanceM, v) + 0.6);
}

/**
 * Lo que brilla (0–~1,5) un punto a `d` m `edadS` s después del pulso: nada hasta que vuelve su eco; entonces se
 * enciende y se apaga en `apagadoS`. Lejos, el eco vuelve más débil; más allá del alcance, no vuelve.
 */
export function brilloEco(edadS: number, d: number, alcanceM: number, intensidad: number, v: number = ECO.visualMs): number {
  if (d > alcanceM) return 0;
  const t = edadS - retornoS(d, v);
  const a = apagadoS(intensidad);
  if (t < 0 || t > a) return 0;
  const u = 1 - t / a;
  return clamp(intensidad, 0.3, 1.5) * u * u * (1 - 0.35 * (d / alcanceM));
}

/**
 * Dónde se toman los ecos del fondo: anillos alrededor de ella, cada uno un poco más lejos que el anterior (× 1 + q) y
 * con sus puntos a la misma distancia entre sí que entre anillos, para que en pantalla se vean igual de juntos cerca y
 * lejos (una rejilla regular se ve rala cerca y apelotonada lejos). Sin pasar de `presupuesto` puntos. Nuestro.
 */
export function anillosEco(alcanceM: number, presupuesto: number, r0 = 1.5): { readonly radio: number; readonly puntos: number }[] {
  const cuenta = (q: number) => {
    const out: { radio: number; puntos: number }[] = [];
    for (let r = r0; r <= alcanceM; r *= 1 + q) out.push({ radio: r, puntos: Math.max(6, Math.round((2 * Math.PI) / q)) });
    return out;
  };
  let q = 0.05;
  let a = cuenta(q);
  while (a.reduce((s, x) => s + x.puntos, 0) > presupuesto) a = cuenta((q *= 1.08));
  return a;
}

/**
 * D10 (T129): EL ECO DE LAS FORMAS de una escena sin terreno (la nave de agua del 2: su pared, que se ve desde dentro, sus
 * burbujas de aire y las esferas del sistema solar, y las cajas de lo construido: pisos, paredes). Nuestro: cada pulso
 * lanza rayos repartidos por igual en todas las direcciones (`direccionesEco`) y cada uno vuelve de lo primero que toca
 * a su alcance; cerca salen más juntos, lejos más separados, como en una pantalla de sonar.
 */
export interface V3 {
  readonly x: number;
  readonly y: number;
  readonly z: number;
}
/** Una esfera (su piel, vista desde dentro o desde fuera) o una caja alineada con los ejes. */
export type FormaEco =
  | { readonly tipo: "esfera"; readonly x: number; readonly y: number; readonly z: number; readonly r: number }
  | { readonly tipo: "caja"; readonly x0: number; readonly x1: number; readonly y0: number; readonly y1: number; readonly z0: number; readonly z1: number };

const EPS = 1e-6;
const DIRS = new Map<number, readonly V3[]>();
/** `n` direcciones unitarias repartidas por igual en la esfera (espiral de Fibonacci), guardadas por `n`. */
export function direccionesEco(n: number): readonly V3[] {
  const hit = DIRS.get(n);
  if (hit) return hit;
  const out: V3[] = [];
  for (let i = 0; i < n; i++) {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    const th = i * 2.399963229728653;
    out.push({ x: r * Math.cos(th), y, z: r * Math.sin(th) });
  }
  DIRS.set(n, out);
  return out;
}

/** Lo que más cerca queda de `o` en la forma (para saber si está al alcance), m. */
function distanciaA(o: V3, f: FormaEco): number {
  if (f.tipo === "esfera") return Math.abs(Math.hypot(o.x - f.x, o.y - f.y, o.z - f.z) - f.r);
  const dx = Math.max(f.x0 - o.x, 0, o.x - f.x1);
  const dy = Math.max(f.y0 - o.y, 0, o.y - f.y1);
  const dz = Math.max(f.z0 - o.z, 0, o.z - f.z1);
  return Math.hypot(dx, dy, dz);
}

/** Las formas con algo de su piel al alcance de `o` (las demás no pueden dar eco). */
export function cercaDelEco(o: V3, alcanceM: number, formas: readonly FormaEco[]): FormaEco[] {
  return formas.filter((f) => distanciaA(o, f) <= alcanceM);
}

/** Dónde toca el rayo a la forma (t > 0), o Infinity. Una caja en la que empieza no cuenta (está dentro de lo sólido). */
function tocar(o: V3, d: V3, f: FormaEco): number {
  if (f.tipo === "esfera") {
    const ox = o.x - f.x;
    const oy = o.y - f.y;
    const oz = o.z - f.z;
    const b = ox * d.x + oy * d.y + oz * d.z;
    const c = ox * ox + oy * oy + oz * oz - f.r * f.r;
    const disc = b * b - c;
    if (disc < 0) return Infinity;
    const s = Math.sqrt(disc);
    const t1 = -b - s;
    if (t1 > EPS) return t1;
    const t2 = -b + s;
    return t2 > EPS ? t2 : Infinity;
  }
  let t0 = -Infinity;
  let t1 = Infinity;
  for (const [p, v, lo, hi] of [[o.x, d.x, f.x0, f.x1], [o.y, d.y, f.y0, f.y1], [o.z, d.z, f.z0, f.z1]] as const) {
    if (Math.abs(v) < EPS) {
      if (p < lo || p > hi) return Infinity;
      continue;
    }
    let a = (lo - p) / v;
    let b = (hi - p) / v;
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a);
    t1 = Math.min(t1, b);
    if (t0 > t1) return Infinity;
  }
  return t0 > EPS ? t0 : Infinity;
}

/** Lo que tarda el rayo desde `o` hacia `d` (unitario) en tocar la primera forma, m; undefined si nada a `maxM`. */
export function impactoEco(o: V3, d: V3, maxM: number, formas: readonly FormaEco[]): number | undefined {
  let best = Infinity;
  for (const f of formas) best = Math.min(best, tocar(o, d, f));
  return best <= maxM ? best : undefined;
}

/** Los ecos de un pulso: un punto por rayo que vuelve (dónde tocó y a qué distancia), con `n` rayos. */
export function ecosDeFormas(o: V3, alcanceM: number, formas: readonly FormaEco[], n: number): { readonly x: number; readonly y: number; readonly z: number; readonly d: number }[] {
  const cerca = cercaDelEco(o, alcanceM, formas);
  if (!cerca.length || n <= 0) return [];
  const out: { x: number; y: number; z: number; d: number }[] = [];
  for (const d of direccionesEco(n)) {
    const t = impactoEco(o, d, alcanceM, cerca);
    if (t !== undefined) out.push({ x: o.x + d.x * t, y: o.y + d.y * t, z: o.z + d.z * t, d: t });
  }
  return out;
}
