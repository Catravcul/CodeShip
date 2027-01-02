import * as THREE from "three";
import { TIRANO, cabezaTirano, tiranoEn } from "@modules/earth-medium/domain/guardian";
import { materialGuerra, quimeraCampo } from "./guerra-modelos";

/**
 * EL TIRANOSAURIO COLOSAL, el guardián de earth medio (domain/guardian.ts): el modelo de las guerras a la talla de los protectores,
 * andando por fuera de la niebla. Se ve a kilómetros: sin la niebla de la escena, con la calima de esa distancia en su color.
 */
/** How much of it the haze takes. */
const CALIMA = 0.42;

export class TiranosaurioColosal {
  readonly root = new THREE.Group();
  private malla: THREE.Mesh | undefined;
  private t = 0;

  constructor(private readonly aire: THREE.Color) {
    this.root.name = "tiranosaurio-colosal";
    this.root.scale.setScalar(TIRANO.largo);
  }
  async carga(): Promise<void> {
    try {
      const { paso1, paso2 } = await quimeraCampo("tiranosaurio-colosal");
      // (One stride is one body that turns into the other: the same points in both.)
      paso1.morphAttributes.position = [paso2.getAttribute("position") as THREE.BufferAttribute];
      const m = materialGuerra();
      m.fog = false;
      m.color.setScalar(1 - CALIMA);
      m.emissive.copy(this.aire).multiplyScalar(CALIMA);
      this.malla = new THREE.Mesh(paso1, m);
      this.malla.frustumCulled = false;
      this.root.add(this.malla);
      this.update(this.t);
    } catch (e) {
      console.warn("earth medio: el tiranosaurio colosal", e);
    }
  }
  update(t: number): void {
    this.t = t;
    const p = tiranoEn(t);
    this.root.position.set(p.x, 0, p.z);
    this.root.rotation.y = p.yaw;
    if (this.malla) this.malla.morphTargetInfluences![0] = p.pie;
  }
  cabezaEn(): { readonly x: number; readonly y: number; readonly z: number } {
    return cabezaTirano(this.t);
  }
}
