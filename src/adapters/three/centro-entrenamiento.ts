import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { PISOS_CENTRO } from "@modules/lengai/data/centro-plano";
import { CENTRO_EN } from "@modules/lengai/domain/centro-entrenamiento";

/**
 * THE TRAINING CENTRE on the savanna, its first tree-building, after Berón's original sheet (where it stands and where she
 * walks: modules/lengai/domain/centro-entrenamiento.ts). Built from code by tools/blender/centro_arbol.py and exported as
 * public/modelos/centro-entrenamiento.glb.gz (rebuild: see that script's header): quantized geometry, gzipped, unpacked
 * here by the browser itself. It is 72 m wide, so each deck with its tree picks its own level of detail: the nodes are
 * called «<deck>-cerca», «<deck>-media» and «<deck>-lejos». Two files: first what one sees on arriving (media, lejos),
 * then the close detail (…-cerca.glb.gz), which wears the first one's materials and so brings no textures of its own.
 * Model space: metres, +Y up, its way up towards +Z, the origin on the ground under the central platform.
 */
export const MODELO_CENTRO = `${import.meta.env.BASE_URL}modelos/centro-entrenamiento.glb.gz`;
export const MODELO_CENTRO_CERCA = `${import.meta.env.BASE_URL}modelos/centro-entrenamiento-cerca.glb.gz`;

/** From how far of its deck's middle each level is drawn (m). */
export const NIVELES_CENTRO = [
  ["cerca", 0],
  ["media", 42],
  ["lejos", 150],
] as const;

/** A gzipped file's bytes, unpacked (as they are when the server has already unpacked them). */
export async function descomprimir(datos: ArrayBuffer): Promise<ArrayBuffer> {
  const b = new Uint8Array(datos, 0, 2);
  if (b[0] !== 0x1f || b[1] !== 0x8b) return datos;
  return new Response(new Blob([datos]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

async function cargar(url: string): Promise<THREE.Object3D> {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return (await new GLTFLoader().parseAsync(await descomprimir(await r.arrayBuffer()), "")).scene;
}

export class CentroEntrenamiento {
  readonly root = new THREE.Group();
  /** Resolves when the model is on (or failed: then the clearing stays empty). */
  readonly listo: Promise<void>;
  /** For the live checks: is it on, its close detail too, and how many meshes. */
  cargada = false;
  detalle = false;
  mallas = 0;
  private readonly lods = new Map<string, THREE.LOD>();
  private readonly materiales = new Map<string, THREE.MeshStandardMaterial>();

  constructor() {
    this.root.name = "centro-entrenamiento";
    this.root.position.set(CENTRO_EN.x, 0, CENTRO_EN.z);
    this.root.rotation.y = CENTRO_EN.yaw;
    this.listo =
      typeof document === "undefined"
        ? Promise.resolve()
        : this.traer().catch((err: unknown) => console.warn("centro-entrenamiento: no se pudo cargar el modelo", err));
  }

  private async traer(): Promise<void> {
    this.montar(await cargar(MODELO_CENTRO), ["media", "lejos"]);
    this.cargada = true;
    this.montar(await cargar(MODELO_CENTRO_CERCA), ["cerca"]);
    this.detalle = true;
  }

  private montar(modelo: THREE.Object3D, niveles: readonly string[]): void {
    modelo.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      this.mallas++;
      const mat = m.material as THREE.MeshStandardMaterial;
      const ya = this.materiales.get(mat.name);
      if (ya) m.material = ya;
      else this.materiales.set(mat.name, mat);
      if (!ya && mat.name === "calida") {
        mat.emissiveMap = mat.map;
        mat.emissive.set(0xffb070);
      }
    });
    for (const p of PISOS_CENTRO) {
      for (const [nombre, desde] of NIVELES_CENTRO) {
        const n = niveles.includes(nombre) ? modelo.getObjectByName(`${p.id}-${nombre}`) : undefined;
        if (!n) continue; // (or a deck drawn with its neighbour)
        let lod = this.lods.get(p.id);
        if (!lod) {
          this.lods.set(p.id, (lod = new THREE.LOD()));
          lod.position.set(p.bx, p.z, -p.by);
          this.root.add(lod);
        }
        const g = new THREE.Group();
        g.position.copy(lod.position).negate();
        g.add(n);
        lod.addLevel(g, desde, 0.06);
      }
    }
  }

  /** The level each group is drawn at now (0 near … 2 far). */
  get niveles(): number[] {
    return [...this.lods.values()].map((l) => l.getCurrentLevel());
  }

  /** The lanterns: soft by day, bright when the sun is low or down (its height in degrees). */
  frame(alturaSol: number): void {
    const noche = 1 - Math.min(1, Math.max(0, alturaSol / 14));
    const luz = this.materiales.get("luz");
    if (luz) luz.emissiveIntensity = 0.7 + 1.9 * noche;
    // The wood inside the rooms, lit by them: no real lamps, its own colour given back.
    const calida = this.materiales.get("calida");
    if (calida) calida.emissiveIntensity = 0.16 + 0.12 * noche;
  }
}
