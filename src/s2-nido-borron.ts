import * as THREE from "three";
import { FiguraMorfologica } from "./adapters/three/morfologia";
import { CuerpoEsculpido } from "./adapters/three/esculpido";
import { caraDeFigura, type CaraExpresiva } from "./adapters/three/cara-expresiva";
import { EsferaVientre } from "./adapters/three/esfera-vientre";
import { PEZ_BORRON } from "@modules/fauna/data/morfologia/guardianes";
import { ESCULTURA_BORRON } from "@modules/fauna/data/morfologia/esculturas";
import { ESCALA_EMBLEMA } from "@modules/fauna/domain/emblema";
import { faseEn, kDeReloj } from "@modules/fauna/domain/vientre";
import { enLaEstela, poseDeBolas } from "@modules/fauna/application/guardias";
import { EMBLEMA_FONDO_S2 } from "@modules/aerial-sanctuary/application/personajes";
import { BORRON_REAL, FASES_BORRON, NIDO_BORRON, NIDO_ESFERA_R, RELOJ_BORRON, larvasBorron, type FaseNido } from "@modules/aerial-sanctuary/data/emblemas-segunda-parte";

/**
 * T128 (B3) → O3 (Berón 2026-12-16 17:37: «Todos los emblemas deben nacer de esferas, donde se desarrollan»): THE
 * BLOBFISH'S WOMB, a translucent sphere floating over the trench floor (adapters/three/esfera-vientre.ts) where the
 * emblem grows from egg to larva (data/emblemas-segunda-parte.ts, its clock `RELOJ_BORRON`). At its birth the sphere
 * opens and the larva swims out to its guardian, the Ichthyotitan, which comes to receive it (K2); O1: from then on it
 * goes in the guardian's wake, playing round it (fauna/application/guardias.ts `enLaEstela`), growing to the adult's
 * size, behind the grown emblem. Then the next sphere forms.
 */
export class NidoBorron {
  readonly root = new THREE.Group();
  /** La fase que se ve y el reloj del vientre (para la prueba). */
  fase: FaseNido = FASES_BORRON[0]!;
  k = 0;
  private readonly esfera: EsferaVientre;
  private readonly cria: { f: FiguraMorfologica; cuerpo: CuerpoEsculpido; cara: CaraExpresiva };
  /** Where the sphere floats (scene, m). */
  private readonly centro: THREE.Vector3;

  constructor(suelo: (x: number, z: number) => number) {
    const N = NIDO_BORRON;
    this.root.name = "nido-borron";
    this.centro = new THREE.Vector3(N.x, suelo(N.x, N.z) + NIDO_ESFERA_R + 15, N.z);
    this.esfera = new EsferaVientre(NIDO_ESFERA_R, 0xffd4dc, "nido-borron-esfera");
    this.esfera.root.position.copy(this.centro);
    this.root.add(this.esfera.root);
    // The emblem's own: inside the sphere it grows; out of it, it goes with its guardian (its figure, sculpted as the adult).
    const f = new FiguraMorfologica(PEZ_BORRON, { escala: ESCALA_EMBLEMA });
    f.root.name = "nido-borron-cria";
    const cuerpo = new CuerpoEsculpido(f, ESCULTURA_BORRON);
    // O14: its face (fauna/domain/expresion.ts), as the grown one's.
    this.cria = { f, cuerpo, cara: caraDeFigura(f, { largoM: BORRON_REAL.largoM.value * ESCALA_EMBLEMA, escultura: ESCULTURA_BORRON, mallas: [cuerpo.root], linea: 0xffc8d8, brillo: 0xd07890, semilla: 3.4 }) };
    this.root.add(f.root);
  }

  /** El objeto del eco (la cría). */
  get criaRoot(): THREE.Object3D {
    return this.cria.f.root;
  }

  /** At time `t` (s, the scene's clock, the same as its guardian's); `atras`: how far behind the grown emblem it goes (m). */
  update(t: number, atras: number): void {
    this.k = kDeReloj(RELOJ_BORRON, t);
    const { fase, u } = faseEn(FASES_BORRON, this.k);
    this.fase = fase;
    const lv = larvasBorron(this.k);
    const larva = BORRON_REAL.larvaM.value * ESCALA_EMBLEMA;
    const dentro = fase.id === "huevos" || fase.id === "eclosion";
    // The sphere: whole while it grows inside, opening as it leaves, gone while it grows outside (the next one forms at the cycle's start).
    this.esfera.update(t, dentro ? 0 : fase.id === "sale" ? u : 1);
    const { f, cuerpo, cara } = this.cria;
    // Its length: inside, from the egg up to the larva; then its own (`larvasBorron`).
    const largo = dentro ? larva * (fase.id === "huevos" ? 0.35 + 0.55 * u : 0.9 + 0.1 * u) : Math.max(larva, lv.largo);
    f.root.scale.setScalar(largo);
    if (dentro) {
      // Curled in the middle, turning slowly; hatching, it wriggles.
      f.root.position.copy(this.centro);
      f.root.rotation.set(0, 0.1 * t, fase.id === "eclosion" ? 0.25 * Math.sin(t * 6) : 0);
      f.animar(fase.id === "eclosion" ? "nadar" : "calma", t);
      cuerpo.update();
      cara.update(t, fase.id === "eclosion" ? "alegria" : "calma");
      return;
    }
    // O1: out of the sphere, in its guardian's wake (behind the grown emblem), at play.
    const p = poseDeBolas(enLaEstela(EMBLEMA_FONDO_S2, largo, atras).cuerpo(t));
    // Leaving, it swims from the sphere to there.
    const s = fase.id === "sale" ? u * u * (3 - 2 * u) : 1;
    f.root.position.set(this.centro.x + (p.x - this.centro.x) * s, this.centro.y + (p.y - this.centro.y) * s, this.centro.z + (p.z - this.centro.z) * s);
    f.root.rotation.set(-p.cabeceo, s < 1 ? Math.atan2(p.x - this.centro.x, p.z - this.centro.z) : p.rumbo, 0, "YXZ");
    f.animar("nadar", t);
    cuerpo.update();
    cara.update(t, "juego");
  }
}
