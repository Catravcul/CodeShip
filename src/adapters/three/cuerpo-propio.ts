import * as THREE from "three";
import type { JointId } from "@modules/body/domain/skeleton";
import type { UniformeId } from "@modules/sanctuary-one/domain/ropa";
import type { Receta } from "@modules/personajes/domain/receta";
import { montarPartes } from "./persona-modelo";
import { cabezaDe, esPiel, peloDe, ropaDe, tapaPelo, urlCabeza } from "./personaje";
import { urlUniforme } from "./uniforme-modelo";

type Articulaciones = Readonly<Record<JointId, THREE.Object3D>>;

/** A body of the player's own for a figure of the game (interior/figure.ts `modelarCon`), in place of a named person's model. */
export interface CuerpoPropio {
  /** Head, hair and their own clothes on these joints; undefined if the pieces do not come. */
  modelo(a: Articulaciones): Promise<THREE.Object3D | undefined>;
  /** A work uniform fitted to them. */
  uniforme(id: UniformeId, a: Articulaciones): Promise<THREE.Object3D | undefined>;
  /** Shows of `modelo` what goes with a uniform; without one, all of it. */
  vestir(modelo: THREE.Object3D, id: UniformeId | undefined): void;
  archivos(id?: UniformeId): readonly string[];
}

/** Someone made in the character creator, walking about the world: the same parts the studio and the war put on (personaje.ts). */
export function cuerpoPropio(r: Receta): CuerpoPropio {
  let cabeza: ReturnType<typeof cabezaDe> | undefined;
  const suCabeza = () => {
    cabeza ??= cabezaDe(r);
    cabeza.catch(() => (cabeza = undefined));
    return cabeza;
  };
  const prendas = async (id: UniformeId) => {
    const piel = (await suCabeza()).find(esPiel)!.material as THREE.Material;
    return ropaDe(id, r.base, r.cuerpo, piel);
  };
  const vestir = (modelo: THREE.Object3D, id: UniformeId | undefined): void => {
    for (const o of modelo.children) {
      if (o.name === "propio-ropa") o.visible = !id;
      else if (o.name === "propio-pelo") o.visible = !tapaPelo(id ?? r.ropa);
    }
  };
  return {
    async modelo(a) {
      try {
        const [cara, pelo, ropa] = await Promise.all([suCabeza(), peloDe(r), prendas(r.ropa)]);
        const g = new THREE.Group();
        g.name = "persona-propia";
        g.add(montarPartes("propio-cabeza", cara, a), montarPartes("propio-pelo", pelo, a), montarPartes("propio-ropa", ropa, a));
        vestir(g, undefined);
        return g;
      } catch (err) {
        console.warn("cuerpo-propio:", err);
        return undefined;
      }
    },
    async uniforme(id, a) {
      try {
        return montarPartes(`uniforme-${id}`, await prendas(id), a);
      } catch {
        return undefined;
      }
    },
    vestir,
    archivos: (id) => [urlCabeza(r.base), urlUniforme(r.ropa, r.base), ...(id ? [urlUniforme(id, r.base)] : [])],
  };
}
