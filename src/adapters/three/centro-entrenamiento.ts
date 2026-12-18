import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { CENTRO_EN } from "@modules/lengai/domain/centro-entrenamiento";

/**
 * THE TRAINING CENTRE on the savanna, its first tree-building, after Berón's sheets (where it stands and where she walks:
 * modules/lengai/domain/centro-entrenamiento.ts). Built from code by tools/blender/centro_entrenamiento.py and exported as
 * public/modelos/centro-entrenamiento.glb.gz (rebuild: see that script's header): quantized geometry, gzipped, unpacked
 * here by the browser itself. Its three nodes are its levels of detail (sheet 15): «cerca», «media», «lejos».
 * Model space: metres, +Y up, its stair towards +Z, the origin on the ground under the central pavilion.
 */
export const MODELO_CENTRO = `${import.meta.env.BASE_URL}modelos/centro-entrenamiento.glb.gz`;

/** From how far each level is drawn (m). */
export const NIVELES_CENTRO = [
  ["cerca", 0],
  ["media", 75],
  ["lejos", 230],
] as const;

/** A gzipped file's bytes, unpacked (as they are when the server has already unpacked them). */
export async function descomprimir(datos: ArrayBuffer): Promise<ArrayBuffer> {
  const b = new Uint8Array(datos, 0, 2);
  if (b[0] !== 0x1f || b[1] !== 0x8b) return datos;
  return new Response(new Blob([datos]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
}

async function cargar(): Promise<THREE.Object3D> {
  const r = await fetch(MODELO_CENTRO);
  if (!r.ok) throw new Error(`${r.status} ${MODELO_CENTRO}`);
  return (await new GLTFLoader().parseAsync(await descomprimir(await r.arrayBuffer()), "")).scene;
}

export class CentroEntrenamiento {
  readonly root = new THREE.Group();
  /** Resolves when the model is on (or failed: then the clearing stays empty). */
  readonly listo: Promise<void>;
  /** For the live checks: is it on, and how many meshes. */
  cargada = false;
  mallas = 0;
  private readonly lod = new THREE.LOD();
  private readonly luces: THREE.MeshStandardMaterial[] = [];

  constructor() {
    this.root.name = "centro-entrenamiento";
    this.root.position.set(CENTRO_EN.x, 0, CENTRO_EN.z);
    this.root.rotation.y = CENTRO_EN.yaw;
    this.root.add(this.lod);
    this.listo =
      typeof document === "undefined"
        ? Promise.resolve()
        : cargar().then(
            (m) => this.montar(m),
            (err: unknown) => console.warn("centro-entrenamiento: no se pudo cargar el modelo", err),
          );
  }

  private montar(modelo: THREE.Object3D): void {
    modelo.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      this.mallas++;
      const mat = m.material as THREE.MeshStandardMaterial;
      if (mat.name === "luz" && !this.luces.includes(mat)) this.luces.push(mat);
    });
    for (const [nombre, desde] of NIVELES_CENTRO) {
      const n = modelo.getObjectByName(nombre);
      if (n) this.lod.addLevel(n, desde, 0.06);
    }
    this.cargada = true;
  }

  /** The level drawn now (0 near … 2 far). */
  get nivel(): number {
    return this.lod.getCurrentLevel();
  }

  /** The lanterns: soft by day, bright when the sun is low or down (its height in degrees). */
  frame(alturaSol: number): void {
    const noche = 1 - Math.min(1, Math.max(0, alturaSol / 14));
    for (const m of this.luces) m.emissiveIntensity = 0.7 + 1.9 * noche;
  }
}
