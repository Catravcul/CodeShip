import type { S3Layout } from "../data/layout";
import { shortestWay } from "../domain/route";
import { TALLA_PUESTO } from "../data/maestros";
import { ENTRADA_FUERA_M } from "./sitio-puesto";
import type { P3, SitioPuesto } from "./maestros";
import { AREAS_NAVE, COMEDOR_NAVE, type AreaNave, type AreaRotacion } from "../data/areas-nave";
import { asientoDe, huecoDe } from "./rotacion";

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

/** El trazado con solo los sólidos a la altura de un cuerpo de pie sobre el piso `y` (para buscar sitios deprisa). */
function aSuAltura(L: S3Layout, y: number, caja?: { x0: number; x1: number; z0: number; z1: number }, alto = TALLA_PUESTO): S3Layout {
  return { ...L, world: { ...L.world, solids: L.world.solids.filter((q) => q.y1 > y + 0.25 && q.y0 < y + alto && (!caja || (q.x1 > caja.x0 && q.x0 < caja.x1 && q.z1 > caja.z0 && q.z0 < caja.z1))) } };
}

/**
 * El sitio de cada maestro en el aula (por el orden de `ids`): un sitio libre del aula a talla humana, mirando a la
 * pizarra, a `AULA_REGLAS.entre` de los otros; la entrada en el aire delante de la puerta de la esfera de la cima, y su
 * camino por el grafo del piso (del rellano a la puerta del aula) y derecho hasta su sitio. Vacío si no hay aula.
 */
export function sitiosEnAula(L0: S3Layout, ids: readonly string[]): Map<string, SitioPuesto> {
  const out = new Map<string, SitioPuesto>();
  const A = L0.areas.find((a) => a.id === AULA.area);
  // Su rellano: dentro de la puerta de la esfera de la cima (D43, T51); la entrada, fuera de ella, delante.
  const st = L0.hollow.entradas.find((s) => s.area === AULA.floor);
  if (!A || !st) return out;
  const y = A.floorY ?? st.y;
  const way = (shortestWay(L0.graph, st.point, A.point) ?? []).map((p) => ({ x: p.x, y: p.y, z: p.z }));
  if (!way.length) return out;
  const xs = [A.centre.x, ...way.map((q) => q.x)];
  const zs = [A.centre.z, ...way.map((q) => q.z)];
  const m0 = AULA_REGLAS.radio + 4;
  const L = aSuAltura(L0, y, { x0: Math.min(...xs) - m0, x1: Math.max(...xs) + m0, z0: Math.min(...zs) - m0, z1: Math.max(...zs) + m0 });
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

/**
 * LOS HUECOS DE CADA ÁREA DE LA ROTACIÓN Y DEL COMEDOR (D45, D46, T53). Cada área (data/areas-nave.ts) da tantos sitios a
 * talla humana como su aforo: uno en cada mueble de los suyos (en la esterilla, o junto a la máquina, la mesa…), por su
 * orden, y luego más alrededor de ellos; el aula, los del piso de clase de arriba. Todos en el suelo del piso, libres de
 * los muebles, a `AULA_REGLAS.entre` de los otros, y a los que se llega derecho desde la puerta (o desde uno ya elegido).
 * Quien va a un área toma el hueco de su orden en su grupo (application/rotacion.ts `huecoDe`); al comedor, el de su
 * orden entre los comensales (`asientoDe`). Se buscan por el id del área y de la estación de su piso, nunca por
 * coordenadas (T51 moverá los pisos). Vacío si el área no está.
 */
export function huecosEn(L0: S3Layout, def: AreaNave): SitioPuesto[] {
  if (!def.sitios.length) {
    const L = L0;
    const ids = Array.from({ length: def.aforo }, (_, i) => `hueco:${i}`);
    const m = sitiosEnAula(L, ids);
    return ids.map((id) => m.get(id)).filter((q): q is SitioPuesto => !!q);
  }
  const A = L0.areas.find((a) => a.id === def.area);
  const st = L0.hollow.entradas.find((s) => s.area === def.piso);
  if (!A || !st) return [];
  const y = A.floorY ?? st.y;
  const way = (shortestWay(L0.graph, st.point, A.point) ?? []).map((p) => ({ x: p.x, y: p.y, z: p.z }));
  if (!way.length) way.push({ x: st.x, y: st.y, z: st.z });
  const puerta = way.at(-1)!;
  const muebles = L0.hollow.s1.instances
    .filter((it) => it.area === def.piso && Math.abs(it.y - y) < 0.3 && def.sitios.includes(it.model))
    .sort((a, b) => def.sitios.indexOf(a.model) - def.sitios.indexOf(b.model) || Math.hypot(a.x - puerta.x, a.z - puerta.z) - Math.hypot(b.x - puerta.x, b.z - puerta.z));
  if (!muebles.length) return [];
  // Solo los sólidos de por allí (los muebles, el camino y un margen).
  const xs = [...muebles, ...way].map((q) => q.x);
  const zs = [...muebles, ...way].map((q) => q.z);
  const L = aSuAltura(L0, y, { x0: Math.min(...xs) - 8, x1: Math.max(...xs) + 8, z0: Math.min(...zs) - 8, z1: Math.max(...zs) + 8 });
  const entrada = { x: st.x + st.out.x * ENTRADA_FUERA_M, y: st.y + 1, z: st.z + st.out.z * ENTRADA_FUERA_M };
  const R = AULA_REGLAS;
  const sobreSuelo = (x: number, z: number) => L.world.floors.some((f) => Math.abs(f.y - y) < 0.3 && x > f.x0 + R.cuerpo && x < f.x1 - R.cuerpo && z > f.z0 + R.cuerpo && z < f.z1 - R.cuerpo);
  // Alrededor de cada mueble: en él (una esterilla) o a su lado, más cerca o más lejos.
  const alrededor = (it: { x: number; z: number }): P3[] => [{ x: it.x, y, z: it.z }, ...[0.9, 1.3, 1.8, 2.4, 3, 3.6].flatMap((r) => Array.from({ length: 12 }, (_, k) => ({ x: it.x + Math.cos((k * Math.PI) / 6) * r, y, z: it.z + Math.sin((k * Math.PI) / 6) * r })))];
  const vale = (q: P3) => sobreSuelo(q.x, q.z) && libreEnPiso(L, q, q);
  const elegidos: { q: P3; via: P3[]; de: { x: number; z: number } }[] = [];
  const toma = (q: P3, de: { x: number; z: number }): boolean => {
    if (elegidos.some((e) => Math.hypot(e.q.x - q.x, e.q.z - q.z) < R.entre) || !vale(q)) return false;
    if (libreEnPiso(L, puerta, q)) elegidos.push({ q, via: way, de });
    else {
      const e = elegidos.find((e) => libreEnPiso(L, e.q, q));
      if (!e) return false;
      elegidos.push({ q, via: [...e.via, e.q], de });
    }
    return true;
  };
  // Primero uno en cada mueble, por su orden; luego los que falten, alrededor de ellos.
  for (const it of muebles) {
    if (elegidos.length >= def.aforo) break;
    for (const q of alrededor(it)) if (toma(q, it)) break;
  }
  for (const it of muebles) {
    for (const q of alrededor(it)) {
      if (elegidos.length >= def.aforo) break;
      toma(q, it);
    }
  }
  // Mira a su mueble; el del primero (la tarima del yoga), a los demás.
  const c = { x: elegidos.reduce((a, e) => a + e.q.x, 0) / elegidos.length, z: elegidos.reduce((a, e) => a + e.q.z, 0) / elegidos.length };
  const foco = muebles[0]!;
  return elegidos.map((e, i) => {
    const sobre = Math.hypot(e.de.x - e.q.x, e.de.z - e.q.z) < 0.05;
    const hacia = i === 0 ? c : sobre ? foco : e.de;
    const yaw = Math.hypot(hacia.x - e.q.x, hacia.z - e.q.z) < 0.05 ? 0 : Math.atan2(hacia.x - e.q.x, hacia.z - e.q.z);
    return { spot: e.q, yaw, entrada, fuera: false, via: e.via, talla: TALLA_PUESTO };
  });
}

const HUECOS = new WeakMap<S3Layout, Map<string, SitioPuesto[]>>();
const huecosDe = (L: S3Layout, k: string, def: AreaNave): SitioPuesto[] => {
  let m = HUECOS.get(L);
  if (!m) HUECOS.set(L, (m = new Map()));
  let h = m.get(k);
  if (!h) m.set(k, (h = huecosEn(L, def)));
  return h;
};

/** Los huecos de un área de la rotación (tantos como su aforo, si caben). */
export const huecosEnArea = (L: S3Layout, a: AreaRotacion): readonly SitioPuesto[] => huecosDe(L, a, AREAS_NAVE[a]);
/** Los asientos del comedor. */
export const asientosEnComedor = (L: S3Layout): readonly SitioPuesto[] => huecosDe(L, "comedor", COMEDOR_NAVE);

/** El sitio del integrante `id` en el área `a` (el hueco de su orden en su grupo), a su talla. */
export function sitioEnArea(L: S3Layout, id: string, a: AreaRotacion, talla: number = TALLA_PUESTO): SitioPuesto | undefined {
  const h = huecoDe(id);
  const s = h === undefined ? undefined : huecosEnArea(L, a)[h];
  return s && { ...s, talla };
}
/** El sitio del integrante `id` en el comedor (el de su orden entre los comensales). */
export function sitioEnComedor(L: S3Layout, id: string): SitioPuesto | undefined {
  const i = asientoDe(id);
  return i === undefined ? undefined : asientosEnComedor(L)[i];
}
