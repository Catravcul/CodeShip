import * as THREE from "three";
import { TorbellinosVista } from "./fondo-torbellinos";
import { puntosRedondos } from "./puntos-redondos";
import { proteccion, type Proteccion } from "@modules/protecciones/data/protecciones";
import { ProteccionViva, vaiven, type PasoProteccion } from "@modules/protecciones/application/proteccion-viva";
import type { V3 } from "@modules/protecciones/domain/limite-escalonado";

/**
 * LA PROTECCIÓN DE UN SANTUARIO EN SU ESCENA (O7b): lo común a las escenas que la tienen (el hielo y la sabana del 1, el
 * reino y la isla del 3): su dibujo (las columnas que giran y la corriente alrededor de ella, `TorbellinosVista` con su
 * paleta), su escalada en vivo (`ProteccionViva`: lo que la empuja, la mece y el mensaje de la esquina al entrar en cada
 * nivel) y el vaivén de la cámara. Cada escena, tres líneas: `frame` (tras moverla), `empujar` (su cuerpo) y `mecer` (la
 * cámara, tras ponerla).
 */
export class ProteccionEscena {
  readonly datos: Proteccion;
  readonly viva: ProteccionViva;
  readonly vista: TorbellinosVista;
  private t = 0;

  constructor(
    id: string,
    parent: THREE.Object3D,
    /** El suelo (m) en (x, z), para que las columnas y las motas no se hundan. */
    suelo: (x: number, z: number) => number,
    dpr: number,
    /** Lo que dice en la esquina (`.cab-toast` o `.hud-aviso` de la escena). */
    private readonly say: (texto: string, s: number) => void,
  ) {
    const p = proteccion(id);
    this.datos = p;
    this.viva = new ProteccionViva(p.limite, p.textos);
    this.vista = new TorbellinosVista(p.limite, suelo, puntosRedondos({ size: 3.2, vertexColors: true }, 26 * dpr), puntosRedondos({ size: 0.5, vertexColors: true }, 10 * dpr), p.paleta, id);
    parent.add(this.vista.points, this.vista.estela);
  }

  /** Un fotograma con ella en `p`: la escalada (y su mensaje), las columnas y la corriente alrededor de ella. */
  frame(dt: number, p: V3): PasoProteccion {
    this.t += dt;
    const r = this.viva.paso(dt, p);
    if (r.aviso) this.say(r.aviso, 6);
    this.vista.update(this.t, p);
    this.vista.corriente(dt, p, r.mece, r.empuje);
    return r;
  }

  /** Su cuerpo llevado `dt` s por la corriente (nunca más allá del tope). */
  empujar(p: V3, dt: number): V3 {
    return this.viva.empujar(p, dt);
  }

  /** El vaivén de la cámara con lo que la mece ahora (de lado respecto a donde mira, `yaw`). */
  mecer(cam: THREE.Camera, yaw: number): void {
    const v = vaiven(this.viva.mece, this.t);
    if (v.lado === 0 && v.arriba === 0) return;
    const fx = -Math.sin(yaw);
    const fz = -Math.cos(yaw);
    cam.position.x += -fz * v.lado;
    cam.position.z += fx * v.lado;
    cam.position.y += v.arriba;
    cam.rotateZ(v.giro);
  }

  dispose(): void {
    for (const o of [this.vista.points, this.vista.estela]) {
      o.removeFromParent();
      o.geometry.dispose();
      (o.material as THREE.Material).dispose();
    }
  }
}
