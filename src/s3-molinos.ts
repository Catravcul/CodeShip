import type * as THREE from "three";
import type { Floor, Solid, Water, WalkWorld } from "@modules/aerial-sanctuary/domain/walk";
import type { ZonaS3 } from "@modules/aerial-sanctuary/data/reino-nubes";
import { buildMolinos } from "@modules/aerial-sanctuary/data/molinos-arbol";
import { buildHidraulica } from "@modules/aerial-sanctuary/data/hidraulica-s3";
import { buildMolinosVista, type MolinosVista } from "./adapters/three/s3-molinos";
import { columnasCasquetes, columnasIsla, conRamas, ramasDelReino } from "@modules/aerial-sanctuary/data/columnas-reino";
import { TREE } from "@modules/aerial-sanctuary/data/facts";
import { TRUNK_HALF } from "@modules/sanctuary-one/data/paso";
import type { TowersLayout } from "@modules/sanctuary-one/data/layout";

/**
 * The 3's molinos-árbol (T90) and its hydraulics (T92) in the scene, with one call from aerial-sanctuary.ts: built for its
 * zone (kingdom: their tops with their floors; island: the columns, the rotors and the catch structure), drawn into
 * `parent` and walked (their floors, water and solids join the zone's walk world before its index is made).
 */
export function montarMolinos(o: { readonly zona: ZonaS3 | undefined; readonly world: WalkWorld; readonly parent: THREE.Object3D; readonly k: number; readonly columnas?: TowersLayout }): MolinosVista | undefined {
  if (!o.zona) return undefined;
  // D144 (T109): on the island, every column of the kingdom comes up from the sea (data/columnas-reino.ts).
  const M = buildMolinos(o.zona, o.k, o.zona === "isla" ? columnasIsla(o.k) : []);
  const H = o.zona === "isla" ? buildHidraulica(o.k) : undefined;
  const floors = o.world.floors as Floor[];
  const waters = o.world.waters as Water[];
  const solids = o.world.solids as Solid[];
  for (const T of [M.torres, H?.torre]) {
    if (!T) continue;
    floors.push(...T.world.floors);
    waters.push(...T.world.waters);
    solids.push(...T.world.solids);
  }
  if (H) {
    floors.push(...H.suelos);
    solids.push(...H.solidos);
  }
  solids.push(...M.mecanismos.filter(() => o.zona === "isla").map((m) => m.gondola));
  // D144 (T109): in the kingdom, every trunk that reaches the cut goes on down into the dark (the walk world has them all:
  // the molinos', the launch pad's, the Starship tower's and the caps'), and the caps' trees with their struts.
  const reino = o.zona === "reino";
  const wall = TREE.wall.value;
  const bajo = reino ? o.world.waters.filter((w) => w.area.endsWith(":tronco") && w.yBottom <= M.corte + 0.5).map((w) => ({ x: (w.x0 + w.x1) / 2, z: (w.z0 + w.z1) / 2, half: (w.x1 - w.x0) / 2 + wall })) : [];
  const casquetes = reino ? columnasCasquetes(o.k).map((c) => ({ x: c.x, z: c.z, half: TRUNK_HALF + wall, techo: c.techo, medio: c.medio })) : [];
  // T121 (D158): under their floors, the bare columns carry orchard branches (swum and walked).
  const ramas = reino ? ramasDelReino(o.world) : [];
  conRamas(o.world, ramas);
  const vista = buildMolinosVista(M, H?.torre, { bajo, casquetes, ramas, ...(reino && o.columnas ? { arboles: o.columnas } : {}) });
  o.parent.add(vista.root);
  return vista;
}
