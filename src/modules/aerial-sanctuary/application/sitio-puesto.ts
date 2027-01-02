import { HOLLOW, NAVE, SPECIAL_FLOOR, enLosPisos } from "../data/montana";
import { encargadoById, tallaEnPuesto } from "../data/encargados";
import type { S3Layout } from "../data/layout";
import type { Stage } from "../data/stages";
import { nearestPoint, shortestWay } from "../domain/route";
import type { P3, SitioPuesto } from "./maestros";
import { TALLA_PUESTO } from "../data/maestros";

/** El radio de su cuerpo encogido en planta, m (para no rozar nada al andar; nuestro). */
const CUERPO_R = 0.2;

/** Dentro de la escena de la nave (el hueco de la montaña y 60 m más allá de sus muros). */
export const enNave = (x: number, z: number): boolean => Math.max(Math.abs(x - HOLLOW.x), Math.abs(z - HOLLOW.z)) < NAVE.half + 60;

/** Lo que se aparta del piso la entrada en el aire, m (nuestro: el insecto gigante cabe allí con sus alas). */
export const ENTRADA_FUERA_M = 16;

/**
 * EL SITIO DE UN PUESTO PARA SU ENCARGADO (T21 y T23; docs/design/santuario3-puestos.md «Encargados»): dónde se queda en
 * la sala a talla humana (un paso a la derecha del sitio de la ayudante, mirando como ella), por dónde entra volando a su
 * tamaño (en el aire, delante del borde abierto del piso; o la compuerta sur para los del glaciar, que salen de la nave),
 * y, T23, su **camino a talla humana** desde allí: vuela encogido al borde del piso, anda por los caminos del piso hasta
 * la puerta de la sala y, por el camino de la ayudante, entre los muebles hasta su sitio; y la talla a la que encoge
 * (la que pasa por la puerta y cabe bajo el techo de la sala: `tallaEnPuesto`).
 */
export function sitioDePuesto(L: S3Layout, st: Stage, quien?: string): SitioPuesto {
  const t = st.trainer;
  const spot = { x: t.x - Math.cos(t.face) * 0.9, y: t.y, z: t.z + Math.sin(t.face) * 0.9 };
  // D62: on the clouds, the posts on the floors are «dentro» (the floors' life), as in the hall.
  const fuera = !enLosPisos(L, t.x, t.z, t.y);
  const gate = L.hollow.gates[0];
  const talla = quien && encargadoById(quien) ? tallaEnPuesto(quien, st.room) : undefined;
  if (fuera) return { spot, yaw: t.face, entrada: gate ? { x: gate.in.x, y: gate.in.y + 12, z: gate.in.z } : { x: spot.x, y: spot.y + 2, z: spot.z }, fuera, ...(talla ? { talla } : {}) };
  const floor = L.areas.find((a) => a.id === SPECIAL_FLOOR.id);
  if (!floor) return { spot, yaw: t.face, entrada: { x: spot.x, y: spot.y + 2, z: spot.z }, fuera, ...(talla ? { talla } : {}) };
  const c = floor.centre;
  const h = floor.half;
  const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  // El borde abierto del piso (el lado que mira a la isla) y, fuera, la entrada en el aire.
  // D147 (T110): in the Sun, at the hall's middle, the floor's open edge is its door's side, the south (MIRA_SUR).
  const M0 = L.hollow.centro;
  const M = Math.hypot(M0.x - c.x, M0.z - c.z) < 1 ? { x: c.x, z: c.z - 1 } : M0;
  const porX = Math.abs(M.x - c.x) > Math.abs(M.z - c.z);
  const sx = Math.sign(M.x - c.x);
  const sz = Math.sign(M.z - c.z);
  // El suelo del piso (el de la sala del puesto).
  const y = L.areas.find((a) => a.id === st.room)?.floorY ?? SPECIAL_FLOOR.y;
  const borde = (d: number): P3 => (porX ? { x: c.x + sx * (h.x - d), y, z: clamp(spot.z, c.z - h.z + 2, c.z + h.z - 2) } : { x: clamp(spot.x, c.x - h.x + 2, c.x + h.x - 2), y, z: c.z + sz * (h.z - d) });
  const out = borde(-ENTRADA_FUERA_M);
  const entrada = { ...out, y: y + 1 };
  // A talla humana: al borde del piso, por sus caminos hasta la puerta de la sala, y por el camino de la ayudante.
  const pie = borde(1.5);
  // El primer punto de los caminos al que se llega derecho desde el borde (o yendo antes a lo largo del borde).
  const alto = talla ?? TALLA_PUESTO;
  const libre = (a: P3, b: P3) => {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.2);
    for (let i = 0; i <= n; i++) {
      const x = a.x + ((b.x - a.x) * i) / Math.max(1, n);
      const z = a.z + ((b.z - a.z) * i) / Math.max(1, n);
      const yy = Math.max(a.y, b.y);
      if (L.world.solids.some((q) => q.y1 > yy + 0.25 && q.y0 < yy + alto && x > q.x0 - CUERPO_R && x < q.x1 + CUERPO_R && z > q.z0 - CUERPO_R && z < q.z1 + CUERPO_R)) return false;
    }
    return true;
  };
  const cerca = L.graph.points.filter((q) => Math.abs(q.y - y) < 1.5 && !q.lift && !q.carpet && !q.fly).sort((p, q) => Math.hypot(p.x - pie.x, p.z - pie.z) - Math.hypot(q.x - pie.x, q.z - pie.z));
  let inicio: P3[] = [pie];
  let desde = nearestPoint(L.graph, pie, 2);
  for (const q of cerca.slice(0, 40)) {
    if (libre(pie, q)) [inicio, desde] = [[pie], q];
    else {
      const lado = porX ? { x: pie.x, y, z: q.z } : { x: q.x, y, z: pie.z };
      if (!(libre(pie, lado) && libre(lado, q))) continue;
      [inicio, desde] = [[pie, lado], q];
    }
    break;
  }
  const way = desde ? (shortestWay(L.graph, desde.id, st.door) ?? []) : [];
  const via: P3[] = [...inicio, ...way.map((p) => ({ x: p.x, y: p.y, z: p.z })), ...st.trainerVia.map((p) => ({ x: p.x, y: p.y, z: p.z }))];
  return { spot, yaw: t.face, entrada, fuera, via, ...(talla ? { talla } : {}) };
}
