import type { AreaNode } from "@modules/tasks/application/areas";
import type { LugarInicio } from "@modules/levels/domain/level";
import { GRUPOS, MANCHAS, PUNTO_DESCENSO } from "../data/escena";
import { AR13664 } from "../data/region-activa";
import type { PosVuelo } from "../domain/vuelo";

/**
 * EL MAPA DEL 8 (src/santuario-sol.ts): las manchas, el punto de descenso y los grupos de ofanim, cada uno con dónde deja
 * «Ir» volando (`llegar`). Una sola fuente para la escena y para el mapa del mundo de la pantalla de inicio.
 */
const box = (x: number, h: number, z: number, r: number, alto: number) => ({ centre: { x, y: h, z }, half: { x: r, y: alto / 2, z: r } });
const KM = 1000;
export const NODOS_SOL: readonly (AreaNode & { readonly llegar: PosVuelo })[] = [
  ...MANCHAS.map((m) => ({ id: m.id, label: m.nombre, desc: `Una mancha de ${AR13664.nombre}: el campo magnético frena la convección y la superficie se enfría (~3 700 K en la umbra). Umbra de ${Math.round((2 * m.umbra) / KM).toLocaleString("es")} km.`, goal: m.id, fixture: m.id, ...box(m.x, 1, m.z, m.penumbra, 2), category: "Manchas", llegar: { x: m.x, h: m.penumbra * 0.8, z: m.z + m.penumbra * 1.2 } })),
  { id: PUNTO_DESCENSO.id, label: PUNTO_DESCENSO.nombre, desc: "En el centro de la umbra de la mancha grande: por aquí se baja hacia el núcleo (la primera misión: abre «Misiones»).", goal: PUNTO_DESCENSO.id, fixture: PUNTO_DESCENSO.id, ...box(PUNTO_DESCENSO.x, 10, PUNTO_DESCENSO.z, 3000 * KM, 20), category: "Misión", llegar: { x: PUNTO_DESCENSO.x, h: PUNTO_DESCENSO.h + 100 * KM, z: PUNTO_DESCENSO.z + 3000 * KM } },
  ...GRUPOS.map((g) => ({ id: `grupo:${g.id}`, label: g.nombre, desc: `${g.miembros.map((m) => m.id).join(", ")}: charlan de ${g.temas.join(", ")}. A ${Math.round(g.centro.h / KM).toLocaleString("es")} km sobre la fotosfera.`, goal: g.id, fixture: g.id, ...box(g.centro.x, g.centro.h, g.centro.z, 2500 * KM, 8), category: "Grupos", llegar: { x: g.centro.x, h: g.centro.h + 4, z: g.centro.z + g.radio + 14 } })),
];

/** Los lugares del 8 para entrar desde el mapa del mundo (Berón 2026-12-16). */
export const lugaresInicioSol = (): LugarInicio[] => NODOS_SOL.map((n) => ({ id: n.id, label: n.label, desc: n.desc ?? "", category: n.category ?? "" }));
