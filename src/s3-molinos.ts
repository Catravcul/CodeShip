import type * as THREE from "three";
import type { Floor, Solid, Water, WalkWorld } from "@modules/aerial-sanctuary/domain/walk";
import type { ZonaS3 } from "@modules/aerial-sanctuary/data/reino-nubes";
import { buildMolinos } from "@modules/aerial-sanctuary/data/molinos-arbol";
import { buildHidraulica } from "@modules/aerial-sanctuary/data/hidraulica-s3";
import { buildMolinosVista, type MolinosVista } from "./adapters/three/s3-molinos";

/**
 * The 3's molinos-árbol (T90) and its hydraulics (T92) in the scene, with one call from aerial-sanctuary.ts: built for its
 * zone (kingdom: their tops with their floors; island: the columns, the rotors and the catch structure), drawn into
 * `parent` and walked (their floors, water and solids join the zone's walk world before its index is made).
 */
export function montarMolinos(o: { readonly zona: ZonaS3 | undefined; readonly world: WalkWorld; readonly parent: THREE.Object3D; readonly k: number }): MolinosVista | undefined {
  if (!o.zona) return undefined;
  const M = buildMolinos(o.zona, o.k);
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
  const vista = buildMolinosVista(M, H?.torre);
  o.parent.add(vista.root);
  return vista;
}
