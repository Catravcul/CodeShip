import type { PlanoCosa, PlanoHuella } from "@modules/tasks/application/plano";
import type { S3Layout } from "../data/layout";
import { COLUMNA_LADO, EQUIPOS_PN, PUERTAS_PN, SALAS_PN, columnasPN } from "../data/planta-nuclear";
import { FOSA, sitiosFondo } from "../data/fondo-hadal";
import { lugaresJefesFondo } from "../data/jefes-fondo";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";
import type { TowersLayout } from "@modules/sanctuary-one/data/layout";

/**
 * H7 (Berón 2026-12-15: «que el mapa muestre planos de los lugares»): LOS DATOS DEL PLANO de cada sitio del Mapa del 2 y
 * del 3, de los mismos datos que construyen la escena (docs/design/areas.md §H7):
 * - un sitio del plano (`L.areas`: pisos de los molinos-árbol, salas, máquinas): su huella (centro ± media caja) y lo que
 *   tiene dentro: sus muebles y equipos de verdad (`L.fixtures`, a su tamaño y girados) y sus máquinas (`L.machines`);
 * - una sala de la planta nuclear (`planta-nuclear:<sala>`): su caverna de `SALAS_PN`, sus equipos (`EQUIPOS_PN`), sus
 *   columnas de roca y sus puertas;
 * - un sitio del fondo de la fosa (`fondo-hadal:<sitio>`): la cuenca entera (`FOSA`) con todos sus sitios y el suyo
 *   marcado.
 * Lo que no tiene datos de lo que hay dentro sale con su huella y el plano genérico de su categoría (plano.ts).
 */
export interface DatosPlano {
  readonly huella: PlanoHuella;
  readonly cosas: readonly PlanoCosa[];
}

const MAQUINA_M = 1.4;
const MUEBLE_M = 1.6;
/** Media caja bajo la que un sitio se dibuja en su sala (nuestro). */
const PEQUENO_M = 4;
/** El ancho del tronco en el plano (el de Cold Sanctuary ×1,5 y más: reglas §2.12), nuestro para el dibujo. */
const TRONCO_M = 2 * TRUNK_HALF;

export function planosS23(L: Pick<S3Layout, "areas" | "fixtures" | "machines"> & Partial<Pick<S3Layout, "hollow" | "lanzacohetes" | "recepcion" | "columnas">>): ReadonlyMap<string, DatosPlano> {
  const out = new Map<string, DatosPlano>();
  const porArea = new Map<string, PlanoCosa[]>();
  const add = (area: string, c: PlanoCosa) => (porArea.get(area) ?? porArea.set(area, []).get(area)!).push(c);
  for (const f of L.fixtures) {
    const girado = f.rot % 2 === 1;
    add(f.area, { x: f.x, z: f.z, w: girado ? f.d : f.w, d: girado ? f.w : f.d, tipo: f.solid ? "mueble" : "marca" });
  }
  for (const m of L.machines) add(m.area, { x: m.x, z: m.z, w: MAQUINA_M, d: MAQUINA_M, tipo: "maquina" });
  // Los pisos de los edificios-árbol (los molinos, el lanzacohetes, la torre de la Starship, las columnas): sus muebles
  // (los modelos del santuario 1, cada uno ~1,6 m en planta: nuestro) y el tronco del que nace cada piso.
  const arboles: TowersLayout[] = [L.hollow?.s1, L.lanzacohetes?.arbol, L.recepcion?.arbol, L.columnas].filter((t): t is TowersLayout => !!t);
  for (const t of arboles) for (const i of t.instances) add(i.area, { x: i.x, z: i.z, w: MUEBLE_M, d: MUEBLE_M, tipo: "mueble" });
  const troncos = arboles.flatMap((t) => t.towers);
  for (const a of L.areas) {
    const huella = { x0: a.centre.x - a.half.x, x1: a.centre.x + a.half.x, z0: a.centre.z - a.half.z, z1: a.centre.z + a.half.z };
    const cosas = porArea.get(a.id) ?? [];
    // El tronco que toca el piso (un piso nace de su cara): en su borde.
    const tronco = cosas.length ? troncos.find((t) => t.x > huella.x0 - TRONCO_M && t.x < huella.x1 + TRONCO_M && t.z > huella.z0 - TRONCO_M && t.z < huella.z1 + TRONCO_M) : undefined;
    out.set(a.id, { huella, cosas: tronco ? [{ x: tronco.x, z: tronco.z, w: TRONCO_M, d: TRONCO_M, tipo: "columna" }, ...cosas] : cosas });
  }
  // Un sitio que es una sola máquina o un rincón (menos de PEQUENO_M de lado: una máquina de la planta de autosustento,
  // un puesto): el plano de la sala que lo contiene, con sus vecinos y él marcado (nuestro: así se ve dónde está).
  const pequeno = (a: S3Layout["areas"][number]) => Math.max(a.half.x, a.half.z) < PEQUENO_M;
  const contiene = (p: S3Layout["areas"][number], a: S3Layout["areas"][number]) =>
    p !== a && !pequeno(p) && p.island === a.island && Math.abs(a.centre.x - p.centre.x) <= p.half.x && Math.abs(a.centre.z - p.centre.z) <= p.half.z && Math.abs(a.centre.y - p.centre.y) <= p.half.y + a.half.y + 3;
  for (const a of L.areas.filter(pequeno)) {
    const sala = L.areas.filter((p) => contiene(p, a)).sort((p, q) => p.half.x * p.half.z - q.half.x * q.half.z)[0];
    if (!sala) continue;
    const vecinos = L.areas.filter((v) => v !== a && pequeno(v) && contiene(sala, v)).map((v): PlanoCosa => ({ x: v.centre.x, z: v.centre.z, w: 2 * v.half.x, d: 2 * v.half.z, tipo: "maquina" }));
    out.set(a.id, { huella: out.get(sala.id)!.huella, cosas: [...out.get(sala.id)!.cosas, ...vecinos, { x: a.centre.x, z: a.centre.z, w: 2 * a.half.x, d: 2 * a.half.z, tipo: "marca" }] });
  }
  // La planta nuclear, en su propio plano (otra escena).
  for (const s of SALAS_PN) {
    const cosas: PlanoCosa[] = [
      ...EQUIPOS_PN.filter((e) => e.sala === s.id).map((e): PlanoCosa => ({ x: e.x, z: e.z, w: e.w, d: e.d, tipo: /piscina/.test(e.id) ? "agua" : "maquina", redonda: /pozo|pendulo/.test(e.id) })),
      ...columnasPN()
        .filter((c) => c.sala === s.id)
        .map((c): PlanoCosa => ({ x: c.x, z: c.z, w: COLUMNA_LADO, d: COLUMNA_LADO, tipo: "columna" })),
      ...PUERTAS_PN.filter((p) => p.sala === s.id).map((p): PlanoCosa => {
        const m = (p.desde + p.hasta) / 2;
        const l = p.hasta - p.desde;
        if (p.muro === "n" || p.muro === "s") return { x: m, z: p.muro === "s" ? s.z0 : s.z1, w: l, d: 1.5, tipo: "puerta" };
        return { x: p.muro === "o" ? s.x0 : s.x1, z: m, w: 1.5, d: l, tipo: "puerta" };
      }),
    ];
    out.set(`planta-nuclear:${s.id}`, { huella: { x0: s.x0, x1: s.x1, z0: s.z0, z1: s.z1 }, cosas });
  }
  // El fondo de la fosa: la cuenca con sus sitios; el de la fila, marcado.
  const fondo = [...sitiosFondo(), ...lugaresJefesFondo()];
  for (const s of fondo)
    out.set(`fondo-hadal:${s.id}`, {
      huella: { x0: -FOSA.fondoHalfX, x1: FOSA.fondoHalfX, z0: -FOSA.fondoHalfZ, z1: FOSA.fondoHalfZ, redonda: true },
      cosas: fondo.map((q): PlanoCosa => ({ x: q.x, z: q.z, w: 2 * Math.max(q.r, 14), d: 2 * Math.max(q.r, 14), tipo: q.id === s.id ? "marca" : "mueble", redonda: true })),
    });
  return out;
}
