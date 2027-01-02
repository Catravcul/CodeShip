import * as THREE from "three";
import { COMANDANTE_TIERRA, MIRA_COMANDANTE } from "@modules/earth-medium/data/earth-medium";
import { sueloComandante } from "@modules/earth-medium/domain/terreno";
import { Solidos } from "@modules/nubes-abierto/domain/solidos";
import { deLejos, mallas } from "./nubes-abierto-islas";

/**
 * EL COMANDANTE DE LA TIERRA, COLOSAL (lámina de la carpeta Santuario-de-la-tierra), de pie en el bosque: el mismo modelo que
 * en las guerras (tools/blender/rts_tierra.py). Entre sus raíces se anda y sobre él se posa quien vuela.
 */
const NOMBRE = "tierra-comandante";
/** From how far it is drawn light, m. */
const LEJOS_M = 420;

export class ComandanteTierra {
  readonly root = new THREE.Group();
  readonly y = sueloComandante();
  /** Told as its body comes: she may be standing in it. */
  alVestir?: () => void;
  private solidos: Solidos | undefined;
  private cargando: Promise<void> | undefined;

  constructor() {
    this.root.name = NOMBRE;
    this.root.position.set(COMANDANTE_TIERRA.x, this.y, COMANDANTE_TIERRA.z);
    this.root.rotation.y = MIRA_COMANDANTE;
  }
  /** Its model, fetched once: after the islands', or as soon as someone goes to see it. */
  carga(): Promise<void> {
    return (this.cargando ??= this.trae().catch((e) => {
      // (The next one who goes to see it asks for it again.)
      this.cargando = undefined;
      console.warn("earth medio: el Comandante de la Tierra", e);
    }));
  }
  private async trae(): Promise<void> {
    const g = (await mallas(NOMBRE, "tierra")).get(NOMBRE)!;
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, flatShading: true });
    const lod = new THREE.LOD();
    lod.addLevel(new THREE.Mesh(g, m), 0).addLevel(new THREE.Mesh(deLejos(g), m), LEJOS_M, 0.06);
    this.root.add(lod);
    this.solidos = new Solidos(g.attributes.position!.array, g.index?.array, COMANDANTE_TIERRA.r);
    this.alVestir?.();
  }
  /** Over all of it at a point: the top of what stands there. */
  cima(x: number, z: number): number | undefined {
    const p = this.solidos && this.dentro(x, z);
    const ts = p ? this.solidos!.tramos(p.x, p.z) : [];
    return ts.length ? this.y + ts[ts.length - 1]! : undefined;
  }
  /** A point in its own metres, if it is within its reach. */
  private dentro(x: number, z: number): { readonly x: number; readonly z: number } | undefined {
    const [dx, dz] = [x - COMANDANTE_TIERRA.x, z - COMANDANTE_TIERRA.z];
    if (Math.hypot(dx, dz) > COMANDANTE_TIERRA.r) return undefined;
    const [c, s] = [Math.cos(MIRA_COMANDANTE), Math.sin(MIRA_COMANDANTE)];
    return { x: dx * c - dz * s, z: dx * s + dz * c };
  }
  /** What of it holds feet at `y`: its height, "pared" where its body is, or nothing. */
  suelo(x: number, z: number, y: number, sube: number): number | "pared" | undefined {
    const p = this.solidos && this.dentro(x, z);
    const s = p && this.solidos!.suelo(p.x, p.z, y - this.y, sube);
    return typeof s === "number" ? this.y + s : s;
  }
  techo(x: number, z: number, y: number): number | undefined {
    const p = this.solidos && this.dentro(x, z);
    const t = p && this.solidos!.techo(p.x, p.z, y - this.y);
    return t === undefined ? undefined : this.y + t;
  }
}
