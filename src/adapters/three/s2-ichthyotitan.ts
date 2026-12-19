import * as THREE from "three";
import { ICHTHYOTITAN, poseNadoIchthyotitan } from "@modules/fauna/data/morfologia/guardianes";
import { ESCULTURA_ICHTHYOTITAN } from "@modules/fauna/data/morfologia/esculturas";
import { ESCALA_ICHTHYOTITAN } from "@modules/aerial-sanctuary/data/ichthyotitan";
import { estadoDragon, type EstadoDragon, type RondaDragon } from "@modules/aerial-sanctuary/domain/dragon";
import { FiguraMorfologica } from "./morfologia";
import { CuerpoEsculpido } from "./esculpido";
import { caraDeFigura, type CaraExpresiva } from "./cara-expresiva";
import { emocionDeRonda, juegoEn } from "@modules/fauna/domain/expresion";
import { TALLA_ICHTHYOTITAN } from "@modules/aerial-sanctuary/data/ichthyotitan";

/** The plankton's glow along its skin (nuestro): blue, brighter when it beats. */
const PLANCTON = 0x2f9fd0;
const BRILLO = { bate: 0.9, desliza: 0.55 } as const;
/** O14: its face's lines glow like the plankton, a little brighter, so its smile reads in the dark (nuestro). */
const SONRISA = 0x7fe0ff;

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
  /** O14: its face (fauna/domain/expresion.ts): smiling and panting at play on its round, calm resting. */
  readonly cara: CaraExpresiva;
  private readonly centro: THREE.Vector3;
  private ultimo = 0;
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
    this.root.rotation.order = "YXZ";
    this.cara = caraDeFigura(this.fig, { largoM: TALLA_ICHTHYOTITAN.largo, escultura: ESCULTURA_ICHTHYOTITAN, mallas: [this.cuerpo.root], linea: SONRISA, brillo: SONRISA });
  }

  /** Each frame, at the scene's clock (s). */
  update(t: number): void {
    const e = estadoDragon(this.ronda, t);
    this.estado = e;
    const fase = 2 * Math.PI * this.ronda.aleteoHz * t;
    const emo = emocionDeRonda(e.fase);
    const pose = poseNadoIchthyotitan(ICHTHYOTITAN, fase, e.aleteando ? 1 : 0.25);
    // O14: at play its tail wags over its swim (the dog's, at its size: Froude, so ~15 s a wag) and, rolling, its front
    // flippers fold back to its sides (domain/dragon.ts `pliegue`, the reach its guard checks).
    const j = juegoEn(emo, t / Math.sqrt(ESCALA_ICHTHYOTITAN));
    const giro = pose.giro as Record<string, [number, number, number]>;
    for (const [id, g] of Object.entries(giro)) {
      if (id.startsWith("cola-")) giro[id] = [g[0], g[1] + 0.06 * j.cola, g[2]];
      else if (id.startsWith("humero-")) {
        const s = id.endsWith("izq") ? -1 : 1;
        giro[id] = [g[0], g[1] + s * 1.1 * e.pliegue, g[2] - s * 0.3 * e.pliegue];
      }
    }
    this.fig.aplicar(pose, t);
    this.cuerpo.update();
    this.cara.update(t, emo, Math.max(0, t - this.ultimo));
    this.ultimo = t;
    this.root.position.set(e.en.x, e.en.y, e.en.z);
    // O2: its dance's rolls (domain/dragon.ts BaileRonda); O14: its bows (its pitch, + nose up).
    this.root.rotation.set(-e.cabeceo, Math.atan2(e.rumbo.x, e.rumbo.z), e.alabeo);
    // The plankton flares when it beats and fades as it coasts (nuestro).
    this.cuerpo.contornoColor.set(PLANCTON).multiplyScalar(e.aleteando ? BRILLO.bate : BRILLO.desliza);
  }
}
