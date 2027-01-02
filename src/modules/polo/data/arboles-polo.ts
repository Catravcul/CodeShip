import { TOWERS, type TowerSpec } from "@modules/sanctuary-one/data/site";
import { buildTowers, type TowersLayout } from "@modules/sanctuary-one/data/layout";
import { WATER_Y } from "@modules/sanctuary-one/data/site";
import type { CarpetStation } from "@modules/sanctuary-one/data/alfombras";
import type { Floor, Solid, Water, WalkWorld } from "@modules/aerial-sanctuary/domain/walk";
import { pisosDeCristal, type CuartoCristal } from "@modules/compartimentos/domain/pisos-cristal";

/**
 * LOS EDIFICIOS-ÁRBOL EN EL POLO DEL DRAGÓN (Berón 2026-12-18: «copia el polo y agrégale el dragón de hielo… como
 * guardián y los edificios-árbol; para los edificios-árbol recuerda que tienen la base en el agua, entonces debes buscar o
 * crear espacios para colocarlos»). Son los del santuario 1 tal cual (el mismo código: `buildTowers`, sus troncos de
 * agua, sus pisos amueblados, sus anillos, puntas, copas, bases y estaciones de alfombras), cada uno en un claro del
 * estrecho: un sitio de agua libre (sin banquisa, icebergs ni tierra en ~95 m) que se abre del todo quitando los témpanos
 * de debajo de su base (`abrirClaros`, domain/hielo.ts), lejos de los hogares de la fauna (≥170 m) y dentro de la calma de
 * la ventisca. Y, nuevo, cada piso cerrado en cristal con su puerta hacia su estación (compartimentos/domain/pisos-cristal.ts).
 *
 * El santuario 1 tiene el mar 0,25 m bajo su cero (WATER_Y); el polo, en su cero: todo el árbol sube `SUBE_M`.
 */
export const SUBE_M = -WATER_Y;

/** Where each tree stands in the strait (nuestro: los sitios abiertos del estrecho, buscados con `lugar`). */
export const SITIOS_ARBOLES: Readonly<Record<string, { readonly x: number; readonly z: number; readonly porque: string }>> = {
  servicios: { x: 100, z: -40, porque: "en medio del estrecho, el agua más abierta: el restaurante y el hospital, a mano de todos" },
  entrenamiento: { x: 300, z: 50, porque: "al este del estrecho, frente al casquete, entre los icebergs pequeños" },
  ciencias: { x: -50, z: -230, porque: "al norte, entre el campo de icebergs y la ballena, en agua libre" },
  produccion: { x: -260, z: -130, porque: "al noroeste, junto al borde de la banquisa y lejos del acantilado" },
  campos: { x: -60, z: -470, porque: "al norte del todo, en el agua libre antes de la ventisca" },
};

/** The trees' specs at their place in the strait. */
export const ARBOLES_POLO: readonly TowerSpec[] = TOWERS.filter((t) => SITIOS_ARBOLES[t.id]).map((t) => ({ ...t, x: SITIOS_ARBOLES[t.id]!.x, z: SITIOS_ARBOLES[t.id]!.z }));

/** The clearing under each base: its deck's corner and a margin of water round it, m (nuestro). */
export const CLARO_MARGEN_M = 12;

export interface ArbolesPolo {
  /** The trees as sanctuary 1 builds them (S1 heights: the scene draws them `SUBE_M` up). */
  readonly TL: TowersLayout;
  /** Everything walked, at the pole's heights: the trees' floors, water and solids, the glass and its roofs. */
  readonly world: WalkWorld;
  readonly cuartos: readonly CuartoCristal[];
  /** Their carpet stations at the pole's heights. */
  readonly estaciones: readonly CarpetStation[];
  readonly claros: readonly { readonly x: number; readonly z: number; readonly r: number }[];
  /** A box round each tree (its branches, rings and floors), for the quick test of being near one. */
  readonly cajas: readonly { readonly id: string; readonly x0: number; readonly x1: number; readonly z0: number; readonly z1: number }[];
}

let hechos: ArbolesPolo | undefined;

/** The pole's trees (built once). */
export const arbolesPolo = (): ArbolesPolo => (hechos ??= armarArboles(ARBOLES_POLO));

/** Trees as the pole has them: all of its own, or one alone (the buildings' catalogue). */
export function armarArboles(specs: readonly TowerSpec[]): ArbolesPolo {
  const TL = buildTowers(specs, 1);
  const dy = SUBE_M;
  const floors: Floor[] = TL.world.floors.map((f) => ({ ...f, y: f.y + dy }));
  const waters: Water[] = TL.world.waters.map((w) => ({ ...w, yBottom: w.yBottom + dy, yTop: w.yTop + dy }));
  const solids: Solid[] = TL.world.solids.map((s) => ({ ...s, y0: s.y0 + dy, y1: s.y1 + dy }));
  const estaciones: CarpetStation[] = TL.carpets.map((c) => ({ ...c, y: c.y + dy, lane: { ...c.lane, lo: c.lane.lo + dy, hi: c.lane.hi + dy } }));
  const cuartos = pisosDeCristal(floors, TL.towers, estaciones);
  for (const c of cuartos) {
    solids.push(...c.paredes, c.techo);
    floors.push(c.tejado);
  }
  const claros = TL.towers.map((t) => ({ x: t.x, z: t.z, r: Math.hypot(t.base.x1 - t.x, t.base.z1 - t.z) + CLARO_MARGEN_M }));
  const cajas = TL.towers.map((t) => {
    const mias = [...floors, ...solids, ...waters].filter((r) => Math.max(Math.abs((r.x0 + r.x1) / 2 - t.x), Math.abs((r.z0 + r.z1) / 2 - t.z)) < 120);
    return { id: t.id, x0: Math.min(...mias.map((r) => r.x0)), x1: Math.max(...mias.map((r) => r.x1)), z0: Math.min(...mias.map((r) => r.z0)), z1: Math.max(...mias.map((r) => r.z1)) };
  });
  return { TL, world: { floors, waters, solids }, cuartos, estaciones, claros, cajas };
}
