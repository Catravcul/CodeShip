import type { Reality } from "@core/reality";
import { FOSA } from "../data/fondo-hadal";

/**
 * J1 (T132, D170: «el terreno con los tipos propios de una fosa»): EL RELIEVE DEL FONDO DE LA FOSA, con los hábitats
 * que se ven en las fosas hadales (Stewart y Jamieson 2018): la llanura de sedimento del eje (las cuencas donde se
 * junta la nieve marina), la pared exterior escalonada por las fallas normales de la placa que se dobla al subducir
 * (horsts y grabens), la pared interior (la del arco) con la cicatriz de un deslizamiento y su lengua de derrubios sobre
 * el fondo, y afloramientos de roca donde la pared es más empinada. Las chimeneas, la carroña y el volcán se dibujan
 * aparte (src/fondo-hadal.ts). Puro: la altura y el tipo de terreno en cada punto de la escena (m; y = 0 en el eje).
 *
 * El sitio, como el resto de la escena: −z, la pared interior (del arco de las Sandwich del Sur, con su volcán); +z, la
 * pared exterior (la placa Sudamericana que baja bajo el arco).
 */
const W = (p: string): string => `Wikipedia, https://en.wikipedia.org/wiki/${p}`;
const STEWART = "Stewart y Jamieson 2018, «Habitat heterogeneity of hadal trenches: considerations and implications for future studies», Progress in Oceanography 161: 47–65";

export type TipoTerreno = "llanura" | "pared-escalonada" | "deslizamiento" | "derrubios" | "afloramiento" | "pared";

export interface DefTerreno {
  readonly id: TipoTerreno;
  readonly nombre: string;
  readonly que: string;
  readonly reality: Reality;
  readonly source: string;
}

/** Los tipos de terreno, con lo que son y su fuente (la forma y las medidas de la escena, nuestras). */
export const TIPOS_TERRENO: readonly DefTerreno[] = [
  { id: "llanura", nombre: "Llanura de sedimento del eje", que: "El fondo plano de una cuenca del eje: sedimento fino que la fosa recoge como un embudo (nieve marina y lo que baja por las paredes)", reality: "real", source: `${STEWART}; Glud et al. 2013, Nature Geoscience 6: 284–288 (más carbono en el eje que en la llanura abisal)` },
  { id: "pared-escalonada", nombre: "Pared exterior escalonada", que: "Al doblarse para subducir, la placa se rompe en fallas normales paralelas a la fosa: escalones de roca (horsts y grabens) con terrazas de sedimento", reality: "real", source: `${STEWART}; ${W("Oceanic_trench")} (fallas normales y horst-graben en la pared exterior)` },
  { id: "deslizamiento", nombre: "Cicatriz de un deslizamiento", que: "Un trozo de la pared interior se desprendió (los terremotos de la subducción los disparan): queda una cicatriz cóncava de roca desnuda", reality: "real", source: `${STEWART}; Kioka et al. 2019, Scientific Reports 9: 1553 (deslizamientos y sedimento removido en la fosa de Japón tras el terremoto de 2011)` },
  { id: "derrubios", nombre: "Lengua de derrubios", que: "Lo que bajó del deslizamiento: bloques y montículos sobre el sedimento del eje, al pie de la cicatriz", reality: "real", source: STEWART },
  { id: "afloramiento", nombre: "Afloramiento de roca", que: "Roca desnuda donde la pared es demasiado empinada para que el sedimento se quede", reality: "real", source: STEWART },
  { id: "pared", nombre: "Pared interior", que: "La pared del lado del arco, con sedimento sobre la roca", reality: "real", source: STEWART },
];

/** Las medidas del relieve (nuestro: a la escala de la escena). */
export const RELIEVE = {
  /** Lo que se tarda en subir la pared, en horizontal (m). */
  anchoPared: 420,
  /** Los escalones de la pared exterior. */
  escalones: 5,
  /** La parte de cada escalón que es terraza (el resto, el escarpe de la falla). */
  terraza: 0.7,
  /** El deslizamiento de la pared interior: su centro en x, su media anchura y lo que se llevó (m). */
  deslizamiento: { x: 150, ancho: 60, hondo: 38 },
  /** Su lengua de derrubios sobre el eje: dónde acaba (z), su alto y lo que se alarga hacia el centro (m). */
  derrubios: { z: -112, alto: 6, largo: 32 },
} as const;

const clamp01 = (v: number): number => Math.max(0, Math.min(1, v));
const suave = (v: number): number => {
  const u = clamp01(v);
  return u * u * (3 - 2 * u);
};

/** Un escalón de falla: las terrazas casi llanas (un poco inclinadas hacia atrás) y el escarpe empinado; continuo. */
export function escalonado(s: number, n: number = RELIEVE.escalones, terraza: number = RELIEVE.terraza): number {
  const k = clamp01(s) * n;
  const i = Math.min(n - 1, Math.floor(k));
  const f = k - i;
  const subida = suave((f - terraza) / (1 - terraza));
  return (i + 0.12 * f + 0.88 * subida) / n;
}

/** Cuánto se llevó el deslizamiento de la pared interior en (x, s): s, cuánto se ha subido por la pared (0–1). */
function cicatriz(x: number, s: number): number {
  const D = RELIEVE.deslizamiento;
  const gx = Math.exp(-(((x - D.x) / D.ancho) ** 2));
  return D.hondo * gx * Math.sin(Math.PI * clamp01((s - 0.08) / 0.7));
}

/** La lengua de derrubios sobre el eje, al pie de la cicatriz: montículos (m). */
function derrubios(x: number, z: number): number {
  const D = RELIEVE.deslizamiento;
  const L = RELIEVE.derrubios;
  if (z > L.z + L.largo * 2 || z < -FOSA.fondoHalfZ - 60) return 0;
  const gx = Math.exp(-(((x - D.x) / (D.ancho * 1.1)) ** 2));
  const gz = z < -FOSA.fondoHalfZ ? 1 : Math.exp(-(((z + FOSA.fondoHalfZ) / L.largo) ** 2));
  const bultos = 0.75 + 0.25 * Math.sin(x * 0.21 + 1.3) * Math.cos(z * 0.27);
  return L.alto * gx * gz * bultos;
}

/** Los afloramientos: crestas de roca donde la pared es empinada (m; 0 en la llanura). */
function afloramiento(x: number, z: number, s: number): number {
  if (s <= 0) return 0;
  const cresta = Math.max(0, Math.sin(x * 0.045 + z * 0.02) * Math.cos(z * 0.06 - x * 0.013) - 0.35);
  return 9 * cresta * Math.sin(Math.PI * clamp01(s * 1.4));
}

/** La pared en z: cuánto se ha subido por ella (0 en la llanura, 1 arriba). */
const subidaPared = (z: number): number => clamp01((Math.abs(z) - FOSA.fondoHalfZ) / RELIEVE.anchoPared);

/** La altura del fondo y las paredes en (x, z) (m sobre el eje). */
export function alturaFosa(x: number, z: number): number {
  const s = subidaPared(z);
  const H = FOSA.paredAlto;
  const pared = z > 0 ? escalonado(s) * H : Math.max(0, s ** 1.3 * H - cicatriz(x, s));
  const ax = Math.abs(x);
  const fin = ax <= FOSA.fondoHalfX ? 0 : Math.min(1, (ax - FOSA.fondoHalfX) / 300) ** 1.5 * H * 0.6;
  const ruido = Math.sin(x * 0.05) * Math.cos(z * 0.07) * 0.6 + Math.sin(x * 0.17 + z * 0.11) * 0.25;
  const roca = z < 0 ? afloramiento(x, z, s) * (1 - clamp01(cicatriz(x, s) / 10)) : 0;
  // The basin's ends rise like its walls, never over them: past the walls the rim is one plateau (where the guardian
  // rounds the basin and she can swim to it; Berón 2026-12-16).
  return Math.min(H, pared + fin) + derrubios(x, z) + roca + ruido * (0.3 + pared / 40);
}

/** El tipo de terreno en (x, z): para el color del fondo y la Guía. */
export function tipoTerreno(x: number, z: number): TipoTerreno {
  const s = subidaPared(z);
  if (s <= 0) return derrubios(x, z) > 0.8 ? "derrubios" : "llanura";
  if (z > 0) {
    const k = s * RELIEVE.escalones;
    return k - Math.floor(k) > RELIEVE.terraza ? "afloramiento" : "pared-escalonada";
  }
  if (cicatriz(x, s) > 8) return "deslizamiento";
  if (afloramiento(x, z, s) > 1.5) return "afloramiento";
  return derrubios(x, z) > 0.8 ? "derrubios" : "pared";
}

export const defTerreno = (id: TipoTerreno): DefTerreno => TIPOS_TERRENO.find((t) => t.id === id)!;

/**
 * El cono del volcán (src/fondo-hadal.ts lo dibuja con esto): un cono de basalto que se alza `alto` m desde `base` (el
 * fondo de la cuenca) con `r` m de radio (O6: el tamaño del cono de Kemp); contra la pared, la pared sobresale de él
 * (m; −∞ fuera de él).
 */
export function alturaVolcan(x: number, z: number): number {
  const V = FOSA.volcan;
  const d = Math.hypot(x - V.x, z - V.z);
  if (d >= V.r) return -Infinity;
  return V.base + V.alto * (1 - d / V.r);
}

/** La compuerta (src/fondo-hadal.ts `compuerta`): su losa de hormigón con la boca y sus dos hojas abiertas a los lados. */
export const COMPUERTA_LOSA = {
  /** Lo que sobresale del sedimento la losa (con la boca) y las hojas (m), y el radio de la losa (m más que la boca). */
  losaM: 0.62,
  hojasM: 1.05,
  bordeM: 3.5,
  /** Las hojas, a 1,9 radios de la boca a cada lado (en x). */
  hojasX: 1.9,
} as const;

function alturaCompuerta(x: number, z: number): number {
  const C = FOSA.compuerta;
  const y0 = alturaFosa(C.x, C.z);
  let y = -Infinity;
  if (Math.hypot(x - C.x, z - C.z) <= C.r + COMPUERTA_LOSA.bordeM) y = y0 + COMPUERTA_LOSA.losaM;
  for (const s of [-1, 1]) if (Math.hypot(x - (C.x + s * C.r * COMPUERTA_LOSA.hojasX), z - C.z) <= C.r) y = Math.max(y, y0 + COMPUERTA_LOSA.hojasM);
  return y;
}

/**
 * Lo que pisa todo lo que vive o se posa en el fondo (Berón 2026-12-16: que nada flote ni quede enterrado): el
 * terreno, el cono del volcán y la losa de la compuerta con sus hojas, lo más alto de los tres.
 */
export function sueloFondo(x: number, z: number): number {
  return Math.max(alturaFosa(x, z), alturaVolcan(x, z), alturaCompuerta(x, z));
}
