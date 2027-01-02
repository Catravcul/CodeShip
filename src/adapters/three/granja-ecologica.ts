import * as THREE from "three";
import type { GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Colocacion } from "@modules/casa-santuario/domain/granja-ecologica";
import { descargar, montarGlb } from "./descarga";

/**
 * THE ECO-FARM, modelled in Blender after Berón's sheet (docs/design/referencias/granja-ecologica.jpg; data:
 * modules/casa-santuario/domain/granja-ecologica.ts). The model is built from code by tools/blender/granja_ecologica.py
 * and exported as public/modelos/granja-ecologica.glb (rebuild: see that script's header): the 20 × 20 m plot on its
 * stone plinth, the round house with its spiral roof of leaves and the blue crystal on top (12 m), the barn-greenhouse
 * with its two floors seen through the glass, the pavilion, the windmill, the fields, the pond and the water wheel.
 * Its windmill's rotor («aspas») and its wheel («noria») turn here. Model space: metres, +Y up, its front towards +Z,
 * the origin at the plot's centre on its lawn.
 */
export const MODELO_GRANJA_ECOLOGICA = `${import.meta.env.BASE_URL}modelos/granja-ecologica.glb`;

/** The rotor's and the wheel's turn (rad/s): a slow breeze, the flume's trickle. */
const GIRO_ASPAS = 0.7;
const GIRO_NORIA = -0.45;

let carga: Promise<GLTF> | undefined;
/** The model, fetched once. */
function cargar(): Promise<GLTF> {
  if (!carga) {
    carga = descargar(MODELO_GRANJA_ECOLOGICA, (datos, texturas) => montarGlb(datos, texturas));
    carga.catch(() => (carga = undefined));
  }
  return carga;
}

export class GranjaEcologica {
  readonly root = new THREE.Group();
  /** Resolves when the model is on (or failed: then the plot stays empty). */
  readonly listo: Promise<void>;
  /** For the live checks: is it on, and how many meshes. */
  cargada = false;
  mallas = 0;
  private aspas?: THREE.Object3D;
  private noria?: THREE.Object3D;

  constructor(en: Colocacion & { readonly y?: number }) {
    this.root.name = "granja-ecologica";
    this.root.position.set(en.x, en.y ?? 0, en.z);
    this.root.rotation.y = en.yaw;
    this.listo =
      typeof document === "undefined"
        ? Promise.resolve()
        : cargar().then(
            (g) => this.montar(g.scene),
            (err: unknown) => console.warn("granja-ecologica: no se pudo cargar el modelo", err),
          );
  }

  private montar(modelo: THREE.Object3D): void {
    modelo.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      this.mallas++;
      m.castShadow = false;
      m.receiveShadow = false;
      for (const mat of (Array.isArray(m.material) ? m.material : [m.material]) as THREE.MeshStandardMaterial[]) {
        // The barn's glass: seen through, it must not hide what is behind it (its floors, its shelves).
        if (mat.name === "vidrio") mat.depthWrite = false;
        // The crystal glows, the lanterns too.
        if (mat.name === "gema") mat.emissiveIntensity = 1.8;
        if (mat.name === "luz") mat.emissiveIntensity = 1.4;
      }
    });
    this.aspas = modelo.getObjectByName("aspas");
    this.noria = modelo.getObjectByName("noria");
    this.root.add(modelo);
    this.cargada = true;
  }

  /** Turns the windmill's rotor (about its axle, the node's z) and the water wheel (about its x). */
  frame(dt: number): void {
    if (this.aspas) this.aspas.rotation.z += GIRO_ASPAS * dt;
    if (this.noria) this.noria.rotation.x += GIRO_NORIA * dt;
  }
}
