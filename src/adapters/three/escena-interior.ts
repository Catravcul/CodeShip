import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { SalaInterior } from "@modules/lengai/domain/salas-interiores";
import { descomprimir } from "./centro-entrenamiento";

/**
 * THE INTERIOR SCENE, apart from the exterior (Berón 2026-12-21: «una escena de solo interior con exterior ficticio para que
 * se detalle al máximo sin afectar al rendimiento»): one room of a tree-building at a time, its model with the savanna
 * painted round it (lengai/domain/salas-interiores.ts), the plain's ground under it and the sky of the hour. Common to every
 * tree-building: the escenario puts her here on «Entrar» and back outside on «Salir».
 */

/** How bright each glowing material of the rooms is (the Blender kit's emission strength, which glTF does not carry). */
const BRILLO: Readonly<Record<string, number>> = { agualuz: 1.5, nucleo: 1.9, luz: 1.6, cian: 1.3, calidez: 0.8 };

export class EscenaInterior {
  readonly scene = new THREE.Scene();
  private readonly cielo = new THREE.Color();
  private readonly hemi = new THREE.HemisphereLight(0xfff1dc, 0x8a6c48, 1.5);
  private readonly sol = new THREE.DirectionalLight(0xffe2b4, 1.5);
  private modelo?: THREE.Object3D;
  private sala?: SalaInterior;
  private brillos: { mat: THREE.MeshStandardMaterial; k: number }[] = [];
  /** For the live checks: which room is on, and its meshes. */
  cargada = false;
  mallas = 0;
  private pedidas = 0;

  constructor() {
    this.scene.name = "interior";
    this.scene.background = this.cielo;
    this.scene.fog = new THREE.Fog(0xd8ccae, 160, 700);
    this.sol.position.set(-40, 70, 25);
    const suelo = new THREE.Mesh(new THREE.CircleGeometry(800, 48), new THREE.MeshLambertMaterial({ color: 0xb49a5a }));
    suelo.rotation.x = -Math.PI / 2;
    suelo.position.y = -0.45; // under the room's floor (at 0) and the backdrop's acacias (at −0,2)
    this.scene.add(this.hemi, this.sol, suelo);
  }

  /** Puts a room on (the one before goes). Resolves when its model is on, or failed (then the room stays empty). */
  async abrir(s: SalaInterior): Promise<void> {
    if (this.sala === s) return;
    this.sala = s;
    const vez = ++this.pedidas; // A, B, then A again: only the last asking puts its model on
    this.quitar();
    if (typeof document === "undefined") return;
    try {
      const r = await fetch(`${import.meta.env.BASE_URL}modelos/${s.glb}.glb.gz`);
      if (!r.ok) throw new Error(`${r.status} ${s.glb}`);
      const m = (await new GLTFLoader().parseAsync(await descomprimir(await r.arrayBuffer()), "")).scene;
      if (this.pedidas !== vez) return dispose(m); // another room was asked for meanwhile
      m.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        this.mallas++;
        const mat = mesh.material as THREE.MeshStandardMaterial;
        const k = BRILLO[mat.name];
        if (k) this.brillos.push({ mat, k });
      });
      this.modelo = m;
      this.scene.add(m);
      this.cargada = true;
    } catch (err: unknown) {
      console.warn(`${s.glb}: no se pudo cargar la sala`, err);
      if (this.pedidas === vez) this.sala = undefined; // the next «Entrar» tries again
    }
  }

  private quitar(): void {
    if (this.modelo) {
      this.scene.remove(this.modelo);
      dispose(this.modelo);
    }
    this.modelo = undefined;
    this.brillos = [];
    this.cargada = false;
    this.mallas = 0;
  }

  /** The hour's light through the glass (the sun's height in degrees): the sky, and the glow brighter by night. */
  frame(alturaSol: number): void {
    const dia = Math.min(1, Math.max(0, (alturaSol + 4) / 18));
    this.cielo.setRGB(0.05 + 0.68 * dia, 0.08 + 0.75 * dia, 0.16 + 0.74 * dia);
    this.hemi.intensity = 0.55 + 1.0 * dia;
    this.sol.intensity = 0.15 + 1.4 * dia;
    for (const b of this.brillos) b.mat.emissiveIntensity = b.k * (1.35 - 0.35 * dia);
  }
}

function dispose(o: THREE.Object3D): void {
  o.traverse((n) => {
    const m = n as THREE.Mesh;
    if (!m.isMesh) return;
    m.geometry.dispose();
    for (const mat of Array.isArray(m.material) ? m.material : [m.material]) {
      for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose();
      mat.dispose();
    }
  });
}
