import type { S3Layout } from "../data/layout";
import { shortestWay } from "../domain/route";
import { TALLA_PUESTO } from "../data/maestros";
import { ENTRADA_FUERA_M } from "./sitio-puesto";
import type { P3, SitioPuesto } from "./maestros";

/**
 * EL PISO DE CLASE DE LOS MAESTROS (D34, T43; Berón 2026-12-09: «los insectos maestros: no recuerdo haber pedido que den
 * clases en una tarima de la isla; se supone que ya tenemos un piso de clase»). El piso de clase de la nave es el aula del
 * campus (`CAMPUS_IN_S1.aulas`: el aula de la cima de Ciencias, la del santuario 1, en su esfera de cristal, D43). Allí
 * preparan las lecciones del pulpo y la abeja, como en su puesto: vuelan ante la puerta de su esfera, se encogen a la talla
 * humana con su hechizo y entran andando por los caminos del piso hasta su sitio del aula (un pupitre libre); al acabar
 * vuelven a la puerta, crecen y se van volando (application/maestros.ts, como `SitioPuesto`).
 */
export const AULA = { area: "entrenamiento:aulas", floor: "ciencias:cima" } as const;

/** Las reglas del aula (nuestro): radio de su cuerpo encogido, distancia entre dos, lo más lejos del centro del aula. */
export const AULA_REGLAS = { cuerpo: 0.3, entre: 1.1, radio: 8, paso: 0.5 } as const;

/** ¿Va derecho de `a` a `b` a talla humana sin tocar ningún sólido (con su cuerpo)? */
export function libreEnPiso(L: S3Layout, a: P3, b: P3, alto = TALLA_PUESTO, r = AULA_REGLAS.cuerpo): boolean {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.2));
  const y = Math.max(a.y, b.y);
  for (let i = 0; i <= n; i++) {
    const x = a.x + ((b.x - a.x) * i) / n;
    const z = a.z + ((b.z - a.z) * i) / n;
    if (L.world.solids.some((q) => q.y1 > y + 0.25 && q.y0 < y + alto && x > q.x0 - r && x < q.x1 + r && z > q.z0 - r && z < q.z1 + r)) return false;
  }
  return true;
}

/**
 * El sitio de cada maestro en el aula (por el orden de `ids`): un sitio libre del aula a talla humana, mirando a la
 * pizarra, a `AULA_REGLAS.entre` de los otros; la entrada en el aire delante de la puerta de la esfera de la cima, y su
 * camino por el grafo del piso (del rellano a la puerta del aula) y derecho hasta su sitio. Vacío si no hay aula.
 */
export function sitiosEnAula(L: S3Layout, ids: readonly string[]): Map<string, SitioPuesto> {
  const out = new Map<string, SitioPuesto>();
  const A = L.areas.find((a) => a.id === AULA.area);
  // Su rellano: dentro de la puerta de la esfera de la cima (D43, T51); la entrada, fuera de ella, delante.
  const st = L.hollow.entradas.find((s) => s.area === AULA.floor);
  if (!A || !st) return out;
  const y = A.floorY ?? st.y;
  const way = (shortestWay(L.graph, st.point, A.point) ?? []).map((p) => ({ x: p.x, y: p.y, z: p.z }));
  if (!way.length) return out;
  const puerta = way.at(-1)!;
  const entrada = { x: st.x + st.out.x * ENTRADA_FUERA_M, y: st.y + 1, z: st.z + st.out.z * ENTRADA_FUERA_M };
  const R = AULA_REGLAS;
  const sobreSuelo = (x: number, z: number) => L.world.floors.some((f) => Math.abs(f.y - y) < 0.3 && x > f.x0 + R.cuerpo && x < f.x1 - R.cuerpo && z > f.z0 + R.cuerpo && z < f.z1 + R.cuerpo);
  const cand: P3[] = [];
  for (let dx = -R.radio; dx <= R.radio; dx += R.paso)
    for (let dz = -R.radio; dz <= R.radio; dz += R.paso) {
      const q = { x: A.centre.x + dx, y, z: A.centre.z + dz };
      if (Math.hypot(dx, dz) > R.radio || !sobreSuelo(q.x, q.z) || !libreEnPiso(L, q, q)) continue;
      cand.push(q);
    }
  cand.sort((a, b) => Math.hypot(a.x - puerta.x, a.z - puerta.z) - Math.hypot(b.x - puerta.x, b.z - puerta.z));
  const elegidos: { q: P3; via: P3[] }[] = [];
  for (const q of cand) {
    if (elegidos.length >= ids.length) break;
    if (elegidos.some((e) => Math.hypot(e.q.x - q.x, e.q.z - q.z) < R.entre)) continue;
    // Derecho desde la puerta del aula, o desde uno ya elegido (por detrás de los que ya se sentaron, no a través).
    if (libreEnPiso(L, puerta, q)) elegidos.push({ q, via: way });
    else {
      const e = elegidos.find((e) => libreEnPiso(L, e.q, q));
      if (e) elegidos.push({ q, via: [...e.via, e.q] });
    }
  }
  // Mirando a la pizarra del aula (su máquina, la clase: data/campus.ts `aulas-clase`).
  const m = L.machines.find((q) => q.area === AULA.area) ?? { x: A.centre.x, z: A.centre.z };
  ids.forEach((id, i) => {
    const e = elegidos[i];
    if (!e) return;
    const yaw = Math.atan2(m.x - e.q.x, m.z - e.q.z);
    out.set(id, { spot: e.q, yaw, entrada, fuera: false, via: e.via, talla: TALLA_PUESTO });
  });
  return out;
}
