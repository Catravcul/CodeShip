import * as THREE from "three";
import { DRAGON_HIELO, ESCULTURA_DRAGON_HIELO } from "@modules/fauna/data/morfologia/dragon-hielo";
import { ESCALA_DRAGON_HIELO } from "@modules/polo/data/dragon-hielo";
import type { RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { DragonVista } from "./s3-dragon";

/** Its frost breath: so many grains, flowing out of its mouth this far (L) in this long (s). */
const ALIENTO = { granos: 160, largo: 0.55, vida: 2.2, abre: 0.22 } as const;

/**
 * EL DRAGÓN DE HIELO DIBUJADO (Berón 2026-12-18, «idéntico a la foto»): el dragón del 3 (`DragonVista`: su esqueleto,
 * su vuelo, su baile y su cara de juego, O14) con el cuerpo esculpido de hielo (dragon-hielo.ts) y, de su boca, el
 * aliento de escarcha cian de la foto: granos que salen de entre las mandíbulas, se abren en cono y se apagan. Lo ve
 * entero de lejos, sin la bruma del polo (está fuera de la ventisca, a ~3 km): su cuerpo no lleva niebla.
 */
export class DragonHieloVista {
  readonly vista: DragonVista;
  readonly root: THREE.Group;
  private readonly aliento: THREE.Points;
  private readonly semillas: Float32Array;

  constructor(ronda: RondaDragon) {
    this.vista = new DragonVista(ronda, { morf: DRAGON_HIELO, escala: ESCALA_DRAGON_HIELO, nombre: "dragon-hielo", escultura: ESCULTURA_DRAGON_HIELO, boca: 0.08 });
    this.root = this.vista.root;
    this.root.traverse((n) => {
      const m = (n as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined;
      for (const q of Array.isArray(m) ? m : m ? [m] : []) {
        (q as THREE.MeshStandardMaterial).fog = false;
        q.needsUpdate = true;
      }
    });
    // The breath, in the skull's frame (L units: the figure's scale makes them metres).
    const pos = new Float32Array(ALIENTO.granos * 3);
    this.semillas = new Float32Array(ALIENTO.granos * 3);
    for (let i = 0; i < ALIENTO.granos; i++) {
      this.semillas[i * 3] = Math.random();
      this.semillas[i * 3 + 1] = Math.random() * Math.PI * 2;
      this.semillas[i * 3 + 2] = Math.random();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.aliento = new THREE.Points(g, new THREE.PointsMaterial({ color: 0x9ff4ff, size: 0.03, sizeAttenuation: true, transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    this.aliento.frustumCulled = false;
    this.aliento.name = "aliento-escarcha";
    this.root.getObjectByName("craneo")?.add(this.aliento);
  }

  /** Each frame, at the scene's clock (s). */
  update(t: number): void {
    this.vista.update(t);
    const p = this.aliento.geometry.getAttribute("position") as THREE.BufferAttribute;
    const a = p.array as Float32Array;
    for (let i = 0; i < ALIENTO.granos; i++) {
      const s = this.semillas;
      const u = (t / ALIENTO.vida + s[i * 3]!) % 1;
      const r = ALIENTO.abre * u * (0.3 + 0.7 * s[i * 3 + 2]!);
      // From between the jaws (the snout's tip, 0,2 L ahead), forward and spreading, drifting down a little as it cools.
      a[i * 3] = Math.cos(s[i * 3 + 1]!) * r * 0.5;
      a[i * 3 + 1] = -0.02 + Math.sin(s[i * 3 + 1]!) * r * 0.35 - 0.05 * u * u;
      a[i * 3 + 2] = 0.19 + ALIENTO.largo * u;
    }
    p.needsUpdate = true;
    (this.aliento.material as THREE.PointsMaterial).opacity = 0.75;
  }
}
