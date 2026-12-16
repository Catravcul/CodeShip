import * as THREE from "three";
import { ICHTHYOTITAN, poseNadoIchthyotitan } from "@modules/fauna/data/morfologia/guardianes";
import { ESCULTURA_ICHTHYOTITAN } from "@modules/fauna/data/morfologia/esculturas";
import { ESCALA_ICHTHYOTITAN } from "@modules/aerial-sanctuary/data/ichthyotitan";
import { estadoDragon, type EstadoDragon, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { FiguraMorfologica } from "./morfologia";
import { CuerpoEsculpido } from "./esculpido";

/** The plankton's glow along its skin (nuestro): blue, brighter when it beats. */
const PLANCTON = 0x2f9fd0;
const BRILLO = { bate: 0.9, desliza: 0.55 } as const;

/**
 * B4 (D163): the trench floor's guardian drawn, Ichthyotitan at the protectors' size (×143: 3,6 km), swimming its round
 * over the basin (data/ichthyotitan.ts) with its tail beating side to side. B8: sculpted (data/morfologia/esculturas.ts):
 * one smooth body from its long snout to the lunate tail fin, the spine bending into its lower lobe, the big eyes in their
 * sclerotic rings, four flippers and the dorsal fin, dark above and pale below (Lindgren et al. 2018). In the dark of
 * 7 434 m nothing is lit: it is seen by the plankton it brushes, which lights up along its skin (bioluminescence: Martini
 * y Haddock 2017; the same plankton of the scene, src/fondo-hadal.ts), a faint blue glow round its silhouette (no fog).
 */
export class IchthyotitanVista {
  readonly root = new THREE.Group();
  private readonly fig = new FiguraMorfologica(ICHTHYOTITAN, { escala: ESCALA_ICHTHYOTITAN });
  readonly cuerpo: CuerpoEsculpido;
  private readonly centro: THREE.Vector3;
  estado: EstadoDragon;

  constructor(readonly ronda: RondaDragon) {
    this.root.name = "ichthyotitan-guardian";
    this.root.add(this.fig.root);
    for (const m of this.fig.mallas) {
      m.castShadow = false;
      m.receiveShadow = false;
    }
    this.cuerpo = new CuerpoEsculpido(this.fig, ESCULTURA_ICHTHYOTITAN, { niebla: false, contorno: { color: PLANCTON, fuerza: BRILLO.bate } });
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
    this.cuerpo.update();
    this.root.position.set(e.en.x, e.en.y, e.en.z);
    // O2: its dance's rolls (domain/dragon.ts BaileRonda).
    this.root.rotation.set(0, Math.atan2(e.rumbo.x, e.rumbo.z), e.alabeo);
    // The plankton flares when it beats and fades as it coasts (nuestro).
    this.cuerpo.contornoColor.set(PLANCTON).multiplyScalar(e.aleteando ? BRILLO.bate : BRILLO.desliza);
  }
}
