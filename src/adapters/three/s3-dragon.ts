import * as THREE from "three";
import { DRAGON, poseVueloDragon } from "@modules/fauna/data/morfologia/dragon";
import { ESCALA_DRAGON } from "@modules/aerial-sanctuary/data/dragon";
import { estadoDragon, type EstadoDragon, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { FiguraMorfologica } from "./morfologia";

/**
 * The dragon drawn (D135, T104; docs/design/dragon.md): the library's dragon (fauna/data/morfologia/dragon.ts) at the
 * protectors' size (×324: 3,6 km head to tail, 3,9 km of wings), flown along its round (domain/dragon.ts) with its
 * wings beating or held for the glide, banking into its turn. Its blocks cast no shadow (a 4 km caster would wash the
 * kingdom's shadow map) and are lit by the kingdom's Sun.
 */
export class DragonVista {
  readonly root = new THREE.Group();
  private readonly fig = new FiguraMorfologica(DRAGON, { escala: ESCALA_DRAGON });
  /** From the figure's origin to the wings' roots (the state's point), in the figure's frame, m. */
  private readonly raiz: THREE.Vector3;
  estado: EstadoDragon;

  constructor(readonly ronda: RondaDragon) {
    this.root.name = "dragon-protector";
    this.root.rotation.order = "YXZ";
    this.root.add(this.fig.root);
    for (const m of this.fig.mallas) {
      m.castShadow = false;
      m.receiveShadow = false;
      m.frustumCulled = false;
    }
    // Membranes seen from both faces, a little see-through against the Sun (as a bat's).
    // A little of its own light (nuestro) so the side away from the Sun is not black against the black sky.
    const glow = (c: string, o: THREE.MeshStandardMaterialParameters = {}) => this.fig.materialPropio(c, { emissive: new THREE.Color(DRAGON.paleta[c]!).multiplyScalar(0.28), ...o });
    glow("membrana", { side: THREE.DoubleSide, roughness: 0.8, transparent: true, opacity: 0.92 });
    for (const c of ["escamas", "pelo", "cabeza", "hocico", "pies"]) glow(c, { roughness: 0.45, metalness: 0.15 });
    for (const c of ["vientre", "quilla", "cresta", "cuerno", "mandibula"]) glow(c);
    const c0 = DRAGON.esqueleto.find((h) => h.id === "columna-0")!;
    const s = this.fig.root.scale.x;
    this.raiz = new THREE.Vector3(0, (c0.en[1] + 0.07) * s, (c0.en[2] + 0.09) * s);
    this.fig.root.position.copy(this.raiz).multiplyScalar(-1);
    this.estado = estadoDragon(ronda, 0);
  }

  /** Each frame, at the scene's clock (s). */
  update(clock: number): void {
    const e = estadoDragon(this.ronda, clock);
    this.estado = e;
    this.fig.aplicar(poseVueloDragon(DRAGON, e.alas, clock, e.aleteando, e.fase === "descanso"));
    this.root.position.set(e.en.x, e.en.y, e.en.z);
    // Facing its way; its right (outward) side up in the turn round the middle.
    this.root.rotation.set(0, Math.atan2(e.rumbo.x, e.rumbo.z), e.alabeo);
  }
}
