import type { Pose } from "@modules/fauna/data/morfologia/gestos";
import { poseFeto, type FetoForma } from "@modules/sanctuary-one/domain/cerdo-feto";
import { COLOSAL, VIENTRES_MENORES, VIENTRE_MAYOR, type Esfera } from "./comandante-colosal";

/**
 * LO QUE SE GESTA EN EL LAGO DEL COMANDANTE («los insignia y guardianes nacen del colosal, de modo que saldrán de las
 * aguas que el colosal produce […] dentro se está desarrollando la insignia que va a nacer, en medio de las ramas, bajo
 * el núcleo», Berón 2026-12-27). Las seis insignias de la Sabana se turnan: cinco empiezan en las protecciones menores,
 * entre las raíces; la que va a nacer sube por su filamento a la mayor, bajo el núcleo, y al nacer sale del lago por
 * arriba. Así hay siempre seis a la vista, cada una en otra etapa. El reloj es del juego (ficción): cada etapa dura lo
 * mismo en pantalla, aunque en la realidad unas duren horas y otras meses; sus días reales van en su rótulo. Puro.
 */
/** How long each one is in the great womb (s), and of it, how long it takes to come up to it and to be born. */
export const TURNO_S = 100;
export const SUBE_S = 7;
export const NACE_S = 16;
export const CUANTAS = VIENTRES_MENORES.length + 1;

/** Where a colossal's young ones form: the lake of the Water's, or the sea under the Solar one (polo/domain/comandante-solar.ts). */
export interface Cuna {
  /** Its colossal's place: the other points are from it. */
  readonly centro: { readonly x: number; readonly y: number; readonly z: number };
  /** The great womb, of the one that will be born, and the small ones (always `CUANTAS - 1`). */
  readonly mayor: Esfera;
  readonly menores: readonly Esfera[];
  /** The way out of the one that is born: from the great womb up through the water's top and away. */
  readonly salida: readonly (readonly [number, number, number])[];
}
export const CUNA_LAGO: Cuna = {
  centro: COLOSAL,
  mayor: VIENTRE_MAYOR,
  menores: VIENTRES_MENORES,
  // Out by the widest gap of its cage of roots (`HUECO`), under a small womb, up through the top and away over the lake.
  salida: [[0, VIENTRE_MAYOR.y, 0], [13, -40, 25], [15, -32, 72], [10, 8, 112], [30, 80, 170], [90, 260, 330]],
};

export interface Gesta {
  /** Its number in the line, from 0; which insignia it is: `orden % 6`. */
  readonly orden: number;
  /** In a small womb, coming up to the great one, in it, or leaving the lake. */
  readonly donde: "menor" | "sube" | "mayor" | "nace";
  /** Its small womb (0 … 4): the one it is in or comes from. */
  readonly hueco: number;
  /** Of its whole gestation on the screen's clock, 0 … 1. */
  readonly s: number;
  /** Of its going up or its birth, 0 … 1 (0 otherwise). */
  readonly paso: number;
}

/** The six at the scene's time `t` (s): first the one that will be born, then the others, the oldest first. */
export function gestaEn(t: number): readonly Gesta[] {
  const k = Math.floor(t / TURNO_S);
  const seg = t - k * TURNO_S;
  const x = seg / TURNO_S;
  const sube = seg < SUBE_S;
  const nace = seg > TURNO_S - NACE_S;
  const mayor: Gesta = {
    orden: k,
    donde: sube ? "sube" : nace ? "nace" : "mayor",
    hueco: k % VIENTRES_MENORES.length,
    s: 0.5 + 0.5 * Math.min(1, seg / (TURNO_S - NACE_S)),
    paso: sube ? seg / SUBE_S : nace ? (seg - (TURNO_S - NACE_S)) / NACE_S : 0,
  };
  const n = VIENTRES_MENORES.length;
  return [mayor, ...Array.from({ length: n }, (_, i): Gesta => ({ orden: k + i + 1, donde: "menor", hueco: (k + i + 1) % n, s: (0.5 * (n - 1 - i + x)) / n, paso: 0 }))];
}

/** From the screen's clock to the real gestation (0 … 1): each stage the same time on screen. `desde`: when each begins. */
export function realDe(desde: readonly number[], s: number): number {
  const q = Math.min(1, Math.max(0, s)) * desde.length;
  const i = Math.min(desde.length - 1, Math.floor(q));
  const a = desde[i]!;
  return a + ((desde[i + 1] ?? 1) - a) * (q - i);
}

/** Where the cage of roots about the great womb is widest open (radians from its front, towards +x), by the turns the tool gives them. */
export const HUECO = 0.48;

const suave = (x: number): number => x * x * (3 - 2 * x);
/** Its womb's sphere now, in the colossal's space. */
export function esferaDe(g: Gesta, c: Cuna = CUNA_LAGO): Esfera {
  const m = c.menores[g.hueco]!;
  if (g.donde === "menor") return m;
  const M = c.mayor;
  if (g.donde !== "sube") return M;
  const k = suave(g.paso);
  return { x: m.x + (M.x - m.x) * k, y: m.y + (M.y - m.y) * k - 6 * Math.sin(Math.PI * k), z: m.z + (M.z - m.z) * k, r: m.r + (M.r - m.r) * k };
}

/** The way of the one that is born (0 … 1), smooth through its cradle's `salida`. */
export function salidaDe(paso: number, cuna: Cuna = CUNA_LAGO): { readonly x: number; readonly y: number; readonly z: number } {
  const P = cuna.salida;
  const q = Math.min(0.9999, Math.max(0, paso)) * (P.length - 1);
  const i = Math.floor(q);
  const f = q - i;
  const [a, b, c, d] = [P[Math.max(0, i - 1)]!, P[i]!, P[i + 1]!, P[Math.min(P.length - 1, i + 2)]!];
  const e = (j: 0 | 1 | 2): number => 0.5 * (2 * b[j] + (c[j] - a[j]) * f + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * f * f + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * f * f * f);
  return { x: e(0), y: e(1), z: e(2) };
}

/** What a stage of the gestation looks like (0 … 1 each), as the insignias' catalogue tells it. */
export interface RasgosPrenatales {
  readonly curvatura: number;
  /** Its head's length over its whole body's (about a half in the embryo, 0.28 at birth). */
  readonly cabeza: number;
  readonly miembros: number;
  readonly parecido: number;
}
const mezcla = (a: number, b: number, k: number): number => a + (b - a) * Math.min(1, Math.max(0, k));
/** Its proportions against the grown animal's, for any four-legged mammal (`esqueletoFeto` reshapes its skeleton with them). Ours. */
export function formaFeto(r: RasgosPrenatales): FetoForma {
  const p = r.parecido;
  return {
    cabeza: mezcla(1.25, 2.3, (r.cabeza - 0.28) / 0.22),
    patas: mezcla(0.12, 1.05, r.miembros),
    grosorPatas: mezcla(1.5, 0.85, r.miembros),
    troncoAncho: mezcla(1.15, 0.86, p),
    troncoAlto: mezcla(1.1, 0.92, p),
    pezunas: p,
    orejas: mezcla(0.05, 0.65, p),
    hocico: mezcla(0.3, 0.8, p),
    disco: 1,
    ojos: mezcla(1.5, 1.2, p),
    parpados: p > 0.35 ? 1 : 0,
    cerdas: 0,
    mamas: 0,
    cola: mezcla(1, 0.9, p),
    rizo: 0,
    flexion: mezcla(0.7, 1, r.curvatura),
  };
}

/** A whale's head is a quarter of it already when grown: its young one's is not made bigger as a beast's is. */
const CABEZA_LARGA_M = 0.2;
export function formaDe(esqueleto: readonly { readonly rol: string; readonly tam: readonly [number, number, number] }[], a: Parameters<typeof formaFeto>[0]): FetoForma {
  const f = formaFeto(a);
  const largo = esqueleto.find((h) => h.rol === "craneo")?.tam[2] ?? 0;
  return largo > CABEZA_LARGA_M ? { ...f, cabeza: 1 + (f.cabeza - 1) * 0.3 } : f;
}

/** Curled in its womb: the pose of any mammal's fetus (`poseFeto`), with its ears laid back and its whole tail wound under it. */
export function poseEncogida(f: FetoForma): Pose {
  const p = poseFeto(f);
  const c = f.flexion;
  return { ...p, giro: { ...p.giro, "oreja-izq": [-2.4 * c, 0, 0], "oreja-der": [-2.4 * c, 0, 0], cuello: [1.25 * c, 0, 0], craneo: [0.75 * c, 0, 0], "columna-1": [-0.95 * c, 0, 0], pelvis: [-0.85 * c, 0, 0], "cola-0": [0.9 * c, 0, 0], "cola-1": [0.8 * c, 0, 0], "cola-2": [0.75 * c, 0, 0], "cola-3": [0.7 * c, 0, 0], "cola-4": [0.6 * c, 0, 0] } };
}

/**
 * How big it is drawn, of its womb's radius: true to what grows, not to how much (a zygote of 0.1 mm beside a newborn of
 * a metre would not be seen): the tenfolds are drawn as even steps. `largo`: of the newborn's length.
 */
export const tallaVista = (largo: number): number => mezcla(0.2, 0.86, 1 + Math.log10(Math.max(1e-4, largo)) / 4);

/** The womb she is beside (its surface within `margen` m of her), if any: feet at (x, y, z) in the world. */
export function gestaJunto(gs: readonly Gesta[], x: number, y: number, z: number, margen = 9, c: Cuna = CUNA_LAGO): Gesta | undefined {
  let mejor: Gesta | undefined;
  let d = margen;
  for (const g of gs) {
    if (g.donde === "nace") continue; // its womb is empty: it is on its way out
    const e = esferaDe(g, c);
    const q = Math.hypot(x - c.centro.x - e.x, y + 1 - c.centro.y - e.y, z - c.centro.z - e.z) - e.r;
    if (q < d) {
      d = q;
      mejor = g;
    }
  }
  return mejor;
}

/** A length as it is said: in millimetres, centimetres or metres. */
export function medida(m: number): string {
  const n = (v: number): string => (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)).toLocaleString("es");
  return m < 0.01 ? `${n(m * 1000)} mm` : m < 1 ? `${n(m * 100)} cm` : `${n(m)} m`;
}
/** What is told of the one she looks at: who it is, its stage, its real day and size, and what happens in it. */
export function textoGesta(v: { readonly insignia: { readonly nombre: string }; readonly dias: number; readonly ahora: { readonly dia: number; readonly largoM: number; readonly etapa: { readonly nombre: string; readonly que: string } } }): string {
  return `${v.insignia.nombre}. ${v.ahora.etapa.nombre}, día ${Math.max(1, Math.round(v.ahora.dia))} de ${v.dias}: en la realidad mide ${medida(v.ahora.largoM)}. ${v.ahora.etapa.que}`;
}
