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
