import type { Reality } from "@core/reality";

/**
 * EL HECHIZO DE TALLA (T21 y T23; Berón 2026-12-07 17:53: «agrega el hechizo de tamaño para que los insectos puedan
 * entrar en las áreas humanas con un tamaño adecuado»). Quien lo lanza cambia de tamaño: los insectos gigantes encogen
 * al entrar en un área humana (un puesto, una sala) y crecen al salir. Su talla es la humana si cabe, y si no, la mayor
 * que cabe por la puerta y bajo el techo de la sala, con holgura: así nunca choca con muros ni puertas.
 *
 * FICCIÓN el hechizo; REAL la puerta corriente.
 */

interface Dato<T> {
  readonly value: T;
  readonly reality: Reality;
  readonly source: string;
}

/** La talla humana a la que encogen (una persona alta). */
export const TALLA_HUMANA: Dato<number> = { value: 1.85, reality: "ficcion", source: "nuestro (T21): la talla de una persona alta, para las salas a la medida humana" };

/** La altura de una puerta corriente, m. */
export const PUERTA_ALTO: Dato<number> = { value: 2.1, reality: "real", source: "las puertas de paso corrientes miden 2,03 m (80 in, EE. UU.) a 2,10 m (España, UNE 56803) de alto" };

/** Holgura (m): a cada lado de la puerta y sobre la cabeza (nuestra). */
export const HOLGURA = { lado: 0.15, techo: 0.2 } as const;

/** Las proporciones de un cuerpo: su ancho por cada metro de alto (el insecto-humano erguido, sin antenas). */
export interface Proporcion {
  readonly ancho: number;
}

/** Por dónde entra: la puerta del área y la sala (su alto libre). */
export interface Paso {
  readonly puerta: { readonly ancho: number; readonly alto: number };
  readonly sala: { readonly alto: number };
}

/** La mayor talla (alto, m) con que ese cuerpo pasa la puerta y está en la sala sin tocar nada. */
export function tallaQueCabe(p: Proporcion, paso: Paso): number {
  const porAlto = Math.min(paso.puerta.alto, paso.sala.alto) - HOLGURA.techo;
  const porAncho = p.ancho > 0 ? (paso.puerta.ancho - 2 * HOLGURA.lado) / p.ancho : Infinity;
  return Math.max(0, Math.min(porAlto, porAncho));
}

/** La talla a la que encoge para entrar: la humana (o la que se pida) si cabe; si no, la que cabe. */
export function tallaParaEntrar(p: Proporcion, paso: Paso, deseada = TALLA_HUMANA.value): number {
  return Math.min(deseada, tallaQueCabe(p, paso));
}

/** ¿Pasa ese cuerpo, de alto `alto`, por la puerta y cabe en la sala? */
export function cabe(alto: number, p: Proporcion, paso: Paso): boolean {
  return alto <= tallaQueCabe(p, paso) + 1e-9;
}

/**
 * LAS TALLAS DEL SELECTOR (T56; Berón 2026-12-11, D52: «el hechizo de talla también debería ser un selector que permita
 * escoger la talla»). De insecto a colosal, con los tamaños del juego: un insecto de verdad, la suya, un insecto de la
 * nave y el mayor insecto de la nave (los del santuario 3 se dibujan ×400: aerial-sanctuary/data/bioma.ts
 * `INSECT_SCALE`, `INSECT_LENGTH`). La humana es su talla natural: elegirla cancela el hechizo. FICCIÓN el hechizo;
 * REALES los largos de los insectos (×400, la regla de ficción del santuario 3).
 */
export interface Talla {
  readonly id: string;
  /** En el selector (≤ 9 letras). */
  readonly nombre: string;
  /** Su alto, m; sin él, la estatura de quien lo lanza (la humana). */
  readonly altoM?: number;
  readonly reality: Reality;
  readonly fuente: string;
}
export const TALLA_NATURAL = "humana";
export const TALLAS: readonly Talla[] = [
  { id: "insecto", nombre: "Insecto", altoM: 0.07, reality: "real", fuente: "una mantis religiosa de verdad, la hembra de 6–7 cm (Wikipedia, «European mantis»; aerial-sanctuary/data/bioma.ts INSECT_LENGTH): el mayor insecto de la nave a su tamaño real" },
  { id: TALLA_NATURAL, nombre: "Humana", reality: "ficcion", fuente: "su estatura: la talla natural de quien lo lanza (elegirla cancela el hechizo)" },
  { id: "gigante", nombre: "Gigante", altoM: 0.011 * 400, reality: "ficcion", fuente: "una abeja de la nave: obrera de 11 mm (real, Wikipedia «Apis cerana») ×400 (la regla del santuario 3, INSECT_SCALE) = 4,4 m, la talla de los insectos medianos" },
  { id: "colosal", nombre: "Colosal", altoM: 0.07 * 400, reality: "ficcion", fuente: "la mantis de la nave: 7 cm (real) ×400 = 28 m, el mayor insecto de la nave" },
];

/** T82 (D107): la talla más pequeña y la más grande del range (las de `TALLAS`: de insecto a colosal). */
export const TALLA_MIN_M = +Math.min(...TALLAS.flatMap((t) => (t.altoM ? [t.altoM] : []))).toFixed(2);
export const TALLA_MAX_M = +Math.max(...TALLAS.flatMap((t) => (t.altoM ? [t.altoM] : []))).toFixed(2);

/**
 * El alto de una talla (m): el de una talla fija (`TALLAS`), o T82 (Berón 2026-12-11, D107: «Talla, valor libre con el
 * range») un alto libre en metros («1.4»), dentro de `TALLA_MIN_M`–`TALLA_MAX_M`; la natural o una que no existe, `estatura`.
 */
export function altoDeTalla(valor: string, estatura: number): number {
  const t = TALLAS.find((x) => x.id === valor);
  if (t) return t.altoM ?? estatura;
  const m = Number(valor);
  return valor.trim() !== "" && Number.isFinite(m) && m > 0 ? Math.min(TALLA_MAX_M, Math.max(TALLA_MIN_M, m)) : estatura;
}

/** Lo que crece o encoge quien mide `estatura` m al tomar esa talla (1: la suya; una talla que no existe, también). */
export function factorDeTalla(id: string, estatura: number): number {
  return estatura > 0 ? altoDeTalla(id, estatura) / estatura : 1;
}

const metros = (m: number) => (m < 1 ? `${Math.round(m * 100)} cm` : `${(Math.round(m * 10) / 10).toString().replace(".", ",")} m`);

/** Una talla en el selector: la natural, la de ahora y su alto en palabras («4,4 m»). */
export interface OpcionTalla extends Talla {
  readonly natural: boolean;
  readonly actual: boolean;
  readonly nota: string;
  readonly etiqueta: string;
}
/** Las tallas del selector para quien mide `estatura` m, con la de ahora (`actual`: el valor del hechizo, o ninguno). */
export function opcionesDeTalla(actual: string | undefined, estatura: number): OpcionTalla[] {
  const ahora = actual ?? TALLA_NATURAL;
  return TALLAS.map((t) => {
    const natural = t.id === TALLA_NATURAL;
    const esActual = t.id === ahora;
    const nota = metros(t.altoM ?? estatura);
    const etiqueta = natural ? (esActual ? `${t.nombre} (tu talla, ${nota})` : `${t.nombre}: vuelves a tu talla (${nota})`) : `${t.nombre}: ${nota}${esActual ? " (ahora)" : ""}`;
    return { ...t, natural, actual: esActual, nota, etiqueta };
  });
}

/** Lo que pasa al elegir una talla: cancelar (la suya), tomar otra, o nada (ya la tiene). */
export function alElegirTalla(actual: string | undefined, elegida: string): "cancelar" | "tomar" | "nada" {
  const ahora = actual ?? TALLA_NATURAL;
  if (elegida === ahora) return "nada";
  return elegida === TALLA_NATURAL ? "cancelar" : "tomar";
}
