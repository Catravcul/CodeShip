import * as THREE from "three";
import { ICHTHYOTITAN, poseNadoIchthyotitan } from "@modules/fauna/data/morfologia/guardianes";
import { ESCALA_ICHTHYOTITAN } from "@modules/aerial-sanctuary/data/ichthyotitan";
import { estadoDragon, type EstadoDragon, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { FiguraMorfologica } from "./morfologia";

/**
 * B4 (D163): the trench floor's guardian drawn, Ichthyotitan at the protectors' size (×143: 3,6 km), swimming its round
 * over the basin (data/ichthyotitan.ts) with its tail beating side to side. In the dark of 7 434 m nothing is lit: it is
 * seen by the plankton it brushes, which lights up along its skin (bioluminescence: Martini y Haddock 2017; the same
 * plankton of the scene, src/fondo-hadal.ts), a faint blue outline that the water's murk does not hide (no fog: it glows).
 */
export class IchthyotitanVista {
  readonly root = new THREE.Group();
  private readonly fig = new FiguraMorfologica(ICHTHYOTITAN, { escala: ESCALA_ICHTHYOTITAN });
  private readonly piel: THREE.MeshBasicMaterial;
  private readonly centro: THREE.Vector3;
  estado: EstadoDragon;

  constructor(readonly ronda: RondaDragon) {
    this.root.name = "ichthyotitan-guardian";
    this.root.add(this.fig.root);
    this.piel = new THREE.MeshBasicMaterial({ color: 0x1f7fa8, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    const ojo = new THREE.MeshBasicMaterial({ color: 0x6fd8ff, fog: false });
    for (const m of this.fig.mallas) {
      m.material = /^(ojo|brillo)-/.test(m.parent?.name ?? "") ? ojo : this.piel;
      m.castShadow = false;
      m.receiveShadow = false;
      m.frustumCulled = false;
    }
    // Its middle is the chest (columna-0), where the round's point is.
    const c0 = ICHTHYOTITAN.esqueleto.find((h) => h.id === "columna-0")!;
    const s = this.fig.root.scale.x;
    this.centro = new THREE.Vector3(0, c0.en[1] * s, c0.en[2] * s);
    this.fig.root.position.copy(this.centro).multiplyScalar(-1);
    this.estado = estadoDragon(ronda, 0);
  }

  /** Each frame, at the scene's clock (s). */
  update(t: number): void {
    const e = estadoDragon(this.ronda, t);
    this.estado = e;
    const fase = 2 * Math.PI * this.ronda.aleteoHz * t;
    this.fig.aplicar(poseNadoIchthyotitan(ICHTHYOTITAN, fase, e.aleteando ? 1 : 0.25), t);
    this.root.position.set(e.en.x, e.en.y, e.en.z);
    this.root.rotation.set(0, Math.atan2(e.rumbo.x, e.rumbo.z), 0);
    // The plankton flares when it beats and fades as it coasts (nuestro).
    this.piel.opacity = e.aleteando ? 0.26 : 0.17;
  }
}
