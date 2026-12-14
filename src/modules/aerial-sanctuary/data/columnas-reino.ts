import { buildTowers, type TowersLayout } from "@modules/sanctuary-one/data/layout";
import type { TowerSpec } from "@modules/sanctuary-one/data/site";
import { ESCALA_MOLINO, recorteReino } from "./molinos-arbol";
import { LANZACOHETES } from "./lanzacohetes";
import { TORRE_STARSHIP } from "./recepcion-s6";
import { NUBES_ESTRUCTURAS, centroEstructura } from "./pisos-nube";
import type { NubeEstructuraId } from "./pisos-nube";
import { SITE } from "./facts";

/**
 * D144 (T109; Berón 2026-12-14: «todos los edifico-arbol deben ir desde el mar que es donde está su base, en el reino de
 * las nubes me ha parecido que algunos edificios como el lanza-cohetes por ejemplo flotaba en el aire, además de haber
 * pisos sueltos flotando»): EVERY TREE-BUILDING OF THE KINGDOM IS BORN OF THE SEA. Its base is on the sea, by the island,
 * and its column of water goes up through the clouds to the kingdom, 40 km up; nothing of the kingdom stands on a cloud
 * or on nothing. In the kingdom only what is over its cut (`ESCALA_MOLINO.corteReino`) is built and walked; under it the
 * column goes on down, drawn fading into the dark (adapters/three/s3-molinos.ts), with no end in sight. On the island
 * (1:9 heights) each column comes up from the sea at the same place and goes into the clouds.
 *
 * The columns: the 7 molinos-árbol (data/molinos-arbol.ts), the launch pad's two (data/lanzacohetes.ts), the Starship
 * tower's two (data/recepcion-s6.ts) and, here, the trees of the two caps of Cold Sanctuary that were on their clouds
 * (D74): the Electron's launch cap and the energy park's. Their trees had been dismantled (D74); now the cap is the
 * crown of its tree again, its trunk under its middle (where the Electron's launch slab is: on the crown of its tree, as
 * in Cold Sanctuary), and four struts of wood from the trunk to the deck (nuestro).
 */

/** A column that holds one of the kingdom's decks: its tree's id and building, its trunk's middle and the deck it holds. */
export interface ColumnaReino {
  readonly id: string;
  readonly building: string;
  readonly x: number;
  readonly z: number;
  /** The deck it holds up (scene m, the kingdom's): its trunk reaches just under it. */
  readonly techo: number;
  /** The deck's half side round the trunk (k already applied), m: where its struts reach. */
  readonly medio: number;
}

const CASQUETES: readonly { readonly id: NubeEstructuraId; readonly tree: string; readonly building: string; readonly half: number }[] = [
  // Sanctuary 1's caps (Cold Sanctuary's), before the presentation's k.
  { id: "lanzadera", tree: "lanzadera-columna", building: "Lanzadera de cohetes (el Electron)", half: SITE.launchCapHalf.value },
  { id: "parque", tree: "parque-columna", building: "Parque energético", half: SITE.energyCapHalf.value },
];

/** Each cap's column (its tree's id) and its cap (D144): the trunk is part of its cap's structure (the Mapa's, T113). */
export const CASQUETE_DE_COLUMNA: Readonly<Record<string, NubeEstructuraId>> = Object.fromEntries(CASQUETES.map((c) => [c.tree, c.id]));

/** The caps' columns (D144): one under the middle of each cap, its trunk up to just under the deck. */
export function columnasCasquetes(k: number): ColumnaReino[] {
  return CASQUETES.map((c) => {
    const o = centroEstructura(c.id);
    return { id: c.tree, building: c.building, x: o.x, z: o.z, techo: NUBES_ESTRUCTURAS[c.id].cima, medio: c.half * k };
  });
}

const SOURCE = "nuestro (D144, T109): el tronco de agua del edificio-árbol del casquete, como los del santuario 1 (Cold Sanctuary, TreeBuilding): el casquete vuelve a ser su copa";

/** As sanctuary 1's tree-buildings (no floors: the cap on its crown is its floor), from the sea; only what is over the cut. */
export function arbolesCasquetes(cols: readonly ColumnaReino[]): TowersLayout {
  const specs: TowerSpec[] = cols.map((c) => ({ id: c.id, building: c.building, x: c.x, z: c.z, size: { x: 40, z: 40 }, quarter: 0, firstY: c.techo - 40, tipGap: 0, tip: "", source: SOURCE, floors: [] }));
  const top = new Map(cols.map((c) => [`${Math.round(c.x)},${Math.round(c.z)}`, c.techo - 1]));
  const raw = buildTowers(specs, 1, undefined, { carpets: false, trunkTo: (x, z) => top.get(`${Math.round(x)},${Math.round(z)}`) ?? cols[0]!.techo - 1, placer: { noBranches: true } });
  const cut = recorteReino(raw, ESCALA_MOLINO.corteReino);
  // Its roof is the cap's deck: no floor of its own up there.
  return { ...cut, world: { ...cut.world, floors: cut.world.floors.filter((f) => !f.area.endsWith(":techo")) } };
}

/** Where a column of the island stands (the plan is the same in both zones), its tree's id and building. */
export interface ColumnaIsla {
  readonly id: string;
  readonly building: string;
  readonly x: number;
  readonly z: number;
}

/**
 * The columns the island has besides the molinos' (theirs: data/molinos-arbol.ts `molinoSpecs`): the launch pad's two, the
 * Starship tower's two and the two caps' trees, where they stand in the kingdom (the same plan): the island sees them
 * come up from the sea and go into the clouds.
 */
export function columnasIsla(k: number): ColumnaIsla[] {
  const par = (id: NubeEstructuraId, tree: string, building: string, sep: number, n: number): ColumnaIsla[] => {
    const o = centroEstructura(id);
    return Array.from({ length: n }, (_, i) => ({ id: `${tree}-${i + 1}`, building, x: o.x, z: o.z - sep / 2 + i * sep }));
  };
  return [
    ...par("plataforma", "lanzacohetes-columna", "Lanzacohetes", LANZACOHETES.separacion, LANZACOHETES.columnas),
    ...par("recepcion", "torre-starship-columna", "Lanzacohetes · torre de la Starship", TORRE_STARSHIP.separacion, TORRE_STARSHIP.columnas),
    ...columnasCasquetes(k).map((c) => ({ id: c.id, building: c.building, x: c.x, z: c.z })),
  ];
}
