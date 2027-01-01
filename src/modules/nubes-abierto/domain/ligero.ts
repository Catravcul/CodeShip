/**
 * UN MODELO VISTO DE LEJOS (docs/design/nubes-abierto.md «Rendimiento»), puro: las esquinas que caen en la misma celda de
 * `celda` m se juntan en una (su punto y su color medios) y los triángulos que se quedan sin área se van. Así las diez
 * islas se ven a la vez sin dibujar todos sus detalles, y no hace falta un segundo archivo de cada una.
 */
export interface Ligero {
  readonly pos: Float32Array;
  readonly color: Float32Array;
  readonly indice: Uint32Array;
}
export function aligera(pos: ArrayLike<number>, color: ArrayLike<number>, indice: ArrayLike<number>, celda: number): Ligero {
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
    suma[q]! += x;
    suma[q + 1]! += y;
    suma[q + 2]! += z;
    for (let c = 0; c < 3; c++) suma[q + 3 + c]! += color[i * 3 + c]!;
    suma[q + 6]! += 1;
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
