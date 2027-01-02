/**
 * EL DETALLE DEL MUNDO ABIERTO (Berón 2027-01-02: «cuando voy muy rápido o volando es muy notorio como se generan modelos
 * 3d de las plantas… ¿qué lo hace tan pesado?»; docs/design/rendimiento-mundo.md): cuánto se dibuja a la vez, por ajuste. Lo que
 * más pesa no son las plantas ni las sombras, sino la gente: una persona entera son de 100 000 a 350 000 triángulos, casi todos de su pelo.
 */
export type DetalleMundo = "ligero" | "normal" | "alto";
export const DETALLES_MUNDO: readonly DetalleMundo[] = ["ligero", "normal", "alto"];

export interface Detalle {
  /** Cuántas personas se dibujan enteras a la vez, las más cercanas; las demás, en una malla ligera. */
  readonly enteras: number;
  /** A partir de cuántos metros de la cámara el pelo de quien se dibuja entero va aligerado (una melena son 70 000 triángulos o más). */
  readonly pelo: number;
  /** Por cuánto se multiplica la distancia a la que una planta se dibuja con todo su detalle y a la que se deja de ver. */
  readonly plantas: number;
}
export const DETALLE: Readonly<Record<DetalleMundo, Detalle>> = {
  ligero: { enteras: 3, pelo: 3, plantas: 0.65 },
  normal: { enteras: 6, pelo: 5, plantas: 1 },
  alto: { enteras: 12, pelo: 9, plantas: 1.6 },
};

/**
 * Quiénes se dibujan enteros: los `n` más cercanos de los que están a menos de `max` m. Quien ya lo estaba sigue hasta que
 * otro se le adelanta en más de un 10 %, para que dos a la misma distancia no se cambien a cada paso; nunca más de `n`
 * (un corro visto desde fuera está entero a casi la misma distancia).
 */
export function enteros(gente: readonly { readonly d: number; readonly entero: boolean }[], n: number, max: number): ReadonlySet<number> {
  const k = (i: number): number => gente[i]!.d * (gente[i]!.entero ? 0.9 : 1);
  return new Set(
    gente
      .map((_, i) => i)
      .filter((i) => k(i) < max)
      .sort((a, b) => k(a) - k(b))
      .slice(0, n),
  );
}

/** Hasta dónde sigue a la vista el interior de un edificio al salir de él, m (y que no parpadee en su borde). */
export const SALE_INTERIOR_M = 12;
type Caja = { readonly id: string; readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number };

/**
 * «Interiores unidos» donde se entra andando en el edificio, sin escena aparte (el polo del dragón y el Terreno Polar): unidos,
 * se dibujan todos (undefined); si no, solo el del edificio en el que está, que es donde se usan sus muebles (null: ninguno).
 */
export function interiorALaVista(unidos: boolean, cajas: readonly Caja[], x: number, z: number, antes?: string | null): string | null | undefined {
  if (unidos) return undefined;
  const en = (c: Caja, m: number): boolean => x > c.x0 - m && x < c.x1 + m && z > c.z0 - m && z < c.z1 + m;
  return (cajas.find((c) => en(c, 0)) ?? cajas.find((c) => c.id === antes && en(c, SALE_INTERIOR_M)))?.id ?? null;
}
