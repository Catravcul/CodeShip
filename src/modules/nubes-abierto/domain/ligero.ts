/**
 * UN MODELO VISTO DE LEJOS (docs/design/nubes-abierto.md «Rendimiento»), puro: las esquinas que caen en la misma celda de
 * `celda` m se juntan en una (su punto y su color medios) y los triángulos que se quedan sin área se van. Así las diez
 * islas se ven a la vez sin dibujar todos sus detalles, y no hace falta un segundo archivo de cada una. `peso`: cuánto cuenta
 * cada esquina en esa media (la ropa mucho más que la piel que tapa).
 */
export interface Ligero {
  readonly pos: Float32Array;
  readonly color: Float32Array;
  readonly indice: Uint32Array;
}
export function aligera(pos: ArrayLike<number>, color: ArrayLike<number>, indice: ArrayLike<number>, celda: number, peso?: ArrayLike<number>): Ligero {
  const de = new Uint32Array(pos.length / 3);
  const celdas = new Map<number, number>();
  const suma: number[] = [];
  for (let i = 0; i < de.length; i++) {
    const [x, y, z] = [pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!];
    // (11 bits an axis: 2 048 cells each way.)
    const k = ((Math.floor(x / celda) + 1024) * 2048 + Math.floor(y / celda) + 1024) * 2048 + Math.floor(z / celda) + 1024;
    let n = celdas.get(k);
    if (n === undefined) {
      celdas.set(k, (n = suma.length / 7));
      suma.push(0, 0, 0, 0, 0, 0, 0);
    }
    de[i] = n;
    const q = n * 7;
    const w = peso?.[i] ?? 1;
    suma[q]! += x * w;
    suma[q + 1]! += y * w;
    suma[q + 2]! += z * w;
    for (let c = 0; c < 3; c++) suma[q + 3 + c]! += color[i * 3 + c]! * w;
    suma[q + 6]! += w;
  }
  const n = celdas.size;
  const [p, k] = [new Float32Array(n * 3), new Float32Array(n * 3)];
  for (let i = 0; i < n; i++)
    for (let c = 0; c < 3; c++) {
      p[i * 3 + c] = suma[i * 7 + c]! / suma[i * 7 + 6]!;
      k[i * 3 + c] = suma[i * 7 + 3 + c]! / suma[i * 7 + 6]!;
    }
  const vistos = new Set<string>();
  const idx: number[] = [];
  for (let t = 0; t + 2 < indice.length; t += 3) {
    const [a, b, c] = [de[indice[t]!]!, de[indice[t + 1]!]!, de[indice[t + 2]!]!];
    if (a === b || b === c || a === c) continue;
    const q = [a, b, c].sort((u, v) => u - v).join();
    if (vistos.has(q)) continue;
    vistos.add(q);
    idx.push(a, b, c);
  }
  return { pos: p, color: k, indice: new Uint32Array(idx) };
}

/**
 * Lo mismo sin tocar las esquinas, solo sus triángulos: cada celda se queda con la más de fuera de las suyas
 * (un pelo corto no se hunde en la cabeza). Sirve para lo que
 * se mueve con un esqueleto (una melena), que conserva sus huesos y sus normales; los triángulos sin área se van.
 */
export function menosTriangulos(pos: ArrayLike<number>, indice: ArrayLike<number>, celda: number): Uint32Array {
  // (Each corner's cell first, and the cell's own corner, the outermost; then the triangles.)
  const cual = new Int32Array(pos.length / 3).fill(-1);
  const celdas = new Map<number, number>();
  const suya: number[] = [];
  const lejos: number[] = [];
  let [mx, my, mz] = [0, 0, 0];
  for (let t = 0; t < indice.length; t++) {
    const i = indice[t]! * 3;
    mx += pos[i]! / indice.length;
    my += pos[i + 1]! / indice.length;
    mz += pos[i + 2]! / indice.length;
  }
  for (let t = 0; t < indice.length; t++) {
    const i = indice[t]!;
    if (cual[i]! >= 0) continue;
    const [x, y, z] = [pos[i * 3]!, pos[i * 3 + 1]!, pos[i * 3 + 2]!];
    const k = ((Math.floor(x / celda) + 1024) * 2048 + Math.floor(y / celda) + 1024) * 2048 + Math.floor(z / celda) + 1024;
    const d = (x - mx) ** 2 + (y - my) ** 2 + (z - mz) ** 2;
    let n = celdas.get(k);
    if (n === undefined) {
      celdas.set(k, (n = suya.length));
      suya.push(i);
      lejos.push(d);
    } else if (d > lejos[n]!) {
      suya[n] = i;
      lejos[n] = d;
    }
    cual[i] = n;
  }
  const de = (i: number): number => suya[cual[i]!]!;
  const o = new Uint32Array(indice.length);
  let n = 0;
  const vistos = new Set<number>();
  for (let t = 0; t + 2 < indice.length; t += 3) {
    const [a, b, c] = [de(indice[t]!), de(indice[t + 1]!), de(indice[t + 2]!)];
    if (a === b || b === c || a === c) continue;
    // (The same triangle again, whichever way round: two corners and the sum say which; a rare clash costs one triangle.)
    const [lo, hi] = [Math.min(a, b, c), Math.max(a, b, c)];
    const q = (lo * 2097152 + hi) * 8 + ((a + b + c) & 7);
    if (vistos.has(q)) continue;
    vistos.add(q);
    o[n] = a;
    o[n + 1] = b;
    o[n + 2] = c;
    n += 3;
  }
  return o.slice(0, n);
}
