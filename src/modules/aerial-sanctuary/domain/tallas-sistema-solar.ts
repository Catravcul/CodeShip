/**
 * LAS TALLAS DEL SISTEMA SOLAR DEL 2 (D146, D147; T110; docs/design/montana-hueca.md «El Sol a su escala, la nave ×3 y
 * los pisos en todos los cuerpos»). Pure: the rule that sizes the Sun and the planets, nests their orbits so that none
 * touches another, says how big the ship must be to hold them, and shares the floors among all the bodies.
 *
 * Berón (2026-12-14): «el sol se ve muy pequeño en comparación con los planetas, ¿cuánto habría que hacerlo crecer? …
 * también puedes crecer la nave para que quepa»; «los pisos deberían distribuirse entre los planetas y sol».
 */

/**
 * The law of the sizes (nuestro): a body's bubble is `anclaR` × (its real diameter / `anclaDiam`)^k, never under
 * `minimo` (the room its floors need). k = 1 would be the real proportions (the Sun 9,7 Jupiters across); 0,5, the square
 * root the murals used since T36, keeps the order and makes the Sun 3,1 Jupiters.
 */
export interface LeyTallas {
  readonly k: number;
  readonly anclaDiam: number;
  readonly anclaR: number;
  readonly minimo: number;
}

/** A body's bubble radius by the law (`sx`: Saturn's rings widen it), m. */
export const radioPorLey = (diam: number, ley: LeyTallas, sx = 1): number => Math.max(ley.minimo, ley.anclaR * (diam / ley.anclaDiam) ** ley.k * sx);

/**
 * The orbits nested round a Sun of radius `sol`: each planet's round (its orbit ± its radius) clear of its neighbours'
 * by the same gap, the farthest skin at `hasta` (all the room shared); with too little room (`cabe` false), the least
 * gap `margenMin` (they still never touch, but they go past `hasta`).
 */
export function orbitasAnidadas(sol: number, radios: readonly number[], hasta: number, margenMin: number): { readonly a: readonly number[]; readonly hueco: number; readonly cabe: boolean } {
  const n = radios.length;
  const ocupa = sol + radios.reduce((s, r) => s + 2 * r, 0);
  const libre = n > 0 ? (hasta - ocupa) / n : 0;
  const cabe = libre >= margenMin;
  const hueco = cabe ? libre : margenMin;
  const a: number[] = [];
  let borde = sol;
  for (const r of radios) {
    a.push(borde + hueco + r);
    borde += hueco + 2 * r;
  }
  return { a, hueco, cabe };
}

/** The least factor on a ship of radius `base` that holds the system with gaps of `margenMin` and `margenPared` to its wall. */
export const factorMinimo = (sol: number, radios: readonly number[], margenMin: number, margenPared: number, base: number): number =>
  (sol + radios.reduce((s, r) => s + 2 * r + margenMin, 0) + margenPared) / base;

/**
 * D147: `n` floors shared among `k` bodies (in their order: the biggest first): as even as can be, the extra ones to
 * the first; so none is empty while there are floors enough, and no two differ by more than one.
 */
export function cuotasDePisos(n: number, k: number): number[] {
  const base = Math.floor(n / k);
  const extra = n - base * k;
  return Array.from({ length: k }, (_, i) => base + (i < extra ? 1 : 0));
}

/** The largest difference between two shares. */
export const diferenciaMaxima = (c: readonly number[]): number => (c.length ? Math.max(...c) - Math.min(...c) : 0);

/**
 * `n` floors one over another `paso` m apart, the things on each up to `alto` m: their levels over the sphere's middle,
 * the stack (from the lowest floor to the top of the highest's things) centred on it.
 */
export function apilar(n: number, paso: number, alto: number): number[] {
  const bajo = -((n - 1) * paso + alto) / 2;
  return Array.from({ length: n }, (_, i) => bajo + i * paso);
}
