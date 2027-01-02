import { rng } from "./nubes";

/**
 * LOS RAYOS DENTRO DE UNA NUBE (D149, T114: el dragón de nubes eléctrico; docs/design/dragon.md §Su aspecto). Puro y
 * determinista: cuándo hay un destello (`destelloEn`, del reloj de la escena: el mismo cielo cada vez) y la forma
 * quebrada de cada rayo (`rayoQuebrado`). Lo real en que se apoya (la descarga intranube, sus golpes y su duración):
 * data/rayos.ts. El dibujo: adapters/three/cuerpo-nube.ts.
 */
export interface PlanRayos {
  /** Cada cuánto, de media, un destello (s); el hueco real entre dos va de `duracion` a casi el doble. */
  readonly hueco: number;
  /** Lo que dura un destello entero (s). */
  readonly duracion: number;
  /** Golpes por destello (mín., máx.). */
  readonly golpes: readonly [number, number];
  /** Lo que se ve brillar cada golpe (s): el canal sigue luciendo tras el golpe (la persistencia del ojo). */
  readonly brilla: number;
}

export interface Destello {
  /** Cuál (0, 1, 2…: elige su camino y su forma). */
  readonly n: number;
  /** Su luz ahora (0…1): sube de golpe en cada golpe y se apaga en `brilla` s. */
  readonly brillo: number;
  /** Qué golpe es (0…). */
  readonly golpe: number;
  /** Los golpes del destello. */
  readonly golpes: number;
}

const azar = (semilla: number, k: number): (() => number) => rng((semilla ^ Math.imul(k + 1, 0x9e3779b1)) >>> 0);

/** El destello `k`: cuándo empieza (s) y sus golpes (s desde su inicio). */
export function destelloK(p: PlanRayos, semilla: number, k: number): { readonly inicio: number; readonly golpes: readonly number[] } {
  const r = azar(semilla, k);
  const inicio = k * p.hueco + r() * (p.hueco - p.duracion);
  const n = p.golpes[0] + Math.floor(r() * (p.golpes[1] - p.golpes[0] + 1));
  const golpes: number[] = [0];
  for (let i = 1; i < n; i++) golpes.push(((i + 0.25 * (r() - 0.5)) / n) * (p.duracion - p.brilla));
  return { inicio, golpes };
}

/** El destello que luce en el instante `t` (s), o nada. */
export function destelloEn(p: PlanRayos, semilla: number, t: number): Destello | null {
  if (t < 0) return null;
  const k = Math.floor(t / p.hueco);
  const d = destelloK(p, semilla, k);
  const s = t - d.inicio;
  if (s < 0 || s > p.duracion) return null;
  let brillo = 0;
  let golpe = 0;
  d.golpes.forEach((g, i) => {
    if (s < g) return;
    const b = Math.exp(-(s - g) / (p.brilla / 3));
    if (b > brillo) [brillo, golpe] = [b, i];
  });
  return brillo < 0.05 ? null : { n: k, brillo, golpe, golpes: d.golpes.length };
}

/** Un punto del rayo: x de 0 a 1 por su camino, y y z de lado (en fracciones de su largo). */
export type P3 = readonly [number, number, number];

export interface Rayo {
  /** El tronco, de (0,0,0) a (1,0,0). */
  readonly tronco: readonly P3[];
  /** Las ramas: cada una sale de un punto del tronco. */
  readonly ramas: readonly (readonly P3[])[];
}

function quebrar(a: P3, b: P3, niveles: number, rug: number, r: () => number): P3[] {
  let ps: P3[] = [a, b];
  for (let l = 0; l < niveles; l++) {
    const nuevo: P3[] = [ps[0]!];
    for (let i = 1; i < ps.length; i++) {
      const [p, q] = [ps[i - 1]!, ps[i]!];
      const largo = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]);
      const d = rug * largo;
      nuevo.push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + (r() - 0.5) * 2 * d, (p[2] + q[2]) / 2 + (r() - 0.5) * 2 * d], q);
    }
    ps = nuevo;
  }
  return ps;
}

/**
 * La forma de un rayo: el tronco quebrado por desplazamiento del punto medio (`niveles` veces: 2^niveles tramos) y
 * `ramas` ramas más cortas que salen de él hacia delante, como las de un rayo de verdad que se abre camino.
 */
export function rayoQuebrado(semilla: number, niveles = 4, ramas = 2, rug = 0.22): Rayo {
  const r = rng(semilla);
  const tronco = quebrar([0, 0, 0], [1, 0, 0], niveles, rug, r);
  const out: P3[][] = [];
  for (let i = 0; i < ramas; i++) {
    const de = tronco[1 + Math.floor(r() * (tronco.length - 3))]!;
    const largo = 0.2 + 0.2 * r();
    const ang = r() * Math.PI * 2;
    const fin: P3 = [de[0] + largo * 0.7, de[1] + largo * 0.7 * Math.cos(ang), de[2] + largo * 0.7 * Math.sin(ang)];
    out.push(quebrar(de, fin, Math.max(1, niveles - 2), rug, r));
  }
  return { tronco, ramas: out };
}
