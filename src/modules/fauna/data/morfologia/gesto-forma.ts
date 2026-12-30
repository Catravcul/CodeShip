import { gestoDe, pose, type Pose } from "./gestos";
import type { GestoId, Hueso, Morfologia } from "./tipos";

/**
 * EL GESTO DE UNA FORMA TOMADA CON EL «CAMBIO DE FORMA» (T79; Berón 2026-12-11, D101: «me he convertido en libélula y
 * parece que no vuela correctamente, parece que está caminando… debería realizar su propia animación de volar… usar las
 * alas y quizás recoger las patas? En animales que no vuelan sí que la animación es como nadar pero en los que ya son
 * voladores deberían tener su propia animación de vuelo»; docs/design/morfologia.md §T79). Puro: de la morfología de la
 * forma (sus alas, sus gestos, su paso) y de lo que hace su cuerpo, qué gesto se ve, a qué ritmo y a qué altura.
 *
 * - **Con «Volar»** (en el aire o bajo el agua: el hechizo vuela igual en los dos) y **cayendo**: las formas con alas
 *   vuelan con las suyas (el gesto «volar» de su especie: el aleteo a su ritmo, los dos pares desfasados de la libélula,
 *   las patas recogidas, el cuerpo tendido); las que solo planean (el patagio), planean; las que no tienen alas (la
 *   hormiga) van quietas, como la figura humana (Berón 2026-12-30: volar es darse impulsos, no nadar: magia/domain/impulso.ts;
 *   FICCIÓN), y dentro del agua nadan.
 * - **Bajo el agua sin «Volar»**: nadan (las patas recogidas; los insectos, como la ninfa de libélula).
 * - **En el suelo**: andan con el paso al ritmo de lo que avanzan (no a su ritmo de siempre: a 6,5 m/s y más con las
 *   marchas, sus patas resbalaban) o se quedan en calma.
 */

/** Lo que hace el cuerpo de quien tiene la forma, cada fotograma. */
export interface EstadoForma {
  /** Dónde está su cuerpo: en el suelo, en el agua o en el aire. */
  readonly en: "suelo" | "agua" | "aire";
  /** ¿Vuela con «Volar» (en el aire o bajo el agua)? */
  readonly vuela: boolean;
  /** ¿Cae de un borde (sin volar)? */
  readonly cae?: boolean;
  /** ¿Se mueve (con histéresis: `seMueve`)? */
  readonly anda: boolean;
}

/** Cómo vuela una especie: batiendo sus alas, planeando (el patagio) o no vuela. */
export type Vuelo = "aleteo" | "planeo" | "ninguno";

const ALAS: ReadonlySet<Hueso["rol"]> = new Set(["ala-anterior", "ala-posterior", "elitro", "pluma", "patagio", "humero", "ala-brazo", "ala-dedo"]);

/** Cómo vuela la especie, de sus datos: el gesto «volar» (o «planear», o «cernirse») y alas en el esqueleto. */
export function vueloDe(m: Morfologia): Vuelo {
  const g = m.movimiento.gestos;
  // Los vertebrados tienen húmero aunque no vuelen: cuenta solo con el gesto de su especie.
  const alas = m.esqueleto.some((h) => ALAS.has(h.rol));
  if (!alas) return "ninguno";
  if (g.includes("volar") || g.includes("cernirse")) return "aleteo";
  return g.includes("planear") ? "planeo" : "ninguno";
}

/**
 * La morfología de una forma tomada: la de la especie con «nadar» entre sus gestos si es un insecto (FICCIÓN: con el
 * hechizo o bajo el agua se mueve a nado, como la ninfa; `gestos.ts` ya lo dibuja para todos los insectos: patas
 * recogidas y el abdomen que bombea). Sin él, un insecto sin «nadar» caía en «andar» (D101: «parece que está caminando»).
 */
export function morfologiaDeForma(m: Morfologia): Morfologia {
  if (m.plan !== "insecto" || m.movimiento.gestos.includes("nadar")) return m;
  return { ...m, movimiento: { ...m.movimiento, gestos: [...m.movimiento.gestos, "nadar"] } };
}

/** El gesto que se ve (el de la especie: `gestoDe` lo cambia por el más cercano que tenga). */
export function gestoDeForma(m: Morfologia, s: EstadoForma): GestoId {
  const v = vueloDe(m);
  let g: GestoId;
  if (s.vuela || (s.cae && v !== "ninguno")) g = v === "aleteo" ? "volar" : v === "planeo" ? "planear" : s.en === "agua" ? "nadar" : "calma";
  else if (s.en === "agua") g = "nadar";
  else g = s.anda ? "andar" : "calma";
  return gestoDe(morfologiaDeForma(m), g);
}

/**
 * ¿Se mueve? Con histéresis (arranca a más de 0,5 m/s, para a menos de 0,2), para que un choque o un fotograma lento no
 * la hagan saltar de andar a quieta y vuelta (D101: «dejaba la animación de correr»).
 */
export function seMueve(antes: boolean, rapidezMs: number): boolean {
  return rapidezMs > (antes ? 0.2 : 0.5);
}

/**
 * Cuánto avanza un insecto en cada ciclo de su trípode, en largos de su cuerpo. SUPUESTO, del orden de lo medido en la
 * cucaracha (Full y Tu 1991, J Exp Biol 156:215: la zancada crece con la velocidad, de ~0,5 a ~1 largo) y nuestro para
 * los vertebrados (un paso de su largo).
 */
export const ZANCADA_L = 0.6;
/** El paso más rápido que se dibuja (Hz): más deprisa, a 30–60 fotogramas por segundo, las patas parecerían saltar. */
export const PASO_MAX_HZ = 6;

/** El paso del gesto «andar» de la especie (Hz, el que usa `gestos.ts`). */
export function pasoBaseHz(m: Morfologia): number {
  return m.plan === "insecto" ? Math.min(m.movimiento.pasoHz?.valor ?? 2, 2.2) : (m.movimiento.pasoHz?.valor ?? 1);
}

/**
 * El paso que se ve (Hz) andando a `rapidezMs` con el cuerpo de `largoM` m: el que lleva al ritmo de lo que avanza (una
 * zancada de `ZANCADA_L` largos por ciclo), nunca más lento que el suyo de siempre ni más rápido que `PASO_MAX_HZ`.
 */
export function pasoVisibleHz(m: Morfologia, rapidezMs: number, largoM: number): number {
  const base = pasoBaseHz(m);
  const alRitmo = rapidezMs / Math.max(0.01, ZANCADA_L * largoM);
  return Math.min(Math.max(base, PASO_MAX_HZ), Math.max(base, alRitmo));
}

/**
 * A qué altura va el cuerpo volando (L, sobre el punto de quien vuela): las alas a la altura de su pecho. Los gestos de
 * la galería lo alzan del suelo (0,7 L el insecto, 1,2 L el ave) para verlo volar sobre su peana; la forma vuela donde
 * está ella.
 */
export const ALTURA_VUELO_L = 0.25;

/**
 * La pose de la forma: el gesto en su reloj (`t`, s; el de andar avanza al ritmo del paso: `pasoVisibleHz`) y, volando,
 * el cuerpo a `ALTURA_VUELO_L` con el leve vaivén del gesto.
 */
export function poseDeForma(m: Morfologia, g: GestoId, t: number): Pose {
  const mf = morfologiaDeForma(m);
  const p = pose(mf, g, t);
  if (g !== "volar" && g !== "planear" && g !== "cernirse") return p;
  const reposo = pose(mf, g, 0).cuerpo.y;
  return { ...p, cuerpo: { ...p.cuerpo, y: ALTURA_VUELO_L + (p.cuerpo.y - reposo) } };
}
